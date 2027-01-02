// Works out which semester fees a student must pay, and which of them are still unpaid.
// The student's own choices decide it: class (Arabic and Islamic, Western), Qur'an programme, tech skills.
import { collection, query, where, getDocs, getDoc, doc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const QURAN = { "Murojah with Ijazah": ["quranMurojah", "Murojah with Ijazah"], "Memorization with Tajweed": ["quranMemorization", "Memorization with Tajweed"], "Reading": ["quranReading", "Reading"] };
const SKILLS = { "AI and Machine Learning": "techAI", "Frontend Web Development": "techFrontend", "Backend Web Development": "techBackend", "Full Stack Web Development": "techFullstack", "Graphic Design": "techGraphics", "UI/UX Design": "techUIUX", "3D Modeling": "tech3D" };

const KEY = uid => "feeSt_" + uid;
// The last answer is remembered for 10 minutes, so pages can show it at once and check again in the background.
export function cachedStatus(uid) {
  try { const c = JSON.parse(sessionStorage.getItem(KEY(uid)) || "null"); if (c && Date.now() - c.t < 600000) return c.s; } catch (e) {}
  return null;
}
export function clearFeeCache(uid) { try { sessionStorage.removeItem(KEY(uid)); localStorage.removeItem("feeLast"); } catch (e) {} }
// The last answer from any earlier visit (any age), so the home page can show it before the page has even signed in.
export function lastStatus() { try { return JSON.parse(localStorage.getItem("feeLast") || "null"); } catch (e) { return null; } }
export function saveLast(uid, s, cash) { try { localStorage.setItem("feeLast", JSON.stringify({ uid, s, cash: cash || "" })); } catch (e) {} }

export async function feeStatus(db, uid) {
  // Read everything at the same time, not one after another
  const [f, s, pays] = await Promise.all([
    getDoc(doc(db, "fees", "current")),
    getDoc(doc(db, "students", uid)),
    getDocs(query(collection(db, "feePayments"), where("uid", "==", uid))).catch(() => null)
  ]);
  if (!f.exists() || !s.exists()) return null;
  const fee = f.data(), items = fee.items || {}, d = s.data(), req = [];
  const add = (key, label) => { if (items[key] > 0) req.push({ key, label, price: items[key] }); };
  const c = d.classes || {};
  if (c.islamic && c.islamic !== "none") { add("arabicClass-" + slug(c.islamic), "Arabic & Islamic - " + c.islamic + " - Class fee"); add("arabicBook-" + slug(c.islamic), "Arabic & Islamic - " + c.islamic + " - Book fee"); }
  if (c.western && c.western !== "none") { add("westernClass-" + slug(c.western), "Western - " + c.western + " - Class fee"); add("westernBook-" + slug(c.western), "Western - " + c.western + " - Book fee"); }
  const q = QURAN[(d.madrasah || {}).quran]; if (q) add(q[0], "Qur'an - " + q[1]);
  const sk = ((d.technology || {}).areas || []).filter(a => SKILLS[a]);
  if (!sk.length && SKILLS[c.tech]) sk.push(c.tech);             // a skill picked on the "Choose your classes" page
  sk.forEach(a => add(SKILLS[a], "Tech - " + a));
  const paid = new Set();
  if (pays) pays.forEach(x => { if (x.data().semesterId === fee.semesterId) paid.add(x.data().item); });
  const unpaid = req.filter(r => !paid.has(r.key));
  const out = { semester: fee.semester, req, unpaid, ok: unpaid.length === 0, total: unpaid.reduce((n, r) => n + r.price, 0) };
  try { sessionStorage.setItem(KEY(uid), JSON.stringify({ t: Date.now(), s: out })); } catch (e) {}
  try { const o = JSON.parse(localStorage.getItem("feeLast") || "null"); saveLast(uid, out, o && o.uid === uid ? o.cash : ""); } catch (e) {}
  return out;
}
