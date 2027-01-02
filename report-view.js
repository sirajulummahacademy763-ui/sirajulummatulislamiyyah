// Builds and draws a student's report (used by report-card.html and parent.html).
import { collection, query, where, getDocs, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
const slug = s => String(s).replace(/[^A-Za-z0-9]+/g, "-");
const SEC = { islamic: "Arabic and Islamic", western: "Western" };   // Qur'an and Technology students get certificates, not report cards
const secs = x => (x && x.seconds) || 0;
const todayStr = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

export async function buildReport(db, uid, name, classes) {
  const out = { uid, name, classes: classes || {}, term: null, generatedAt: Date.now(), exams: [], attendance: [], progress: [], stars: 0 };
  // current term (or the latest one that ended)
  try {
    const ts = (await getDocs(collection(db, "terms"))).docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
    const t = todayStr();
    let cur = ts.find(x => t >= x.startDate && t <= x.endDate) || ts.filter(x => t > x.endDate).pop() || null;
    let up = false;
    if (!cur && ts.length) { cur = ts[0]; up = true; }   // every term is still ahead: use the first one
    if (cur) out.term = { id: cur.id || "", name: cur.name || "", session: cur.session || "", startDate: cur.startDate, endDate: cur.endDate, upcoming: up };
    const nx = cur ? ts.find(x => String(x.startDate) > String(cur.endDate)) : null;
    if (nx) out.nextTerm = { name: nx.name || "", startDate: nx.startDate };
  } catch (e) {}
  // subjects of each class (from the Classes & Timetable page), for the report sheet
  out.sheets = [];
  for (const sec of Object.keys(SEC)) {
    const lv = out.classes[sec]; if (!lv || lv === "none") continue;
    let subjects = [];
    try { const p = await getDoc(doc(db, "classPlans", sec + "__" + String(lv).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, ""))); if (p.exists()) subjects = (p.data().subjects || []).map(x => ({ name: x.name || "", nameAr: x.nameAr || "" })); } catch (e) {}
    out.sheets.push({ sec, level: lv, subjects });
  }
  // issued term marks (entered and issued by the class teachers)
  try {
    const cs = await getDocs(query(collection(db, "reportCards"), where("uid", "==", uid), where("status", "==", "issued")));
    cs.docs.map(d => d.data()).filter(c => !out.term || !out.term.id || c.termId === out.term.id).forEach(c => {
      const g = out.sheets.find(x => x.sec === c.section && x.level === c.level);
      if (g) g.card = { nameAr: c.nameAr || "", marks: c.marks || {}, parts: c.parts || {}, total: c.total, percentage: c.percentage, grade: c.grade, position: c.position, classSize: c.classSize, by: c.by || "" };
    });
  } catch (e) {}
  // signatures and stamp (uploaded on the Signatures page)
  out.signs = {};
  const ldSign = async id => { try { const s = await getDoc(doc(db, "signatures", id)); const u = s.exists() ? String(s.data().img || "") : ""; return /^data:image\//.test(u) ? u : ""; } catch (e) { return ""; } };
  out.signs.director = await ldSign("director"); out.signs.stamp = await ldSign("stamp");
  for (const g of out.sheets) if (g.card && g.card.by) g.teacherSign = await ldSign(g.card.by);
  const a = out.term ? new Date(out.term.startDate + "T00:00:00") : null;
  const b = out.term ? new Date(out.term.endDate + "T23:59:59") : null;
  const inTerm = s => !out.term || out.term.upcoming || (s && s * 1000 >= a.getTime() && s * 1000 <= b.getTime());

  // exam results from every course the student joined
  try {
    const en = await getDocs(query(collection(db, "enrollments"), where("uid", "==", uid)));
    for (const e of en.docs) {
      const cid = e.data().courseId; if (!cid) continue;
      let ctitle = cid;
      try { const c = await getDoc(doc(db, "courses", cid)); if (c.exists()) ctitle = c.data().title || cid; } catch (x) {}
      let rs = [];
      try { rs = (await getDocs(query(collection(db, "courses", cid, "examResults"), where("uid", "==", uid)))).docs.map(d => d.data()); } catch (x) {}
      for (const r of rs) {
        if (!inTerm(secs(r.createdAt))) continue;
        let et = r.examId, tot = null;
        try { const ex = await getDoc(doc(db, "courses", cid, "exams", r.examId)); if (ex.exists()) { const d = ex.data(); et = d.title || r.examId; tot = d.total ?? d.totalMarks ?? d.maxScore ?? d.marks ?? null; } } catch (x) {}
        out.exams.push({ course: ctitle, exam: et, score: typeof r.score === "number" ? r.score : null, total: tot, at: secs(r.createdAt) });
      }
    }
    out.exams.sort((x, y) => y.at - x.at);
  } catch (e) {}

  // attendance and stars in the student's class rooms
  for (const sec of Object.keys(SEC)) {
    const lv = out.classes[sec]; if (!lv || lv === "none") continue;
    const rid = sec + "__" + slug(lv);
    try {
      const rm = await getDoc(doc(db, "classrooms", rid)); if (!rm.exists()) continue;
      let ss = (await getDocs(collection(db, "classrooms", rid, "sessions"))).docs;
      ss = ss.filter(d => inTerm(secs(d.data().openedAt)));
      let att = 0;
      for (const d of ss.slice(0, 120)) { try { if ((await getDoc(doc(db, "classrooms", rid, "sessions", d.id, "attendance", uid))).exists()) att++; } catch (x) {} }
      out.attendance.push({ sec, room: lv + " · " + SEC[sec], attended: att, total: Math.min(ss.length, 120) });
      try { const st = await getDocs(query(collection(db, "classrooms", rid, "starLog"), where("uid", "==", uid))); out.stars += st.docs.filter(d => inTerm(secs(d.data().createdAt))).length; } catch (x) {}
      try {
        const pr = await getDocs(query(collection(db, "classrooms", rid, "progress"), where("uid", "==", uid)));
        pr.docs.map(d => d.data()).filter(x => inTerm(secs(x.createdAt))).forEach(x => out.progress.push({ surah: x.surah || "", from: x.from || 0, to: x.to || 0, status: x.status || "", at: secs(x.createdAt) }));
      } catch (x) {}
    } catch (e) {}
  }
  out.progress.sort((x, y) => y.at - x.at); out.progress = out.progress.slice(0, 20);
  return out;
}

// Load the director's signature, the stamp and each class teacher's signature (used by the parent link, which keeps no pictures)
export async function attachSigns(db, d) {
  const ld = async id => { try { const x = await getDoc(doc(db, "signatures", id)); const u = x.exists() ? String(x.data().img || "") : ""; return /^data:image\//.test(u) ? u : ""; } catch (e) { return ""; } };
  d.signs = { director: await ld("director"), stamp: await ld("stamp") };
  for (const g of (d.sheets || [])) if (g.card && g.card.by) g.teacherSign = await ld(g.card.by);
  return d;
}
// A copy of the report without the signature pictures (keeps the shared document small)
export function forShare(d) {
  const c = JSON.parse(JSON.stringify(d)); delete c.signs;
  (c.sheets || []).forEach(g => { delete g.teacherSign; });
  return c;
}

export const reportCss = `
.rp{max-width:820px;margin:0 auto;font-family:Cairo,Figtree,sans-serif}.rp .hd .a1,.rp .st span,.rp table.rs td.a,.rp .sg .a{font-family:Cairo,Amiri,serif}.rp table.rs td.a{font-family:Amiri,serif}
.rp .sh{background:#fff;color:#111;border:3px double var(--night);border-radius:18px;padding:14px 14px 12px;margin-bottom:18px}
.rp .shh{text-align:center}
.rp .shh .a1{font-family:Amiri,serif;font-size:clamp(1.25rem,5.4vw,2rem);font-weight:700;color:var(--night);line-height:1.3}
.rp .shh .e1{font-weight:800;font-size:clamp(.78rem,3.2vw,1.2rem);letter-spacing:.02em;color:var(--night)}
.rp .shh .tg{font-size:clamp(.6rem,2.3vw,.8rem);color:#4b6358;margin-top:2px}
.rp .ttl{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 0 10px;border-top:2px solid #f0be4d;border-bottom:2px solid #f0be4d;padding:6px 0}
.rp .ttl .l{font-family:Georgia,serif;font-style:italic;font-size:clamp(.78rem,3.2vw,1.1rem);flex:1}
.rp .ttl .r{font-family:Amiri,serif;font-size:clamp(.95rem,3.8vw,1.3rem);font-weight:700;flex:1;text-align:right}
.rp .ttl small{font-size:.72em;font-style:normal;font-weight:400;color:#4b6358}
.rp .ttl img{width:clamp(44px,13vw,70px);height:auto}
.rp .fl{display:grid;grid-template-columns:1fr;gap:2px}
.rp .fl .w{grid-column:1/-1}
.rp .f{display:flex;gap:10px;font-size:clamp(.7rem,2.9vw,.95rem);flex-wrap:nowrap;align-items:flex-end}
.rp .f .e{flex:1.45;min-width:0;display:flex;align-items:flex-end;gap:5px}
.rp .f .r{flex:1;min-width:0;display:flex;align-items:flex-end;gap:5px}
.rp .f b{font-weight:800;white-space:nowrap}
.rp .f .a{font-family:Amiri,serif;font-size:1.12em}
.rp .f .v{flex:1;min-width:12px;border-bottom:1px solid #111;min-height:1.15em;line-height:1.25;padding:0 3px;font-weight:600;overflow-wrap:normal;white-space:nowrap;font-size:.92em}
.rp .f .v.va{font-family:Amiri,serif;font-size:1.12em}

.rp table.sc{width:100%;border-collapse:collapse;margin-top:12px;table-layout:fixed}
.rp table.sc th,.rp table.sc td{border:1.5px solid #111;padding:3px 2px;text-align:center;font-size:clamp(.5rem,2.1vw,.82rem);vertical-align:middle;line-height:1.25;word-break:break-word}
.rp table.sc th{background:#eef6f1;font-weight:800;word-break:normal;font-size:clamp(.46rem,1.9vw,.78rem)}
.rp table.sc th.ar,.rp table.sc td.ar{font-family:Amiri,serif;font-size:clamp(.62rem,2.7vw,1rem)}
.rp table.sc th.ar{font-size:clamp(.5rem,2.2vw,.85rem)}
.rp table.sc td.n{text-align:left;font-weight:700;text-transform:uppercase;font-size:clamp(.42rem,1.75vw,.78rem);word-break:normal;overflow-wrap:anywhere;hyphens:auto}
.rp table.sc td.ar.n{text-align:right;text-transform:none;font-size:clamp(.6rem,2.6vw,.95rem);line-height:1.3}
.rp table.sc td{height:2.1em}
.rp table.sc .sj{display:flex;justify-content:space-between;align-items:center;gap:6px;text-align:left}
.rp table.sc .sj>span{min-width:0}
.rp table.sc .sj .a{font-family:Amiri,serif;text-transform:none;font-size:1.25em;text-align:right;white-space:nowrap}
.rp table.sc .nm{display:inline-flex;gap:6px;justify-content:center;align-items:baseline;white-space:nowrap}
.rp table.sc .nm .a{font-family:Amiri,serif;font-size:1.2em}
.rp table.sc th small{display:block;font-family:Amiri,serif;font-size:1.25em;font-weight:700}
.rp table.sc tr.tt td{font-weight:800}
.rp table.sc td.lo{color:#b3261e;font-weight:800}
.rp .hol{margin-top:12px;display:grid;gap:6px}
.rp .sg{display:flex;gap:12px;justify-content:space-between;margin-top:72px;text-align:center;font-size:clamp(.58rem,2.4vw,.82rem)}
.rp .sg div{flex:1;border-top:1.5px solid #111;padding-top:3px;font-weight:700;position:relative}
.rp .sg img{position:absolute;left:50%;transform:translateX(-50%);bottom:100%;max-width:92%;object-fit:contain}
.rp .sg img.sig{max-height:46px}
.rp .sg img.stp{max-height:64px;bottom:calc(100% - 4px);opacity:.92}
.rp .sg .a{font-family:Amiri,serif;font-size:1.15em}
.rp .rec{margin-top:6px}
.rp .rec>h2{font-size:1.15rem;margin:6px 0 0;color:var(--night)}
.rp .cd2{background:#fff;border:1.5px solid #cfe0d6;border-top:4px solid #f0be4d;border-radius:14px;padding:16px;margin-top:14px}
.rp .cd2 h3{margin:0 0 8px;font-size:1.1rem}
.rp table.t{width:100%;border-collapse:collapse;font-size:.95rem}
.rp table.t th{text-align:left;color:#4b6358;font-weight:700;padding:6px 8px;border-bottom:2px solid #cfe0d6}
.rp table.t td{padding:8px;border-bottom:1px solid #e2eee7;vertical-align:top}
.rp .num{text-align:right!important;white-space:nowrap;font-weight:700}
.rp .none{color:#4b6358;margin:0}
.rp .pill{display:inline-block;border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:700}
.rp .ok{background:#d7f3e3;color:#1c7a4d}.rp .re{background:#fdf1d4;color:#8a5a00}
.rp .big{font-size:1.6rem;font-weight:700;color:var(--night)}
.rp .ft{color:#4b6358;font-size:.85rem;margin-top:12px;text-align:center}

.rp .sh{border:0;border-radius:18px;padding:0;overflow:hidden;box-shadow:0 10px 30px -16px rgba(10,63,49,.45);background:#fff}
.rp .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 16px 12px;border-bottom:4px solid #f0be4d;background:#fff}
.rp .hd .l{flex:1;min-width:0}.rp .hd .r{flex:1;min-width:0;text-align:right}
.rp .hd img{width:clamp(56px,16vw,92px);height:auto;flex:none}
.rp .hd .e1{font-weight:800;font-size:clamp(.8rem,3.4vw,1.25rem);color:#0a3f31;line-height:1.2}
.rp .hd .tg{font-size:clamp(.55rem,2.2vw,.78rem);color:#4b6358;margin-top:3px}
.rp .hd .a1{font-family:Amiri,serif;font-size:clamp(1.05rem,4.6vw,1.7rem);font-weight:700;color:#0a3f31;line-height:1.3}
.rp .st{text-align:center;padding:12px 10px 4px}
.rp .st b{display:block;color:#0a3f31;font-size:clamp(.85rem,3.4vw,1.1rem)}
.rp .st span{font-family:Amiri,serif;font-size:clamp(1rem,4vw,1.4rem);color:#0f5a44}
.rp .bx{padding:6px 16px 14px}
.rp .bx h3{text-align:center;color:#0a3f31;font-size:clamp(.95rem,3.8vw,1.25rem);margin:12px 0 6px}
.rp table.in{width:100%;border-collapse:collapse}
.rp table.in td{padding:8px 6px;border-bottom:1px solid #e2eee7;font-size:clamp(.72rem,3vw,.95rem)}
.rp table.in td.k{color:#4b6358;width:34%}
.rp table.in td.v{font-weight:800;text-align:center;color:#111}
.rp table.in td.ka{font-family:Cairo,sans-serif;color:#4b6358;text-align:right;width:34%;font-size:1.1em}
.rp table.in td.pv{color:#1c7a4d}.rp table.in td.fv{color:#b3261e}
.rp table.rs{width:100%;border-collapse:collapse;margin-top:4px}
.rp table.rs th{background:#0a3f31;color:#fff;font-size:clamp(.5rem,2.2vw,.78rem);padding:8px 4px;text-align:center}
.rp table.rs th.s{text-align:left}
.rp table.rs td{padding:7px 4px;border-bottom:1px solid #e2eee7;text-align:center;font-size:clamp(.6rem,2.5vw,.88rem)}
.rp table.rs tr:nth-child(even) td{background:#f4faf6}
.rp table.rs td.n{text-align:left;font-weight:600}
.rp table.rs td.a{font-family:Amiri,serif;text-align:right;font-size:clamp(.75rem,3vw,1.05rem);color:#0a3f31}
.rp table.rs td.o{font-weight:800;color:#0a3f31}
.rp table.rs td.lo{color:#b3261e}.rp table.rs th small{font-weight:400;opacity:.85}
.rp table.rs tr.tt td{background:#e6f1ea;font-weight:800;color:#0a3f31;border-top:2px solid #0a3f31}
.rp .sh .hol{padding:0 16px}
.rp .sh .sg{padding:0 16px 16px}
.rp .sh .vl{margin:10px 16px 0;text-align:center;font-size:clamp(.55rem,2.2vw,.75rem);color:#4b6358}
@media print{.rp table.rs th,.rp table.rs tr.tt td,.rp table.rs tr:nth-child(even) td{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
@page{size:A4;margin:10mm}
@media print{header.top,footer,.noprint,#nt-toast,#nt-push{display:none!important}body{background:#fff!important}.rp{max-width:none}.rp .sh{break-after:page;border-radius:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.rp .sh:last-of-type{break-after:auto}.rp .cd2{break-inside:avoid}.rp table.sc th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`;

const AR = n => String(n).replace(/\d/g, x => "٠١٢٣٤٥٦٧٨٩"[x]);

const LVAR = { "Rawdatul Atfal": "روضة الأطفال", "Ibtidai": "ابتدائي", "I'dadi": "إعدادي", "Thanawi": "ثانوي", "Primary": "الصف الابتدائي", "JSS": "المتوسط (JSS)", "SSS": "الثانوي (SSS)" };
const LVFIX = { "Kindergarten (KG)": "رياض الأطفال (KG)", "Beginner": "مبتدئ", "Intermediate": "متوسط", "Advanced": "متقدم" };
const levelAr = lv => { lv = String(lv || ""); if (LVFIX[lv]) return LVFIX[lv]; const m = lv.match(/^(.*?)\s*(\d+)$/); if (m && LVAR[m[1]]) return LVAR[m[1]] + " " + AR(m[2]); return ""; };
const termAr = n => { n = String(n || ""); if (/first|1st/i.test(n)) return "الفصل الأول"; if (/second|2nd/i.test(n)) return "الفصل الثاني"; if (/third|3rd/i.test(n)) return "الفصل الثالث"; return ""; };
const GRAR = { A: "ممتاز", B: "جيد جدًا", C: "جيد", D: "مقبول", F: "راسب" };
const dfmtAr = s => { if (!s) return ""; const d = new Date(s + "T00:00:00"); try { return isNaN(d) ? "" : d.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return ""; } };
const dfmt = s => { if (!s) return ""; const d = new Date(s + "T00:00:00"); return isNaN(d) ? esc(s) : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
const SECAR = { islamic: "القسم العربي والإسلامي", western: "القسم الغربي" };

const GREN = { A: "Excellent", B: "Very Good", C: "Good", D: "Pass", F: "Fail" };
const ord = n => { n = Number(n); if (!n) return esc(n); const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
function sheet(d, g) {
  const MAX = 100, PASS = 50;
  const cd = g.card || null, mk = (cd && cd.marks) || {}, pt = (cd && cd.parts) || {};
  let rows = g.subjects && g.subjects.length ? g.subjects.slice() : [];
  Object.keys(mk).forEach(k => { if (!rows.some(x => x.name === k)) rows.push({ name: k, nameAr: "" }); });
  const semTxt = d.term ? esc(d.term.name) : "";
  const sesTxt = d.term && d.term.session ? esc(d.term.session) : "";
  const pct = cd && cd.percentage != null ? Number(cd.percentage) : null;
  const passed = pct != null ? pct >= PASS : null;
  const obtTot = rows.length * MAX, passTot = rows.length * PASS;
  const tot = cd && cd.total != null ? cd.total : "";
  const tv = (p, k) => p && p[k] !== "" && p[k] != null ? esc(p[k]) : "";
  const r = (en, v, ar, cls) => `<tr><td class="k">${en}</td><td class="v ${cls || ""}">${v || ""}</td><td class="ka" dir="rtl" lang="ar">${ar}</td></tr>`;
  let h = `<section class="sh"><div class="hd"><div class="l"><div class="e1">SIRAJUL UMMAH<br>ISLAMIC INSTITUTE</div><div class="tg">Qur’an, Arabic and Islamic Studies, Western Studies and Technology</div></div><img src="logo.svg" alt="" onerror="this.style.display='none'"><div class="r"><div class="a1" dir="rtl" lang="ar">معهد سراج الأمة<br>الإسلامي</div></div></div>`;
  h += `<div class="st"><b>Student Report Sheet · ${SEC[g.sec]} Section</b><span dir="rtl" lang="ar">كشف الدرجات · ${SECAR[g.sec]}</span></div>`;
  h += `<div class="bx"><h3>Student Information · <span style="font-family:Amiri,serif">معلومات الطالب</span></h3><table class="in">`
    + r("Name", esc(d.name), "الاسم")
    + r("Class", esc(g.level), "الصف")
    + r("Semester", semTxt, "الفصل الدراسي")
    + r("Session", sesTxt, "السنة الدراسية")
    + r("No. of students", cd && cd.classSize ? esc(cd.classSize) : "", "عدد الطلاب")
    + r("Position", cd && cd.position ? ord(cd.position) : "", "الترتيب")
    + r("Total score", cd && cd.total != null ? esc(tot) + " / " + obtTot : "", "المجموع الكلي")
    + r("Percentage", pct != null ? esc(pct) + "%" : "", "النسبة")
    + r("Grade", cd && cd.grade ? esc(GREN[cd.grade] || cd.grade) : "", "التقدير")
    + r("Final result", passed == null ? "" : passed ? "Passed" : "Not passed", passed == null ? "" : passed ? "ناجح" : "راسب", passed == null ? "" : passed ? "pv" : "fv")
    + `</table></div>`;
  h += `<div class="bx"><h3>Result · <span style="font-family:Amiri,serif">النتيجة</span></h3>`;
  if (!rows.length) h += `<p class="none" style="text-align:center">The subjects of this class have not been added yet.</p>`;
  else {
    h += `<table class="rs"><tr><th>#</th><th class="s">Subject</th><th>Arabic</th><th>Obtainable</th><th>Pass</th><th>Test<br><small>20</small></th><th>Exam<br><small>80</small></th><th>Obtained</th></tr>`;
    h += rows.map((x, i) => { const m = typeof mk[x.name] === "number" ? mk[x.name] : ""; const lo = m !== "" && m < PASS ? " lo" : ""; return `<tr><td>${i + 1}</td><td class="n">${esc(x.name)}</td><td class="a" dir="rtl">${esc(x.nameAr)}</td><td>${MAX}</td><td>${PASS}</td><td>${tv(pt[x.name], "test")}</td><td>${tv(pt[x.name], "exam")}</td><td class="o${lo}">${m === "" ? "" : esc(m)}</td></tr>`; }).join("");
    h += `<tr class="tt"><td></td><td class="n">TOTAL</td><td class="a" dir="rtl">المجموع</td><td>${obtTot}</td><td>${passTot}</td><td></td><td></td><td>${tot === "" ? "" : esc(tot)}</td></tr></table>`;
  }
  h += `</div>`;
  const at = (d.attendance || []).find(x => x.sec === g.sec);
  const atTxt = at && at.total ? at.attended + " of " + at.total + " (" + Math.round(100 * at.attended / at.total) + "%)" : "";
  const atAr = at && at.total ? AR(at.attended) + " من " + AR(at.total) + " (" + AR(Math.round(100 * at.attended / at.total)) + "٪)" : "";
  h += `<div class="bx"><table class="in">${r("Attendance", atTxt, "الحضور")}${r("Holiday begins", d.term ? dfmt(d.term.endDate) : "", "بداية العطلة")}${r("Next semester begins", d.nextTerm ? dfmt(d.nextTerm.startDate) : "", "الفصل الجديد")}</table></div>`;
  const im = (u, c) => u ? `<img class="${c}" src="${u}" alt="">` : "";
  const sg = d.signs || {};
  h += `<div class="sg"><div>${im(sg.director, "sig")}DIRECTOR’S SIGN <span class="a" dir="rtl">توقيع المدير</span></div><div>${im(sg.stamp, "stp")}OFFICIAL STAMP <span class="a" dir="rtl">ختم رسمي</span></div><div>${im(g.teacherSign, "sig")}CLASS TEACHER’S SIGN <span class="a" dir="rtl">توقيع المعلم</span></div></div>`;
  h += `<p class="vl">This result is valid only with the Institute’s stamp and signatures. · هذه النتيجة معتمدة بختم المعهد وتوقيعاته.</p></section>`;
  return h;
}

export function renderReport(d) {
  const when = d.generatedAt ? new Date(d.generatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
  const sheets = d.sheets && d.sheets.length ? d.sheets.filter(g => SEC[g.sec]) : Object.keys(SEC).filter(k => d.classes && d.classes[k] && d.classes[k] !== "none").map(k => ({ sec: k, level: d.classes[k], subjects: [] }));
  let h = `<div class="rp">`;
  h += sheets.length ? sheets.map(g => sheet(d, g)).join("") : `<section class="sh"><p class="none">No class has been chosen yet.</p></section>`;
  h += `<div class="rec noprint"><h2>Class record · سجل الفصل</h2><p class="none">Report date: ${esc(when)}</p>`;
  h += `<div class="cd2"><h3>Exam results</h3>` + (d.exams && d.exams.length ? `<table class="t"><tr><th>Course</th><th>Exam</th><th class="num">Score</th></tr>${d.exams.map(x => `<tr><td>${esc(x.course)}</td><td>${esc(x.exam)}</td><td class="num">${x.score == null ? '<span class="pill re">Awaiting marking</span>' : esc(x.score) + (x.total ? " / " + esc(x.total) : "")}</td></tr>`).join("")}</table>` : `<p class="none">No exam results for this period yet.</p>`) + `</div>`;
  h += `<div class="cd2"><h3>Attendance in class</h3>` + (d.attendance && d.attendance.length ? `<table class="t"><tr><th>Class</th><th class="num">Lectures attended</th></tr>${d.attendance.map(x => `<tr><td>${esc(x.room)}</td><td class="num">${x.attended} of ${x.total}${x.total ? " (" + Math.round(100 * x.attended / x.total) + "%)" : ""}</td></tr>`).join("")}</table>` : `<p class="none">No class attendance recorded for this period.</p>`) + `</div>`;
  h += `<div class="cd2"><h3>Stars from the teacher</h3><div class="big">${d.stars || 0} ⭐</div></div></div>`;
  h += `<p class="ft">Sirajul Ummah Islamic Institute · sirajul-ummah.com.ng</p></div>`;
  return h;
}
