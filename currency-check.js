// Pop-up for students: "Which currency do you spend in your country?"
// It cannot be closed or skipped. It shows on every page until the student answers once.
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";
import { optionsHtml, valueFrom, guessCurrency } from "./currencies.js";

const AR = (() => { try { return localStorage.getItem("siteLang") === "ar"; } catch (e) { return false; } })();
const T = (en, ar) => AR ? ar : en;
let shown = false;

onAuthStateChanged(auth, async u => {
  if (!u || shown) return;
  let s;
  try { s = await getDoc(doc(db, "students", u.uid)); } catch (e) { return; }
  if (!s.exists()) return;
  const d = s.data();
  if (d.currency && String(d.currency).trim()) return;
  shown = true; show(u, d);
});

function show(u, d) {
  const st = document.createElement("style");
  st.textContent = "#curov{position:fixed;inset:0;z-index:2147483000;background:rgba(5,30,22,.88);display:grid;place-items:center;padding:16px;overflow:auto}#curbox{background:#fff;color:#12251d;border-radius:20px;max-width:440px;width:100%;padding:22px 20px;border-top:6px solid #f0be4d;font-family:Figtree,system-ui,sans-serif}#curbox h2{margin:0 0 6px;font-size:1.25rem;color:#0a3f31}#curbox p{margin:0 0 14px;font-size:.95rem;line-height:1.5}#curbox label{display:block;font-weight:700;font-size:.9rem;margin:10px 0 4px}#curbox select,#curbox input{width:100%;padding:12px;border:1.5px solid #cfe0d6;border-radius:12px;font:inherit;font-size:1rem;background:#fff}#curbox button{width:100%;margin-top:16px;padding:13px;border:0;border-radius:12px;background:#0a3f31;color:#fff;font:700 1rem Figtree,system-ui,sans-serif;cursor:pointer}#curbox button:disabled{opacity:.6}#curerr{color:#b3261e;font-size:.9rem;margin-top:8px;min-height:1.2em}";
  document.head.appendChild(st);
  const ov = document.createElement("div"); ov.id = "curov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
  if (AR) ov.dir = "rtl";
  ov.innerHTML = '<div id="curbox"><h2>' + T("One quick question", "سؤال سريع") + '</h2>'
    + '<p>' + T("Which currency do you spend in your country? Please choose it to continue.", "ما العملة التي تُنفق بها في بلدك؟ الرجاء اختيارها للمتابعة.") + '</p>'
    + '<label for="curSel">' + T("Currency", "العملة") + '</label><select id="curSel">' + optionsHtml() + '</select>'
    + '<div id="curOtherBox" hidden><label for="curOther">' + T("Write your currency (name and code)", "اكتب عملتك (الاسم والرمز)") + '</label><input id="curOther" type="text" maxlength="40"></div>'
    + '<div id="curerr" role="alert"></div><button id="curGo" type="button">' + T("Save and continue", "حفظ ومتابعة") + '</button></div>';
  document.body.appendChild(ov);
  document.documentElement.style.overflow = "hidden";
  const sel = ov.querySelector("#curSel"), ob = ov.querySelector("#curOtherBox"), err = ov.querySelector("#curerr"), go = ov.querySelector("#curGo");
  const g = guessCurrency(d.country); if (g) sel.value = g;
  sel.onchange = () => { ob.hidden = sel.value !== "other"; };
  // The window cannot be closed: block Escape and keep focus inside
  ov.addEventListener("keydown", e => { if (e.key === "Escape") e.preventDefault(); });
  go.onclick = async () => {
    const v = valueFrom(sel.value, ov.querySelector("#curOther").value);
    if (!v || v.length < 2) { err.textContent = T("Please choose your currency.", "الرجاء اختيار عملتك."); return; }
    go.disabled = true; err.textContent = "";
    try { await updateDoc(doc(db, "students", u.uid), { currency: v }); ov.remove(); st.remove(); document.documentElement.style.overflow = ""; }
    catch (e) { console.error(e); go.disabled = false; err.textContent = T("Could not save. Check your internet and try again.", "تعذّر الحفظ. تحقق من الإنترنت وحاول مرة أخرى."); }
  };
}
