// A student may take only ONE Qur'an programme and ONE tech skill.
// If an older registration holds more than one, a box asks the student to pick one. It stays until they do.
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { auth, db } from "./firebase-config.js";

const QURAN = ["Murojah with Ijazah", "Memorization with Tajweed", "Reading"];
const SKILLS = ["AI and Machine Learning", "Frontend Web Development", "Backend Web Development", "Full Stack Web Development", "Graphic Design", "UI/UX Design", "3D Modeling"];
const AR = (() => { try { return localStorage.getItem("siteLang") === "ar"; } catch (e) { return false; } })();
const T = (en, ar) => AR ? ar : en;
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

onAuthStateChanged(auth, async u => {
  await new Promise(r => setTimeout(r, 1500));          // let the page show first
  if (!u || document.getElementById("onechoice")) return;
  const key = "oneOk_" + u.uid;
  try { if (sessionStorage.getItem(key)) return; } catch (e) {}
  try {
    const d = await getDoc(doc(db, "students", u.uid));
    if (!d.exists()) { try { sessionStorage.setItem(key, "1"); } catch (e) {} return; }
    const s = d.data();
    const q = String((s.madrasah || {}).quran || "").trim();
    const badQ = q && !QURAN.includes(q);
    const areas = ((s.technology || {}).areas || []).filter(Boolean);
    const tech = s.technology || null;
    const oldLevel = tech && tech.level && tech.level !== "Skills";
    const validSkill = areas.length === 1 && SKILLS.includes(areas[0]);
    const classSkill = s.classes && SKILLS.includes(s.classes.tech);
    // more than one skill, or an old skill name we no longer offer, or an old level with no skill at all
    const badT = !!tech && !validSkill && (areas.length > 0 || (oldLevel && !classSkill));
    if (!badQ && !badT) { try { sessionStorage.setItem(key, "1"); } catch (e) {} return; }

    // offer only what the student had chosen before (or all of them if we cannot tell)
    let qOpts = QURAN.filter(x => q.toLowerCase().includes(x.split(" ")[0].toLowerCase()));
    if (qOpts.length < 2) qOpts = QURAN;
    const tOpts = areas.filter(a => SKILLS.includes(a)).length > 1 ? areas.filter(a => SKILLS.includes(a)) : SKILLS;

    const st = document.createElement("style");
    st.textContent = "#onechoice{position:fixed;inset:0;z-index:2147483100;background:rgba(5,30,22,.96);display:grid;place-items:center;padding:16px;overflow:auto}#ocbox{background:#fff;color:#12251d;border-radius:18px;max-width:460px;width:100%;padding:24px 20px;border-top:6px solid #f0be4d;font-family:Figtree,system-ui,sans-serif}#ocbox h2{margin:0 0 8px;color:#0a3f31;font-family:Amiri,serif;font-size:1.5rem}#ocbox h3{margin:16px 0 6px;color:#0a3f31;font-size:1.05rem}#ocbox label{display:flex;gap:10px;align-items:center;padding:10px 12px;border:1.5px solid #cfe0d6;border-radius:10px;margin:6px 0;font-weight:600}#ocbox input{width:20px;height:20px;accent-color:#0a3f31}#ocbox button{width:100%;margin-top:16px;padding:14px;border:0;border-radius:12px;background:#0a3f31;color:#f0be4d;font:700 1.05rem Figtree,sans-serif;cursor:pointer}#ocer{color:#b3261e;font-weight:600;margin-top:10px}";
    document.head.appendChild(st);
    const ov = document.createElement("div"); ov.id = "onechoice"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    if (AR) ov.dir = "rtl";
    const group = (name, title, list) => '<h3>' + title + '</h3>' + list.map(x => '<label><input type="radio" name="' + name + '" value="' + esc(x) + '"> ' + esc(x) + '</label>').join("");
    ov.innerHTML = '<div id="ocbox"><h2>' + T("Please choose only one", "يرجى اختيار خيار واحد فقط") + '</h2>'
      + '<p>' + T("You can take only ONE " + (badQ && badT ? "Qur'an programme and ONE tech skill" : badQ ? "Qur'an programme" : "tech skill") + ". Your account has more than one. Please choose the one you want.", "يمكنك اختيار خيار واحد فقط. حسابك يحتوي على أكثر من خيار. يرجى اختيار ما تريد.") + '</p>'
      + (badQ ? group("oq", T("Qur'an programme", "برنامج القرآن"), qOpts) : "")
      + (badT ? group("ot", T("Tech skill", "المهارة التقنية"), tOpts) : "")
      + '<button id="ocsave" type="button">' + T("Save my choice", "احفظ اختياري") + '</button><div id="ocer"></div></div>';
    document.body.appendChild(ov);
    document.documentElement.style.overflow = "hidden";
    document.getElementById("ocsave").onclick = async () => {
      const er = document.getElementById("ocer"); er.textContent = "";
      const pick = n => { const r = ov.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ""; };
      const nq = badQ ? pick("oq") : "", nt = badT ? pick("ot") : "";
      if ((badQ && !nq) || (badT && !nt)) { er.textContent = T("Please choose one in each list.", "يرجى اختيار واحد في كل قائمة."); return; }
      const up = {};
      if (badQ) up.madrasah = Object.assign({}, s.madrasah || {}, { quran: nq });
      if (badT) up.technology = { level: "Skills", areas: [nt] };
      try {
        await updateDoc(doc(db, "students", u.uid), up);
        try { sessionStorage.setItem(key, "1"); sessionStorage.removeItem("feeSt_" + u.uid); } catch (e) {}
        ov.remove(); document.documentElement.style.overflow = "";
        location.reload();
      } catch (e) { er.textContent = T("Could not save: ", "تعذر الحفظ: ") + (e.code || e.message); }
    };
  } catch (e) { /* never block a student because of an error */ }
});
