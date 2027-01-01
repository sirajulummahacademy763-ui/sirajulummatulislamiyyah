// A student who has not paid this semester's fees cannot enter the class pages.
// They can still log in and see the fees and their wallet. Teachers and admins are never stopped.
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";
import { feeStatus, cachedStatus } from "./fees-status.js";

const PAGES = ["classroom.html", "quran-classroom.html", "lectures.html", "courses.html"];
const page = location.pathname.split("/").pop() || "index.html";
const AR = (() => { try { return localStorage.getItem("siteLang") === "ar"; } catch (e) { return false; } })();
const T = (en, ar) => AR ? ar : en;
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

if (PAGES.includes(page)) onAuthStateChanged(auth, async u => {
  if (!u || document.getElementById("feegate")) return;
  try {
    const cs = cachedStatus(u.uid);
    if (cs && cs.ok) return;                       // paid a moment ago: let them straight in
    const isStaff = async c => { try { return (await getDoc(doc(db, c, u.uid))).exists(); } catch (e) { return false; } };
    const [a, tc, s] = await Promise.all([isStaff("admins"), isStaff("teachers"), feeStatus(db, u.uid)]);
    if (a || tc) return;
    if (!s || s.ok) return;
    let cashTotal = "";
    try { const cp = await import("./coin-price.js"); cashTotal = await cp.priceText(db, u.uid, s.total); } catch (e) {}
    const st = document.createElement("style");
    st.textContent = "#feegate{position:fixed;inset:0;z-index:2147483000;background:rgba(5,30,22,.96);display:grid;place-items:center;padding:16px;overflow:auto}#fgbox{background:#fff;color:#12251d;border-radius:18px;max-width:460px;width:100%;padding:24px 20px;border-top:6px solid #f0be4d;font-family:Figtree,system-ui,sans-serif}#fgbox h2{margin:0 0 8px;color:#0a3f31;font-family:Amiri,serif;font-size:1.5rem}#fgbox ul{margin:10px 0;padding-left:20px}#fgbox a.b{display:block;text-align:center;font-weight:800;padding:13px;border-radius:12px;background:#f0be4d;color:#0a3f31;text-decoration:none;margin-top:14px}#fgbox a.s{display:block;text-align:center;margin-top:10px;color:#0a3f31;font-weight:700}";
    document.head.appendChild(st);
    const ov = document.createElement("div"); ov.id = "feegate"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    if (AR) ov.dir = "rtl";
    ov.innerHTML = '<div id="fgbox"><h2>' + T("Pay your semester fees to join classes", "ادفع رسوم الفصل الدراسي للانضمام إلى الصفوف") + '</h2>'
      + '<p>' + T("Your fees for " + esc(s.semester) + " are not paid yet. You can join classes as soon as you pay them.", "لم تُدفع رسوم " + esc(s.semester) + " بعد. يمكنك الانضمام إلى الصفوف فور دفعها.") + '</p>'
      + '<ul>' + s.unpaid.map(r => "<li>" + esc(r.label) + " · <b>" + r.price + " " + T("coins", "عملة") + "</b></li>").join("") + '</ul>'
      + '<p><b>' + T("Total", "المجموع") + ": " + (cashTotal ? esc(cashTotal) + " · " : "") + s.total + " " + T("coins", "عملة") + '</b></p>'
      + '<a class="b" href="fees.html">' + T("Pay my fees", "ادفع رسومي") + '</a><a class="s" href="index.html">' + T("Back to home", "العودة إلى الرئيسية") + '</a></div>';
    document.body.appendChild(ov);
    document.documentElement.style.overflow = "hidden";
  } catch (e) { /* if anything fails, never lock a student out by mistake */ }
});
