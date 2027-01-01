// Works out which semester fees a student must pay, and which of them are still unpaid.
// The student's own choices decide it: class (Arabic and Islamic, Western), Qur'an programme, tech skills.
import { collection, query, where, getDocs, getDoc, doc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const QURAN = { "Murojah with Ijazah": ["quranMurojah", "Murojah with Ijazah"], "Memorization with Tajweed": ["quranMemorization", "Memorization with Tajweed"], "Reading": ["quranReading", "Reading"] };
const SKILLS = { "AI and Machine Learning": "techAI", "Frontend Web Development": "techFrontend", "Backend Web Development": "techBackend", "Full Stack Web Development": "techFullstack", "Graphic Design": "techGraphics", "UI/UX Design": "techUIUX", "3D Modeling": "tech3D" };

export async function feeStatus(db, uid) {
  const f = await getDoc(doc(db, "fees", "current"));
  if (!f.exists()) return null;
  const fee = f.data(), items = fee.items || {};
  const s = await getDoc(doc(db, "students", uid));
  if (!s.exists()) return null;
  const d = s.data(), req = [];
  const add = (key, label) => { if (items[key] > 0) req.push({ key, label, price: items[key] }); };
  const c = d.classes || {};
  if (c.islamic && c.islamic !== "none") { add("arabicClass-" + slug(c.islamic), "Arabic & Islamic - " + c.islamic + " - Class fee"); add("arabicBook-" + slug(c.islamic), "Arabic & Islamic - " + c.islamic + " - Book fee"); }
  if (c.western && c.western !== "none") { add("westernClass-" + slug(c.western), "Western - " + c.western + " - Class fee"); add("westernBook-" + slug(c.western), "Western - " + c.western + " - Book fee"); }
  const q = QURAN[(d.madrasah || {}).quran]; if (q) add(q[0], "Qur'an - " + q[1]);
  ((d.technology || {}).areas || []).forEach(a => { if (SKILLS[a]) add(SKILLS[a], "Tech - " + a); });
  const paid = new Set();
  if (req.length) (await getDocs(query(collection(db, "feePayments"), where("uid", "==", uid), where("semesterId", "==", fee.semesterId)))).forEach(x => paid.add(x.data().item));
  const unpaid = req.filter(r => !paid.has(r.key));
  return { semester: fee.semester, req, unpaid, ok: unpaid.length === 0, total: unpaid.reduce((n, r) => n + r.price, 0) };
}
