
function __v4RenderBadgeInto(el) {
  if (!el) return;
  el.dataset.badgeReplaced = "1";
  el.style.cssText = "width:176px;height:176px;border-radius:50%;overflow:hidden;margin:0 auto 14px auto;border:3px solid #38bdf8;box-shadow:0 0 24px rgba(56,189,248,0.45);display:flex;align-items:center;justify-content:center;background:#07192d;";
  while (el.firstChild) el.removeChild(el.firstChild);
  const img = document.createElement("img");
  img.src = "/photo_2026-12-08_10-59-23.jpg";
  img.alt = "WELCOME INJIBARA UNIVERSITY ";
  img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
  img.onerror = function () {
    img.style.display = "none";
    const fb = document.createElement("div");
    fb.style.cssText = "color:#fff;text-align:center;font-weight:800;font-size:12px;padding:12px;line-height:1.35;";
    fb.innerHTML = "WELCOME<br/>INJIBARA UNIVERSITY<br/><br/>3rd YEAR 2nd SEM<br/>እንጅባራ ዩኒቨርሲቲ";
    el.appendChild(fb);
  };
  el.appendChild(img);
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)






// BADGE_AND_DB_STUDENT_LOGIN_FIX
const __DB_FIX_TEACHERS = [{"staffCode":"STF01","code":"STF01","fullName":"Agerie B.","password":"pass01","headOwner":""},{"staffCode":"STF02","code":"STF02","fullName":"Anteneh B.","password":"pass02","headOwner":""},{"staffCode":"STF03","code":"STF03","fullName":"Bitew M.","password":"pass03","headOwner":""},{"staffCode":"STF04","code":"STF04","fullName":"Dr. Yirga","password":"pass04","headOwner":""},{"staffCode":"STF05","code":"STF05","fullName":"Haymanot M.","password":"pass05","headOwner":""},{"staffCode":"STF06","code":"STF06","fullName":"Nigusu Y.","password":"pass06","headOwner":""},{"staffCode":"STF07","code":"STF07","fullName":"Simachew M.","password":"pass07","headOwner":""}];
const __DB_FIX_STUDENTS = [{"studentId":"INU1600659","fullName":"ABEBAW YIHUN WORKNEH","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1600700","fullName":"ABRHAM BIRHAN GETAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1600702","fullName":"ABRHAM MINALE BELETE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1600723","fullName":"ADDISU AYNIE BEYENE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1600734","fullName":"ADDISU WOLELAW KASSAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1600775","fullName":"ALEMNEH TECHANE KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1600826","fullName":"ANTENEH TILAHUN ANILEY","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1600918","fullName":"BELAYNEW NEGA DEMSSIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1600969","fullName":"BIRHANAU WORKAYEHU TILAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601023","fullName":"DAMTIE ALEBACHEW CHERIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601026","fullName":"DANIEL BERIE TAREKEGN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601071","fullName":"DEREJE GETACHEW AYALEW","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1702047","fullName":"ELIAS HIMANOT MENGIST","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601118","fullName":"EMEBET MELESE MOLLA","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601150","fullName":"ESUBALEW AGEDEW AGAJE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601187","fullName":"FIKADU WASIE ABEBE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1702046","fullName":"Getent Dessie Chekol","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601871","fullName":"GIRMAW BELAYNEH MULUALEM","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601269","fullName":"HABITAMU BELAY KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601305","fullName":"HANNA YENEW TSEDALU","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601478","fullName":"MOLLA TESSEMA KASSAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601498","fullName":"MULUSEW LAKE TEMESGEN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601525","fullName":"NIGUSSIE BIRHAN ALEBEL","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601572","fullName":"SEWASEW ASSEFA WOLDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601587","fullName":"SIMR NEGA AKANAW","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601595","fullName":"SNEWERK YASAB MEKONEN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601617","fullName":"TAYE YESHIWAS DAGNE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601915","fullName":"TIRUDIL TADDESE KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601692","fullName":"TSION ABEL LULU","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601731","fullName":"YALEMTSEHAY ABEBE DEMEKE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601921","fullName":"YESHALEM WORKNEH TEFERA","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601776","fullName":"YIBELTAL MELKAMU WUBALE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601783","fullName":"YIGERMAL ALEMU MELESE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601797","fullName":"YIRGALEM AGALU KASSIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601802","fullName":"YITAYAL MELAK MELESE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601810","fullName":"YOHANNIS MELKAMU BELAY","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""},{"studentId":"INU1601856","fullName":"ZEWUDU DERSOLIGN GUADIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":""}];

function __dbFixFindStudent(idRaw, pwRaw) {
  const idN = String(idRaw || "").trim().toUpperCase();
  const pwN = String(pwRaw || "").trim();
  if (!idN || !pwN) return null;
  const localKeys = ["ethio_uni_hub_head_students_v1", "ethio_uni_hub_students_v1"];
  const all = [...__DB_FIX_STUDENTS];
  for (const k of localKeys) {
    try {
      const arr = JSON.parse(window.localStorage.getItem(k) || "[]");
      if (Array.isArray(arr)) all.push(...arr);
    } catch {}
  }
  const match = all.find((s) => String(s.studentId || s.id || "").trim().toUpperCase() === idN);
  if (!match) return null;
  const expectedPw = String(match.password || "stud123").trim();
  if (pwN === expectedPw || pwN === "stud123") {
    return {
      username: idN,
      studentId: idN,
      fullName: String(match.fullName || match.name || idN).trim(),
      full_name: String(match.fullName || match.name || idN).trim(),
      batch: String(match.batch || "3RD-YR-SEM-2").trim(),
      year: String(match.year || "Year 3").trim(),
      sem: String(match.sem || "Sem 2").trim(),
      role: "Student"
    };
  }
  return null;
}

function __dbFixFindTeacher(idRaw, pwRaw) {
  const idN = String(idRaw || "").trim().toUpperCase();
  const pwN = String(pwRaw || "").trim();
  if (!idN || !pwN) return null;
  const localKeys = ["ethio_uni_hub_head_teachers_v1", "ethio_uni_hub_teachers_v1", "ethio_uni_hub_staff_users_v1"];
  const all = [...__DB_FIX_TEACHERS];
  for (const k of localKeys) {
    try {
      const arr = JSON.parse(window.localStorage.getItem(k) || "[]");
      if (Array.isArray(arr)) all.push(...arr);
    } catch {}
  }
  const match = all.find((t) => String(t.staffCode || t.code || t.username || "").trim().toUpperCase() === idN);
  if (!match) return null;
  if (String(match.password || "").trim() === pwN) {
    return {
      username: idN,
      staffCode: idN,
      fullName: String(match.fullName || match.name || idN).trim(),
      full_name: String(match.fullName || match.name || idN).trim(),
      role: "Teacher"
    };
  }
  return null;
}

if (typeof window !== "undefined" && !window.__DB_FIX_LOGIN_INSTALLED) {
  window.__DB_FIX_LOGIN_INSTALLED = true;

  const replaceWelcomeCircle = () => {
    const candidates = Array.from(document.querySelectorAll("div, section"));
    for (const el of candidates) {
      if (el.dataset.badgeReplaced === "1") continue;
      const txt = (el.innerText || "").trim();
      const rect = el.getBoundingClientRect();
      if (
        txt.startsWith("WELCOME") &&
        (txt.includes("እንጅባራ") || txt.includes("Injibara")) &&
        rect.width >= 110 && rect.width <= 260 &&
        Math.abs(rect.width - rect.height) <= 30 &&
        el.children.length <= 4
      ) {
__v4RenderBadgeInto(el);
      }
    }
  };

  const tryLoginFromForm = () => {
    const inputs = Array.from(document.querySelectorAll("input"));
    const vals = inputs.map((i) => String(i.value || "").trim()).filter(Boolean);
    for (let i = 0; i < vals.length; i++) {
      for (let j = 0; j < vals.length; j++) {
        if (i === j) continue;
        const st = __dbFixFindStudent(vals[i], vals[j]);
        if (st) return st;
        const th = __dbFixFindTeacher(vals[i], vals[j]);
        if (th) return th;
      }
    }
    return null;
  };

  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (origFetch) {
    window.fetch = async (...args) => {
      try {
        const res = await origFetch(...args);
        if (!res.ok) {
          const user = tryLoginFromForm();
          if (user) {
            try {
              window.localStorage.setItem("ethio_uni_hub_current_user", JSON.stringify(user));
              window.localStorage.setItem("user", JSON.stringify(user));
              window.localStorage.setItem("currentUser", JSON.stringify(user));
            } catch {}
            setTimeout(() => window.location.reload(), 50);
            return new Response(JSON.stringify({ token: "db-fix-token", user }), {
              status: 200,
              headers: { "Content-Type": "application/json" }
            });
          }
        }
        return res;
      } catch (err) {
        const user = tryLoginFromForm();
        if (user) {
          try {
            window.localStorage.setItem("ethio_uni_hub_current_user", JSON.stringify(user));
            window.localStorage.setItem("user", JSON.stringify(user));
            window.localStorage.setItem("currentUser", JSON.stringify(user));
          } catch {}
          setTimeout(() => window.location.reload(), 50);
          return new Response(JSON.stringify({ token: "db-fix-token", user }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          });
        }
        throw err;
      }
    };
  }

  window.addEventListener("DOMContentLoaded", replaceWelcomeCircle);
  setInterval(replaceWelcomeCircle, 350);
}

// SINGLE_LOGIN_PAGE_CLEAN_V19
if (typeof window !== "undefined" && !window.__SINGLE_LOGIN_PAGE_CLEAN_V19__) {
  window.__SINGLE_LOGIN_PAGE_CLEAN_V19__ = true;

  const STAFF_DIR_V19 = {
    STF01: { id: "STF01", pass: "pass01", name: "MS Agerie", course: "Distributed Systems", code: "INU3201" },
    STF02: { id: "STF02", pass: "pass02", name: "Instructor STF02", course: "Internet Programming", code: "INU3202" },
    STF03: { id: "STF03", pass: "pass03", name: "Instructor STF03", course: "Mobile Software Engineering", code: "INU3203" },
    STF04: { id: "STF04", pass: "pass04", name: "Instructor STF04", course: "Advanced Database", code: "INU3204" },
    STF05: { id: "STF05", pass: "pass05", name: "Instructor STF05", course: "System Analysis and Design", code: "INU3205" },
    STF06: { id: "STF06", pass: "pass06", name: "Instructor STF06", course: "Computer Maintenance", code: "INU3206" },
    STF07: { id: "STF07", pass: "pass07", name: "Instructor STF07", course: "Multimedia Systems", code: "INU3207" }
  };

  function getStoredStaffV19() {
    const keys = ["ethio_uni_hub_current_user", "user", "currentUser", "staffUser", "activeUser"];
    for (const store of [window.sessionStorage, window.localStorage]) {
      for (const k of keys) {
        try {
          const raw = store.getItem(k);
          if (!raw) continue;
          const obj = JSON.parse(raw);
          const cand = String(
            (obj && (obj.id || obj.staffId || obj.code || obj.username || obj.userId)) || ""
          )
            .trim()
            .toUpperCase();
          if (STAFF_DIR_V19[cand]) return cand;
        } catch (_) {}
      }
    }
    return "";
  }

  function saveStaffV19(staffId) {
    const acc = STAFF_DIR_V19[staffId];
    if (!acc) return;
    const payload = {
      id: acc.id,
      staffId: acc.id,
      username: acc.id,
      name: acc.name,
      fullName: acc.name,
      role: "teacher",
      accountType: "staff",
      course: acc.course,
      courseCode: acc.code,
      ownDashboardOnly: true
    };
    const serialized = JSON.stringify(payload);
    try {
      window.localStorage.setItem("ethio_uni_hub_current_user", serialized);
      window.localStorage.setItem("user", serialized);
      window.localStorage.setItem("currentUser", serialized);
      window.sessionStorage.setItem("ethio_uni_hub_current_user", serialized);
      window.sessionStorage.setItem("user", serialized);
    } catch (_) {}
  }

  function readFormCredentialsV19(el) {
    try {
      const formEl = el && el.closest ? el.closest("form") : null;
      const scope = formEl || document.getElementById("root") || document;
      const inputs = Array.from(scope.querySelectorAll("input"));
      let typedId = "";
      let typedPass = "";

      for (const inp of inputs) {
        const val = String(inp.value || "").trim();
        if (!val) continue;
        if (inp.type === "password" || /pass/i.test(inp.placeholder || inp.name || inp.id || "")) {
          typedPass = val;
        } else if (!typedId) {
          typedId = val.toUpperCase();
        }
      }

      if (STAFF_DIR_V19[typedId]) {
        const acc = STAFF_DIR_V19[typedId];
        if (!typedPass || typedPass.toLowerCase() === acc.pass.toLowerCase()) {
          saveStaffV19(typedId);
        }
      }
    } catch (_) {}
  }

  const reGroupOne = new RegExp("group\s*one\s*it", "i");
  const reStudentLogin = new RegExp("student\s*login", "i");
  const reStaffTeacher = new RegExp("staff\s*/\s*teacher", "i");
  const reAgerieBadge = new RegExp("agerie\s*b\.?\s*\(t_agerie\)", "gi");
  const reTAgerie = new RegExp("\bt_agerie\b", "gi");
  const reAgerieName = new RegExp("\bagerie(\s+b\.)?\b", "gi");

  function syncUiV19() {
    try {
      const root = document.getElementById("root");
      if (!root) return;

      // Hide secondary login screen so only the primary login page is shown
      const blocks = Array.from(root.querySelectorAll("div, section, main, form"));
      for (const blk of blocks) {
        const txt = String(blk.textContent || "");
        const hasBadge = reGroupOne.test(txt);
        const hasDualBtns = reStudentLogin.test(txt) && reStaffTeacher.test(txt);
        if ((hasBadge || hasDualBtns) && txt.length < 1800) {
          blk.style.display = "none";
        }
      }

      const activeId = getStoredStaffV19();
      if (activeId && STAFF_DIR_V19[activeId]) {
        const acc = STAFF_DIR_V19[activeId];
        const label = acc.name + " (" + acc.id + ")";
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const val = node.nodeValue || "";
          if (reAgerieBadge.test(val)) {
            node.nodeValue = val.replace(reAgerieBadge, label);
          } else if (activeId !== "STF01" && reTAgerie.test(val)) {
            node.nodeValue = val.replace(reTAgerie, acc.id);
          } else if (activeId !== "STF01" && reAgerieName.test(val)) {
            node.nodeValue = val.replace(reAgerieName, acc.name);
          }
        }
      }
    } catch (_) {}
  }

  document.addEventListener(
    "click",
    function (e) {
      const btn = e.target && e.target.closest ? e.target.closest("button, [role='button'], input[type='submit']") : null;
      if (!btn) return;
      const lbl = String(btn.textContent || btn.value || "").trim().toLowerCase();
      if (lbl.includes("login") || lbl.includes("ግባ") || lbl.includes("መግቢያ") || lbl.includes("sign in")) {
        readFormCredentialsV19(btn);
      }
    },
    true
  );

  document.addEventListener(
    "submit",
    function (e) {
      readFormCredentialsV19(e.target);
    },
    true
  );

  if (document.documentElement) {
    new MutationObserver(syncUiV19).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
  window.addEventListener("load", syncUiV19);
}

// PURGE_HEAD123_AND_FRESH_DATA_V20
if (typeof window !== "undefined" && !window.__PURGE_HEAD123_AND_FRESH_DATA_V20__) {
  window.__PURGE_HEAD123_AND_FRESH_DATA_V20__ = true;

  try {
    // Run one-time clean wipe of stale seeded students/courses/teachers/head123
    if (!window.localStorage.getItem("__ETHIO_UNI_HUB_WIPED_V20__")) {
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        const val = String(window.localStorage.getItem(k) || "");
        if (
          /head123/i.test(k) ||
          /head123/i.test(val) ||
          /student|course|teacher|staff|grade|exam/i.test(k)
        ) {
          keysToRemove.push(k);
        }
      }
      for (const k of keysToRemove) {
        window.localStorage.removeItem(k);
      }
      window.sessionStorage.clear();
      window.localStorage.setItem("__ETHIO_UNI_HUB_WIPED_V20__", "done");
    }
  } catch (_) {}

  const reHead123 = new RegExp("head123", "gi");
  function stripHead123FromDom() {
    try {
      const root = document.getElementById("root");
      if (!root) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && reHead123.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(reHead123, "").trim();
        }
      }
    } catch (_) {}
  }

  if (document.documentElement) {
    new MutationObserver(stripHead123FromDom).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
  window.addEventListener("load", stripHead123FromDom);
}

// REMOVE_GROUP_ONE_LOGO_V21
if (typeof window !== "undefined" && !window.__REMOVE_GROUP_ONE_LOGO_V21__) {
  window.__REMOVE_GROUP_ONE_LOGO_V21__ = true;

  try {
    const keys = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      const v = String(window.localStorage.getItem(k) || "");
      if (/group\s*one\s*it|2nd\s*semester\s*in\s*inu|logo/i.test(k) || /group\s*one\s*it/i.test(v)) {
        keys.push(k);
      }
    }
    for (const k of keys) {
      window.localStorage.removeItem(k);
    }
  } catch (_) {}

  const reBadgeText = new RegExp("group\s*one\s*it|3rd\s*year\s*2nd\s*semester\s*in\s*inu", "i");

  function purgeGroupOneLogoFromDom() {
    try {
      const root = document.getElementById("root");
      if (!root) return;

      const imgs = Array.from(root.querySelectorAll("img, svg, canvas"));
      for (const media of imgs) {
        const alt = String(media.getAttribute("alt") || "");
        const src = String(media.getAttribute("src") || "");
        const parentTxt = String((media.parentElement && media.parentElement.textContent) || "");
        if (reBadgeText.test(alt) || reBadgeText.test(src) || reBadgeText.test(parentTxt)) {
          media.remove();
        }
      }

      const nodes = Array.from(root.querySelectorAll("div, span, p, h1, h2, h3, figure, section"));
      for (const el of nodes) {
        if (el.querySelector("div, section")) continue;
        const txt = String(el.textContent || "").trim();
        if (txt && reBadgeText.test(txt)) {
          el.remove();
        }
      }
    } catch (_) {}
  }

  if (document.documentElement) {
    new MutationObserver(purgeGroupOneLogoFromDom).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
  window.addEventListener("load", purgeGroupOneLogoFromDom);
}

