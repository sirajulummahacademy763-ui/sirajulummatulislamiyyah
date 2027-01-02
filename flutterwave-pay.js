// Adds the "Buy coins with Flutterwave" box to wallet.html for students who do not pay in naira.
// The price is shown in the student's own currency. It never adds coins itself:
// the Worker does that after Flutterwave confirms the payment.
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { auth, db } from "./firebase-config.js";
import { usdPerCoin, getRates, studentCurrency, money } from "./coin-price.js";

const FLW_PUBLIC_KEY = "FLWPUBK-bb9274fc861002f2236b26b6ab2fbe4e-X"; // LIVE public key (safe to show). Never put the secret key here.
// Currencies Flutterwave can charge. Any other currency is charged in US dollars.
const FLW_CURRENCIES = ["USD", "GBP", "EUR", "CAD", "GHS", "KES", "UGX", "TZS", "RWF", "ZAR", "ZMW", "XAF", "XOF", "EGP", "SAR", "AED", "QAR", "MWK"];
const ZERO_DECIMAL = ["KES", "UGX", "TZS", "RWF", "XAF", "XOF", "EGP", "MWK"];
const MIN_COINS = 1, MAX_COINS = 100, STEP = 1, QUICK_PACKS = [1, 5, 10, 50];

let user = null, USD_PER_COIN = 1, RATES = null, MY = null, CUR = "USD", ready = false;

onAuthStateChanged(auth, async u => {
  user = u; if (!u) return;
  try {
    USD_PER_COIN = await usdPerCoin(db); RATES = await getRates(); MY = await studentCurrency(db, u.uid);
    CUR = MY && FLW_CURRENCIES.includes(MY) && (MY === "USD" || (RATES && RATES[MY])) ? MY : "USD";
  } catch (e) {}
  ready = true; place();
});

// What to charge for n coins, in the chosen currency (rounded up so we never charge too little)
function charge(n) {
  const usd = n * USD_PER_COIN, x = CUR === "USD" ? usd : usd * RATES[CUR];
  return ZERO_DECIMAL.includes(CUR) ? Math.ceil(x) : Math.ceil(x * 100) / 100;
}

function loadFlutterwave() {
  return new Promise(res => {
    if (window.FlutterwaveCheckout) return res();
    const s = document.createElement("script");
    s.src = "https://checkout.flutterwave.com/v3.js";
    s.onload = res; s.onerror = res;
    document.head.appendChild(s);
  });
}

function boxHtml() {
  let opts = "";
  for (let c = MIN_COINS; c <= MAX_COINS; c += STEP) opts += `<option value="${c}">${c} coins</option>`;
  const chips = QUICK_PACKS.map(c => `<button type="button" class="chip" data-c="${c}">${c}</button>`).join("");
  const note = MY && MY !== CUR ? `<p>Your currency (${MY}) is not available for card payment, so the price is shown in US dollars. Your bank will convert it.</p>` : "";
  return `<span class="tag">${CUR}</span>
    <h2>Buy coins</h2>
    <p>The price follows today's rate, in ${CUR === "USD" ? "US dollars" : "your own currency"}. Pay with your card, bank or mobile money through Flutterwave. Coins are added automatically after payment.</p>${note}
    <div class="packs" id="flwPacks">${chips}</div>
    <div class="chooser">
      <select id="flwCoins" aria-label="Number of coins">${opts}</select>
      <div class="price" id="flwPrice"></div>
    </div>
    <button type="button" id="flwPay">Buy coins</button>
    <p id="flwMsg" role="status" style="margin:14px 0 0;font-weight:500;color:#1f8a5b"></p>`;
}

function place() {
  if (!user || !ready || document.getElementById("flwBox")) return;
  if (MY === "NGN") return;                       // Nigerian students pay in naira with Paystack
  const anchor = document.querySelector(".buy");
  if (!anchor) return;
  const box = document.createElement("section");
  box.className = "buy"; box.id = "flwBox"; box.innerHTML = boxHtml();
  anchor.insertAdjacentElement("afterend", box);

  const sel = box.querySelector("#flwCoins"), price = box.querySelector("#flwPrice"), msg = box.querySelector("#flwMsg");
  const chips = box.querySelectorAll("#flwPacks .chip");
  const show = () => {
    const n = Number(sel.value);
    price.innerHTML = money(charge(n), CUR) + (CUR !== "USD" ? '<small style="display:block;font:500 .72rem Figtree,sans-serif;color:#56705f">' + money(n * USD_PER_COIN, "USD") + "</small>" : "");
    chips.forEach(ch => ch.classList.toggle("on", ch.dataset.c === sel.value));
  };
  sel.onchange = show;
  chips.forEach(ch => ch.onclick = () => { sel.value = ch.dataset.c; show(); });
  show();

  box.querySelector("#flwPay").onclick = async () => {
    const n = Number(sel.value), amount = charge(n);
    msg.textContent = "Opening secure payment...";
    await loadFlutterwave();
    if (!window.FlutterwaveCheckout) { msg.textContent = "Payment system did not load. Check your internet and try again."; return; }
    window.FlutterwaveCheckout({
      public_key: FLW_PUBLIC_KEY,
      // the number of coins travels inside the reference: FLW-<uid>-<coins>-<time>. The Worker checks the amount against it.
      tx_ref: "FLW-" + user.uid + "-" + n + "-" + Date.now(),
      amount,
      currency: CUR,
      customer: { email: user.email, name: user.displayName || "Student" },
      customizations: { title: "Sirajul Ummah Islamic Institute", description: n + " coins" },
      callback: () => { msg.textContent = "Payment received. Your " + n + " coins will appear in a few seconds."; },
      onclose: () => { if (msg.textContent === "Opening secure payment...") msg.textContent = ""; }
    });
  };
}

// The wallet page draws itself after login, so keep watching until the Buy coins section exists
new MutationObserver(place).observe(document.documentElement, { childList: true, subtree: true });
