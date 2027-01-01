// One place that knows the price of a coin.
//  - The admin sets "1 coin = X US dollars" (saved in fees/coin). Default is 1 dollar.
//  - The dollar rate for every currency is read live (and remembered for one hour).
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const RATE_URL = "https://open.er-api.com/v6/latest/USD";
const KEY = "ratesUSD1", HOUR = 3600 * 1000;

export async function usdPerCoin(db) {
  try { const s = await getDoc(doc(db, "fees", "coin")); const v = s.exists() ? Number(s.data().usdPerCoin) : 1; return v > 0 ? v : 1; }
  catch (e) { return 1; }
}

export async function getRates() {
  let c = null;
  try { c = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  if (c && c.r && Date.now() - c.t < HOUR) return c.r;
  try {
    const j = await (await fetch(RATE_URL, { cache: "no-store" })).json();
    if (j && j.rates && j.rates.USD) { try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), r: j.rates })); } catch (e) {} return j.rates; }
  } catch (e) {}
  return c && c.r ? c.r : null;   // if the rate site is down, use the last rate we saw
}

export async function studentCurrency(db, uid) {
  try {
    const s = await getDoc(doc(db, "students", uid));
    const m = /^([A-Z]{3})\b/.exec(String((s.exists() && s.data().currency) || ""));
    return m ? m[1] : null;
  } catch (e) { return null; }
}

export function money(amount, code) {
  try { return new Intl.NumberFormat("en", { style: "currency", currency: code, maximumFractionDigits: amount >= 100 ? 0 : 2 }).format(amount); }
  catch (e) { return code + " " + Math.round(amount * 100) / 100; }
}

// The price in the student's own currency first, then dollars: "£7.88 ($10.00)". Dollars only if we do not know their currency.
export async function priceText(db, uid, coins) {
  const usd = coins * await usdPerCoin(db);
  const code = await studentCurrency(db, uid);
  if (code && code !== "USD") {
    const r = await getRates();
    if (r && r[code]) return money(usd * r[code], code) + " (" + money(usd, "USD") + ")";
  }
  return money(usd, "USD");
}
