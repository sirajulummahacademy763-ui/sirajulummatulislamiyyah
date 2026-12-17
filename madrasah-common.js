// Shared code for the physical-madrasah admission form, the rules page and the staff list.
// Everything is English + Arabic. The language comes from the site language switch (localStorage "siteLang").

export const LANG = (() => { try { return localStorage.getItem("siteLang") === "ar" ? "ar" : "en"; } catch (e) { return "en"; } })();

export const CLASSES = [
  ["KG 1", "الروضة 1"], ["KG 2", "الروضة 2"],
  ["Primary 3", "الابتدائي 3"], ["Primary 4", "الابتدائي 4"], ["Primary 5", "الابتدائي 5"],
  ["JSS 1", "المتوسط 1"], ["JSS 2", "المتوسط 2"], ["JSS 3", "المتوسط 3"],
  ["SS 1", "الثانوي 1"], ["SS 2", "الثانوي 2"], ["SS 3", "الثانوي 3"]
];
export const SESSIONS = [
  ["Weekdays after school", "أيام الأسبوع بعد المدرسة"],
  ["Saturday and Sunday mornings", "صباح السبت والأحد"],
  ["Either is fine", "كلاهما مناسب"]
];
export const QLEVELS = [
  ["Not started yet", "لم يبدأ بعد"],
  ["Qaidah (learning the letters)", "القاعدة (تعلّم الحروف)"],
  ["Can read the Qur'an", "يقرأ القرآن"],
  ["Has memorised some of the Qur'an", "يحفظ جزءًا من القرآن"]
];
export const RELS = [["Father", "الأب"], ["Mother", "الأم"], ["Guardian", "الوصي"]];
export const GENDERS = [["Male", "ذكر"], ["Female", "أنثى"]];

// Rules and regulations. h = heading, p = text. [English, Arabic]
export const RULES = [
  { h: ["Admission", "القبول"],
    p: ["Children from 4 years old and above may join, in KG 1, KG 2, Primary 3 to 5, JSS 1 to 3 and SS 1 to 3. The parent or guardian fills the online form truthfully and brings the printed PDF to the madrasah. A place is confirmed only after the madrasah approves the application.",
        "يُقبل الأطفال من سن أربع سنوات فما فوق في الصفوف: الروضة 1 و2، والابتدائي 3 إلى 5، والمتوسط 1 إلى 3، والثانوي 1 إلى 3. يملأ وليّ الأمر الاستمارة إلكترونيًا بصدق، ويحضر نسخة PDF المطبوعة إلى المدرسة. لا يُؤكَّد المقعد إلا بعد موافقة المدرسة على الطلب."] },
  { h: ["Attendance and time", "الحضور والمواعيد"],
    p: ["Students come on time on their class days. If a student will be absent, the parent tells the teacher the reason, on the same day if possible. Repeated absence or lateness without a reason leads to a warning to the parent.",
        "يحضر الطالب في الموعد المحدد في أيام صفه. وإذا تغيّب الطالب فعلى وليّ الأمر إبلاغ المعلم بالسبب في اليوم نفسه إن أمكن. ويؤدي تكرار الغياب أو التأخر بلا عذر إلى إنذار وليّ الأمر."] },
  { h: ["Dress and cleanliness", "اللباس والنظافة"],
    p: ["Students come clean, in modest and decent clothes that suit a place of learning. Girls cover their hair and wear loose, modest clothes.",
        "يأتي الطلاب نظيفين، بلباس ساتر محتشم يليق بمكان العلم. وتلبس الطالبات الحجاب واللباس الواسع الساتر."] },
  { h: ["Conduct and respect", "السلوك والاحترام"],
    p: ["Students respect their teachers, parents and classmates, greet with salaam, and keep the class calm. No fighting, insults, bullying, lying or stealing. Everyone takes care of the madrasah's property. Phones, games and toys are not brought to class unless a teacher allows it.",
        "يحترم الطلاب معلميهم ووالديهم وزملاءهم، ويبدؤون بالسلام، ويحافظون على هدوء الصف. يُمنع الشجار والسباب والتنمّر والكذب والسرقة. ويحافظ الجميع على ممتلكات المدرسة. لا يُحضر الطلاب الهواتف أو الألعاب إلى الصف إلا بإذن المعلم."] },
  { h: ["Discipline", "الانضباط"],
    p: ["Steps: a kind reminder, then a warning and a note to the parent, then a meeting with the parent, then a short suspension, and removal only in serious or repeated cases. No child is beaten, shouted at in abuse, or shamed. Correction is by advice, extra work or loss of a privilege.",
        "الخطوات: تذكير لطيف، ثم إنذار وإبلاغ وليّ الأمر، ثم لقاء مع وليّ الأمر، ثم إيقاف مؤقت، ولا يكون الفصل إلا في الحالات الخطيرة أو المتكررة. لا يُضرب أي طفل ولا يُشتم ولا يُهان. ويكون التأديب بالنصيحة أو بعمل إضافي أو بحرمان من امتياز."] },
  { h: ["Safety of children", "سلامة الأطفال"],
    p: ["A child is handed over only to the parent or guardian, or to a person named on the form. Teachers do not keep a child alone in a closed room. Any injury, sickness or worry is told to the parent at once. The parent must tell the madrasah about any allergy or health need.",
        "لا يُسلَّم الطفل إلا لوليّ أمره أو لشخص مذكور في الاستمارة. ولا يبقى المعلم مع طفل وحده في غرفة مغلقة. وأي إصابة أو مرض أو قلق يُبلَّغ به وليّ الأمر فورًا. وعلى وليّ الأمر إبلاغ المدرسة بأي حساسية أو حاجة صحية."] },
  { h: ["Photos and videos", "الصور والفيديو"],
    p: ["The madrasah takes a student's photo or video for teaching, records or promotion only if the parent said Yes on the form. A parent may change this at any time by telling the madrasah.",
        "لا تلتقط المدرسة صورة الطالب أو مقطعه المرئي للتعليم أو للسجلات أو للتعريف بالمدرسة إلا إذا وافق وليّ الأمر في الاستمارة. ويجوز لوليّ الأمر تغيير ذلك في أي وقت بإبلاغ المدرسة."] },
  { h: ["Exams and reports", "الاختبارات والتقارير"],
    p: ["Students sit tests and exams. Dates and pass marks are announced by the madrasah, and a report is shared with the parent after each exam period. Parents help their children with homework and Qur'an revision at home.",
        "يؤدي الطلاب الاختبارات والامتحانات. وتعلن المدرسة المواعيد ودرجات النجاح، ويُسلَّم تقرير لوليّ الأمر بعد كل فترة اختبارات. ويساعد الآباء أبناءهم في الواجبات ومراجعة القرآن في البيت."] },
  { h: ["Parents and complaints", "أولياء الأمور والشكاوى"],
    p: ["Parents keep their phone numbers up to date and speak to teachers with respect. A complaint goes first to the class teacher, then to the head of the madrasah. Meeting days are announced in advance.",
        "يحرص أولياء الأمور على تحديث أرقام هواتفهم ويخاطبون المعلمين باحترام. تُرفع الشكوى أولًا إلى معلم الصف ثم إلى مدير المدرسة. وتُعلَن مواعيد الاجتماعات مسبقًا."] },
  { h: ["Leaving or transfer", "الانسحاب أو الانتقال"],
    p: ["A parent who wants to withdraw a child tells the madrasah in writing or by message, returns any borrowed books, and collects the student's records.",
        "على وليّ الأمر الذي يريد سحب طفله إبلاغ المدرسة كتابةً أو برسالة، وإرجاع أي كتب مستعارة، واستلام سجلات الطالب."] }
];

export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const pick = (pair) => LANG === "ar" ? pair[1] : pair[0];

// Swap English text for Arabic on elements that have data-ar / data-ar-ph.
export function applyLang(root = document) {
  if (LANG !== "ar") return;
  root.querySelectorAll("[data-ar]").forEach(e => { e.textContent = e.getAttribute("data-ar"); });
  root.querySelectorAll("[data-ar-ph]").forEach(e => { e.setAttribute("placeholder", e.getAttribute("data-ar-ph")); });
}

export function ageOn(dobStr, now = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobStr || ""); if (!m) return null;
  const y = +m[1], mo = +m[2] - 1, d = +m[3];
  let a = now.getFullYear() - y;
  if (now.getMonth() < mo || (now.getMonth() === mo && now.getDate() < d)) a--;
  return a;
}

export function makeRef() {
  const al = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", b = new Uint8Array(6);
  (self.crypto || window.crypto).getRandomValues(b);
  return "PM-" + String(new Date().getFullYear()).slice(2) + "-" + Array.from(b, x => al[x % al.length]).join("");
}

// Shrink a chosen photo to a small JPEG (data URL) so it can be saved and printed.
export async function photoToDataUrl(file, maxW = 480, maxH = 600, q = 0.82) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const r = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
    const w = Math.max(1, Math.round(img.naturalWidth * r)), h = Math.max(1, Math.round(img.naturalHeight * r));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
    return c.toDataURL("image/jpeg", q);
  } finally { URL.revokeObjectURL(url); }
}

/* ------------------------------------------------------------------ PDF ---- */
const W = 1240, H = 1754, M = 70, G = "#f0be4d", D1 = "#0a3f31", D2 = "#0f5a44", INK = "#12251d", MUTE = "#5b7568";
const FONT = '"Figtree","Amiri","Noto Naskh Arabic","Noto Sans Arabic","Traditional Arabic","Segoe UI",Arial,sans-serif';
const isAr = s => /[\u0600-\u06FF]/.test(s || "");

async function loadImg(src) {
  return await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; setTimeout(() => res(null), 4000); });
}
async function fontsReady() {
  try { await Promise.all([document.fonts.load('700 26px "Figtree"'), document.fonts.load('26px "Figtree"'), document.fonts.load('26px "Amiri"'), document.fonts.load('700 26px "Amiri"')]); } catch (e) {}
  try { await document.fonts.ready; } catch (e) {}
}
function setF(x, size, bold) { x.font = (bold ? "700 " : "400 ") + size + "px " + FONT; }
function wrap(x, text, maxW) {
  const words = String(text || "").split(/\s+/).filter(Boolean), lines = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function draw(x, text, xx, y, o = {}) { // draws on a baseline; Arabic is right-aligned at xx+maxW when o.right
  const s = String(text == null ? "" : text); setF(x, o.size || 26, o.bold); x.fillStyle = o.color || INK; x.textBaseline = "alphabetic";
  const rtl = isAr(s); x.direction = rtl ? "rtl" : "ltr";
  if (o.align === "center") { x.textAlign = "center"; x.fillText(s, xx + (o.w || 0) / 2, y); }
  else if (o.align === "right" || (rtl && o.w)) { x.textAlign = "right"; x.fillText(s, xx + (o.w || 0), y); }
  else { x.textAlign = "left"; x.fillText(s, xx, y); }
  x.direction = "ltr"; x.textAlign = "left";
}
function newPage() { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); return { c, x }; }

async function header(pg, logo, title, sub, big) {
  const x = pg.x, hh = big ? 172 : 142;
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, D1); g.addColorStop(1, D2);
  x.fillStyle = g; x.fillRect(0, 0, W, hh); x.fillStyle = G; x.fillRect(0, hh, W, 7);
  let lx = M;
  if (logo) { x.drawImage(logo, M, hh / 2 - (big ? 50 : 36), big ? 100 : 72, big ? 100 : 72); lx = M + (big ? 120 : 92); }
  draw(x, "Sirajul Ummah Islamic Institute", lx, hh / 2 - (big ? 16 : 6), { size: big ? 30 : 24, bold: true, color: "#fff" });
  draw(x, title[0], lx, hh / 2 + (big ? 34 : 30), { size: big ? 36 : 26, bold: true, color: G });
  draw(x, "معهد سراج الأمة الإسلامية", M, hh / 2 - (big ? 16 : 6), { size: big ? 32 : 26, bold: true, color: "#fff", w: W - 2 * M, align: "right" });
  draw(x, title[1], M, hh / 2 + (big ? 34 : 30), { size: big ? 36 : 28, bold: true, color: G, w: W - 2 * M, align: "right" });
  if (sub) draw(x, sub, lx, hh - 12, { size: 20, color: "#dbe9e1" });
  return hh + 7;
}
function sectionTitle(x, y, en, ar) {
  x.fillStyle = "#eef6f1"; x.fillRect(M, y, W - 2 * M, 40); x.fillStyle = G; x.fillRect(M, y, 7, 40);
  draw(x, en, M + 20, y + 28, { size: 22, bold: true, color: D1 });
  draw(x, ar, M, y + 29, { size: 25, bold: true, color: D1, w: W - 2 * M - 16, align: "right" });
  return y + 40 + 12;
}
// One labelled cell. Returns the height used.
function cell(x, cx, cy, cw, labEn, labAr, value, lines = 1) {
  draw(x, labEn, cx, cy + 20, { size: 19, color: MUTE });
  draw(x, labAr, cx, cy + 21, { size: 21, color: MUTE, w: cw, align: "right" });
  if (Array.isArray(value)) { // [English, Arabic] shown on one line: English left, Arabic right
    let size = 28; const fit = () => { setF(x, size, true); const a = x.measureText(value[0]).width; x.direction = "rtl"; const b = x.measureText(value[1]).width; x.direction = "ltr"; return a + b + 24 <= cw; };
    while (!fit() && size > 23) size--;
    if (!fit()) { size = 26; draw(x, value[0], cx, cy + 54, { size, bold: true }); draw(x, value[1], cx, cy + 88, { size, bold: true, w: cw, align: "right" });
      x.strokeStyle = "#cfe0d6"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx, cy + 100); x.lineTo(cx + cw, cy + 100); x.stroke(); return 54 + 34 + 20; }
    draw(x, value[0], cx, cy + 54, { size, bold: true }); draw(x, value[1], cx, cy + 54, { size, bold: true, w: cw, align: "right" });
    x.strokeStyle = "#cfe0d6"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx, cy + 66); x.lineTo(cx + cw, cy + 66); x.stroke();
    return 54 + 20;
  }
  let v = String(value == null || value === "" ? "-" : value), size = 28;
  setF(x, size, true);
  let ls;
  if (lines === 1) { while (x.measureText(v).width > cw - 4 && size > 17) { size--; setF(x, size, true); } ls = [v]; }
  else { ls = wrap(x, v, cw - 4).slice(0, lines); }
  const rtl = isAr(v);
  ls.forEach((l, i) => draw(x, l, cx, cy + 54 + i * 34, { size, bold: true, w: cw, align: rtl ? "right" : "left" }));
  x.strokeStyle = "#cfe0d6"; x.lineWidth = 1.5; x.beginPath(); const ey = cy + 54 + (ls.length - 1) * 34 + 12; x.moveTo(cx, ey); x.lineTo(cx + cw, ey); x.stroke();
  return 54 + (ls.length - 1) * 34 + 20;
}
function row(x, y, cells, lines = 1) { // cells: [[enLabel, arLabel, value, weight]]
  const total = W - 2 * M, gap = 28, wsum = cells.reduce((a, c) => a + (c[3] || 1), 0), usable = total - gap * (cells.length - 1);
  let cx = M, h = 0;
  for (const c of cells) { const cw = usable * (c[3] || 1) / wsum; h = Math.max(h, cell(x, cx, y, cw, c[0], c[1], c[2], c[4] || lines)); cx += cw + gap; }
  return y + h;
}
const lab = (pairs, v) => { const p = pairs.find(q => q[0] === v); return p || (v || ""); };

async function drawForm(d, logo) {
  const pg = newPage(), x = pg.x;
  let y = await header(pg, logo, ["MADRASAH ADMISSION FORM", "استمارة القبول بالمدرسة"], "", true);
  // reference line
  draw(x, "Ref: " + d.ref, M, y + 40, { size: 28, bold: true, color: D1 });
  draw(x, "Date: " + d.dateText, M, y + 40, { size: 24, color: MUTE, w: W - 2 * M, align: "right" });
  y += 62;
  y = sectionTitle(x, y, "1  Student", "الطالب");
  // photo
  const px = M, py = y, pw = 220, ph = 270;
  x.fillStyle = "#f4f8f5"; x.fillRect(px, py, pw, ph);
  if (d.photo) { const im = await loadImg(d.photo); if (im) { const s = Math.max(pw / im.width, ph / im.height), w = im.width * s, h = im.height * s; x.save(); x.beginPath(); x.rect(px, py, pw, ph); x.clip(); x.drawImage(im, px + (pw - w) / 2, py + (ph - h) / 2, w, h); x.restore(); } }
  x.strokeStyle = G; x.lineWidth = 5; x.strokeRect(px, py, pw, ph);
  // fields right of photo
  const fx = M + pw + 40, fw = W - M - fx, half = (fw - 28) / 2;
  let ry = py;
  ry += cell(x, fx, ry, fw, "Full name", "الاسم الكامل", d.name); 
  const a = d.age != null ? "  (" + d.age + " yrs)" : "";
  cell(x, fx, ry, half, "Gender", "الجنس", lab(GENDERS, d.gender)); const h2 = cell(x, fx + half + 28, ry, half, "Date of birth", "تاريخ الميلاد", d.dob + a); ry += h2;
  cell(x, fx, ry, half, "Class applying for", "الصف المطلوب", lab(CLASSES, d.cls)); const h3 = cell(x, fx + half + 28, ry, half, "Preferred time", "الوقت المفضل", lab(SESSIONS, d.sess)); ry += h3;
  y = Math.max(py + ph, ry) + 14;
  y = sectionTitle(x, y, "2  Home", "السكن");
  y = row(x, y, [["Home address", "عنوان المنزل", d.address]], 2) + 6;
  y = row(x, y, [["State / Local government", "الولاية / المنطقة", d.lga, 1], ["Nearest landmark or bus stop", "أقرب معلم أو موقف", d.landmark, 1]]) + 6;
  y = sectionTitle(x, y + 4, "3  Parent or guardian", "وليّ الأمر");
  y = row(x, y, [["Name", "الاسم", d.pname, 1.3], ["Relationship", "صلة القرابة", lab(RELS, d.rel), .8], ["Phone", "الهاتف", d.pphone, 1]]) + 6;
  y = row(x, y, [["WhatsApp", "واتساب", d.pwhats, 1], ["Email", "البريد الإلكتروني", d.pemail, 1.3], ["Emergency contact", "جهة اتصال للطوارئ", (d.ename || "") + (d.ephone ? " - " + d.ephone : ""), 1.3]]) + 6;
  y = sectionTitle(x, y + 4, "4  Learning so far", "التعليم السابق");
  y = row(x, y, [["Madrasah before?", "درس بمدرسة سابقًا؟", d.prevM === "Yes" ? ["Yes" + (d.prevWhere ? " - " + d.prevWhere : ""), "نعم"] : ["No", "لا"], 1.3], ["Qur'an level", "مستوى القرآن", lab(QLEVELS, d.qlvl), 1.5], ["Current school", "المدرسة الحالية", d.school, 1]]) + 6;
  y = sectionTitle(x, y + 4, "5  Pick-up and health", "الاستلام والصحة");
  y = row(x, y, [["People allowed to collect the child", "من يحق له استلام الطفل", d.collect]], 2) + 6;
  y = row(x, y, [["Allergy or health need", "الحساسية أو الحالة الصحية", d.health]], 2) + 6;
  y = sectionTitle(x, y + 4, "6  Agreement", "الإقرار");
  y = row(x, y, [["Photos / video", "التصوير", d.consent === "Yes" ? ["Yes", "نعم"] : ["No", "لا"], .8], ["Rules accepted", "قبول اللوائح", ["Yes", "نعم"], .9], ["Signed (typed) by", "التوقيع (كتابةً)", d.signed, 1.4]]) + 6;
  // footer
  const fy = Math.max(y + 10, H - 200);
  x.strokeStyle = "#9db8a9"; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(M, fy + 70); x.lineTo(M + 440, fy + 70); x.moveTo(W - M - 440, fy + 70); x.lineTo(W - M, fy + 70); x.stroke();
  draw(x, "Parent / guardian signature", M, fy + 98, { size: 21, color: MUTE }); draw(x, "توقيع وليّ الأمر", M, fy + 99, { size: 23, color: MUTE, w: 440, align: "right" });
  draw(x, "Madrasah stamp", W - M - 440, fy + 98, { size: 21, color: MUTE }); draw(x, "ختم المدرسة", W - M - 440, fy + 99, { size: 23, color: MUTE, w: 440, align: "right" });
  draw(x, "Please print this form, sign it and bring it to the madrasah.", M, fy + 138, { size: 21, color: D2, w: W - 2 * M, align: "center" });
  draw(x, "الرجاء طباعة الاستمارة والتوقيع عليها وإحضارها إلى المدرسة.", M, fy + 168, { size: 23, color: D2, w: W - 2 * M, align: "center" });
  return pg;
}

async function drawRules(d, logo) {
  const pages = []; let pg = newPage(), x = pg.x, first = true;
  let y = await header(pg, logo, ["RULES AND REGULATIONS", "القواعد واللوائح"], "Ref: " + d.ref, false) + 26;
  const colW = (W - 2 * M - 40) / 2, lh = 31, lha = 36;
  for (let i = 0; i < RULES.length; i++) {
    const r = RULES[i];
    setF(x, 23, false); const en = wrap(x, r.p[0], colW);
    setF(x, 26, false); x.direction = "rtl"; const ar = wrap(x, r.p[1], colW); x.direction = "ltr";
    const need = 52 + Math.max(en.length * lh, ar.length * lha) + 22;
    if (y + need > H - (i === RULES.length - 1 ? 250 : 60)) { pages.push(pg); pg = newPage(); x = pg.x; y = await header(pg, logo, ["RULES AND REGULATIONS", "القواعد واللوائح"], "Ref: " + d.ref, false) + 26; }
    x.fillStyle = "#eef6f1"; x.fillRect(M, y, W - 2 * M, 38);
    draw(x, (i + 1) + ". " + r.h[0], M + 14, y + 27, { size: 23, bold: true, color: D1 });
    draw(x, r.h[1] + " ." + (i + 1), M, y + 28, { size: 25, bold: true, color: D1, w: W - 2 * M - 14, align: "right" });
    y += 52;
    en.forEach((l, k) => draw(x, l, M, y + k * lh + 20, { size: 23, color: INK }));
    x.direction = "rtl"; ar.forEach((l, k) => draw(x, l, M + colW + 40, y + k * lha + 22, { size: 26, color: INK, w: colW, align: "right" })); x.direction = "ltr";
    y += Math.max(en.length * lh, ar.length * lha) + 22;
  }
  // acceptance
  y += 6; x.strokeStyle = G; x.lineWidth = 3; x.strokeRect(M, y, W - 2 * M, 170);
  draw(x, "I have read the rules and regulations and I accept them.", M + 22, y + 44, { size: 25, bold: true, color: D1 });
  draw(x, "قرأتُ القواعد واللوائح وأقبلها.", M, y + 46, { size: 27, bold: true, color: D1, w: W - 2 * M - 22, align: "right" });
  draw(x, "Parent / guardian: " + (d.signed || d.pname || ""), M + 22, y + 92, { size: 24, color: INK });
  draw(x, "Date: " + d.dateText, M + 22, y + 130, { size: 22, color: MUTE });
  x.strokeStyle = "#9db8a9"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(W - M - 460, y + 130); x.lineTo(W - M - 22, y + 130); x.stroke();
  draw(x, "Signature", W - M - 460, y + 156, { size: 20, color: MUTE }); draw(x, "التوقيع", W - M - 460, y + 157, { size: 22, color: MUTE, w: 438, align: "right" });
  pages.push(pg); return pages;
}

function jpegBytes(c) { return new Promise((res, rej) => c.toBlob(b => b ? b.arrayBuffer().then(a => res(new Uint8Array(a))) : rej(new Error("no image")), "image/jpeg", 0.86)); }

function makePdf(imgs) { // imgs: [{bytes,w,h}] -> Blob (one A4 page per image)
  const enc = new TextEncoder(), parts = [], offs = []; let pos = 0;
  const put = b => { const u = typeof b === "string" ? enc.encode(b) : b; parts.push(u); pos += u.length; };
  const obj = (n, body) => { offs[n] = pos; put(n + " 0 obj\n"); put(body); put("\nendobj\n"); };
  put("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const n = imgs.length, kids = imgs.map((_, i) => (3 + i * 3) + " 0 R").join(" ");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [" + kids + "] /Count " + n + " >>");
  imgs.forEach((im, i) => {
    const p = 3 + i * 3, c = p + 1, m = p + 2, content = "q 595.28 0 0 841.89 0 0 cm /Im0 Do Q";
    obj(p, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 " + m + " 0 R >> >> /Contents " + c + " 0 R >>");
    obj(c, "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream");
    offs[m] = pos; put(m + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + im.w + " /Height " + im.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + im.bytes.length + " >>\nstream\n"); put(im.bytes); put("\nendstream\nendobj\n");
  });
  const total = 3 + n * 3, xref = pos;
  let t = "xref\n0 " + total + "\n0000000000 65535 f \n";
  for (let i = 1; i < total; i++) t += String(offs[i]).padStart(10, "0") + " 00000 n \n";
  put(t + "trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
  return new Blob(parts, { type: "application/pdf" });
}

// Main entry: application data -> PDF Blob (form page + rules pages).
export async function buildPdf(d) {
  await fontsReady();
  const logo = await loadImg("logo.svg");
  const data = Object.assign({}, d);
  if (!data.dateText) { const dt = d.createdAtMs ? new Date(d.createdAtMs) : new Date(); data.dateText = dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  if (data.age == null) data.age = ageOn(data.dob);
  const pages = [await drawForm(data, logo), ...(await drawRules(data, logo))];
  const imgs = [];
  for (const p of pages) imgs.push({ bytes: await jpegBytes(p.c), w: W, h: H });
  return makePdf(imgs);
}

export function downloadBlob(blob, name) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
