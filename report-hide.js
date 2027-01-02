// Students who take only the Qur'an or only a Technology skill have no report card.
// They have certificates and a timetable. This hides "Report Card" from their menu and dashboard.
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";
const K = "noReport_";
const hide = on => {
  let s = document.getElementById("nrcss");
  if (!on) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement("style"); s.id = "nrcss"; s.textContent = 'a[href$="report-card.html"]{display:none!important}'; document.head.appendChild(s); }
};
const has = v => v && v !== "none";
onAuthStateChanged(auth, async u => {
  if (!u) return;
  try { if (localStorage.getItem(K + u.uid) === "1") hide(true); } catch (e) {}
  try {
    const s = await getDoc(doc(db, "students", u.uid));
    if (!s.exists()) return;                       // staff: leave the menu alone
    const c = (s.data().classes) || {};
    const none = !has(c.islamic) && !has(c.western);
    hide(none);
    try { none ? localStorage.setItem(K + u.uid, "1") : localStorage.removeItem(K + u.uid); } catch (e) {}
  } catch (e) {}
});
