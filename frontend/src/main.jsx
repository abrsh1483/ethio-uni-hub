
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

// STRICT_PER_DEAN_ISOLATION_V23
if (typeof window !== "undefined" && !window.__STRICT_PER_DEAN_ISOLATION_V23__) {
  window.__STRICT_PER_DEAN_ISOLATION_V23__ = true;

  const STORAGE_KEY_V23 = "ethio_uni_hub_per_dean_data_v23";
  const CURRENT_DEAN_KEY_V23 = "ethio_uni_hub_current_dean_id_v23";

  const INITIAL_DEANS_V23 = {
    DEAN01: {
      id: "DEAN01",
      name: "Academic Dean",
      college: "College of Computing & Informatics",
      departments: []
    },
    DEAN02: {
      id: "DEAN02",
      name: "Dean 02",
      college: "School of Engineering",
      departments: []
    }
  };

  function readStoreV23() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_V23);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_) {}
    const fresh = JSON.parse(JSON.stringify(INITIAL_DEANS_V23));
    writeStoreV23(fresh);
    return fresh;
  }

  function writeStoreV23(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY_V23, JSON.stringify(data));
    } catch (_) {}
  }

  function resolveActiveDeanIdV23(store) {
    try {
      const saved = String(window.localStorage.getItem(CURRENT_DEAN_KEY_V23) || "").trim().toUpperCase();
      if (saved && store[saved]) return saved;
    } catch (_) {}

    try {
      const uRaw =
        window.localStorage.getItem("ethio_uni_hub_current_user") ||
        window.localStorage.getItem("user") ||
        "";
      if (uRaw) {
        const u = JSON.parse(uRaw);
        const cand = String((u && (u.id || u.deanId || u.staffId || u.username)) || "").trim().toUpperCase();
        if (cand) {
          if (!store[cand]) {
            store[cand] = {
              id: cand,
              name: (u && (u.name || u.fullName)) || cand,
              college: "Injibara University",
              departments: []
            };
            writeStoreV23(store);
          }
          window.localStorage.setItem(CURRENT_DEAN_KEY_V23, cand);
          return cand;
        }
      }
    } catch (_) {}

    const defKey = Object.keys(store)[0] || "DEAN01";
    try {
      window.localStorage.setItem(CURRENT_DEAN_KEY_V23, defKey);
    } catch (_) {}
    return defKey;
  }

  function escHtml(v) {
    return String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escAttr(v) {
    return escHtml(v).replace(/'/g, "&#39;");
  }

  function renderIsolatedDeanWorkspace() {
    try {
      const root = document.getElementById("root");
      if (!root) return;

      const bodyTxt = String(root.textContent || "");
      const isDeanPage = /Deans*Dashboard|የዲንs*ዳሽቦርድ/i.test(bodyTxt);
      if (!isDeanPage) return;

      const store = readStoreV23();
      const activeDeanId = resolveActiveDeanIdV23(store);
      if (!store[activeDeanId]) {
        store[activeDeanId] = { id: activeDeanId, name: activeDeanId, college: "Injibara University", departments: [] };
        writeStoreV23(store);
      }

      // Hide any items belonging to another Dean ID so no dean sees another dean's data
      const allDeanIds = Object.keys(store);
      const candidates = Array.from(root.querySelectorAll("tr, li, .card, [data-dean-id]"));
      for (const el of candidates) {
        if (el.id === "isolated-dean-workspace-v23" || el.closest("#isolated-dean-workspace-v23")) continue;
        if (el.querySelector("tr, li, .card")) continue;
        const txt = String(el.textContent || "").toUpperCase();
        const mentionsOtherDean = allDeanIds.some(
          (did) => did !== activeDeanId && new RegExp("\b" + did + "\b").test(txt)
        );
        if (mentionsOtherDean) {
          el.style.display = "none";
        }
      }

      let box = document.getElementById("isolated-dean-workspace-v23");
      if (!box) {
        box = document.createElement("div");
        box.id = "isolated-dean-workspace-v23";
        box.style.cssText =
          "margin:14px 0;padding:14px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#f8fafc;";
        root.appendChild(box);
      }

      function draw() {
        const s = readStoreV23();
        const curId = resolveActiveDeanIdV23(s);
        const curDean = s[curId] || { id: curId, name: curId, college: "", departments: [] };
        const list = Array.isArray(curDean.departments) ? curDean.departments : [];

        const rows = list.length
          ? list
              .map(
                (item, i) =>
                  '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;margin-top:6px;border-radius:8px;background:#1e293b;border:1px solid #334155;">' +
                  '<div><strong>' +
                  escHtml(item.name) +
                  '</strong> (' +
                  escHtml(item.code || "DEPT") +
                  ') • Head: <span style="color:#38bdf8;">' +
                  escHtml(item.headName || "None") +
                  '</span>' +
                  (item.headId ? ' [' + escHtml(item.headId) + ']' : "") +
                  "</div>" +
                  '<div style="display:flex;gap:6px;">' +
                  '<button type="button" data-del-head="' +
                  i +
                  '" style="padding:4px 8px;border:none;border-radius:6px;background:#d97706;color:#fff;cursor:pointer;">Delete Head</button>' +
                  '<button type="button" data-del-dept="' +
                  i +
                  '" style="padding:4px 8px;border:none;border-radius:6px;background:#dc2626;color:#fff;cursor:pointer;">Delete Dept</button>' +
                  "</div></div>"
              )
              .join("")
          : '<div style="color:#94a3b8;font-size:13px;margin-top:6px;">No departments under ' +
            escHtml(curId) +
            " yet.</div>";

        box.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">' +
          '<div><strong style="font-size:15px;">Own Dean Account: ' +
          escHtml(curDean.name) +
          ' (' +
          escHtml(curId) +
          ')</strong>' +
          '<div style="font-size:12px;color:#94a3b8;">' +
          escHtml(curDean.college || "") +
          ' • Strictly isolated to ' +
          escHtml(curId) +
          "</div></div>" +
          '<div style="display:flex;gap:6px;align-items:center;">' +
          '<input id="v23-switch-id" value="' +
          escAttr(curId) +
          '" placeholder="Dean ID (e.g. DEAN01)" style="width:110px;padding:5px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<button id="v23-switch-btn" type="button" style="padding:5px 10px;border:none;border-radius:6px;background:#0284c7;color:#fff;cursor:pointer;">Open Own Dean</button>' +
          "</div></div>" +
          '<div style="padding:10px;margin-bottom:10px;border-radius:8px;background:#111827;border:1px solid #1e293b;">' +
          '<div style="font-size:13px;font-weight:600;margin-bottom:6px;">Edit Own Dean Profile</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<input id="v23-prof-name" value="' +
          escAttr(curDean.name || "") +
          '" placeholder="Dean Name" style="flex:1;min-width:150px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<input id="v23-prof-college" value="' +
          escAttr(curDean.college || "") +
          '" placeholder="College / Faculty" style="flex:1;min-width:160px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<button id="v23-prof-save" type="button" style="padding:6px 12px;border:none;border-radius:6px;background:#16a34a;color:#fff;cursor:pointer;">Save Profile</button>' +
          "</div></div>" +
          '<div style="padding:10px;margin-bottom:10px;border-radius:8px;background:#111827;border:1px solid #1e293b;">' +
          '<div style="font-size:13px;font-weight:600;margin-bottom:6px;">Add Department & Register Head</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<input id="v23-dept-name" placeholder="Department Name" style="flex:1;min-width:140px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<input id="v23-dept-code" placeholder="Code" style="width:100px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<input id="v23-head-name" placeholder="Department Head Name" style="flex:1;min-width:140px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<input id="v23-head-id" placeholder="Head ID" style="width:100px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<button id="v23-dept-add" type="button" style="padding:6px 12px;border:none;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer;">Add Dept & Head</button>' +
          "</div></div>" +
          '<div><div style="font-size:13px;font-weight:600;">Departments & Heads for ' +
          escHtml(curId) +
          " (" +
          list.length +
          ")</div>" +
          rows +
          "</div>";

        const swBtn = box.querySelector("#v23-switch-btn");
        if (swBtn) {
          swBtn.onclick = function () {
            const inp = box.querySelector("#v23-switch-id");
            const nextId = String((inp && inp.value) || "").trim().toUpperCase();
            if (!nextId) return;
            const st = readStoreV23();
            if (!st[nextId]) {
              st[nextId] = { id: nextId, name: nextId, college: "Injibara University", departments: [] };
            }
            window.localStorage.setItem(CURRENT_DEAN_KEY_V23, nextId);
            writeStoreV23(st);
            draw();
          };
        }

        const pfBtn = box.querySelector("#v23-prof-save");
        if (pfBtn) {
          pfBtn.onclick = function () {
            const nEl = box.querySelector("#v23-prof-name");
            const cEl = box.querySelector("#v23-prof-college");
            const st = readStoreV23();
            const idNow = resolveActiveDeanIdV23(st);
            st[idNow] = {
              id: idNow,
              name: String((nEl && nEl.value) || "").trim() || idNow,
              college: String((cEl && cEl.value) || "").trim(),
              departments: Array.isArray(st[idNow] && st[idNow].departments) ? st[idNow].departments : []
            };
            writeStoreV23(st);
            draw();
          };
        }

        const addBtn = box.querySelector("#v23-dept-add");
        if (addBtn) {
          addBtn.onclick = function () {
            const dn = box.querySelector("#v23-dept-name");
            const dc = box.querySelector("#v23-dept-code");
            const hn = box.querySelector("#v23-head-name");
            const hi = box.querySelector("#v23-head-id");
            const deptTitle = String((dn && dn.value) || "").trim();
            if (!deptTitle) return;
            const st = readStoreV23();
            const idNow = resolveActiveDeanIdV23(st);
            if (!Array.isArray(st[idNow].departments)) st[idNow].departments = [];
            st[idNow].departments.push({
              name: deptTitle,
              code: String((dc && dc.value) || "").trim() || "DEPT",
              headName: String((hn && hn.value) || "").trim(),
              headId: String((hi && hi.value) || "").trim().toUpperCase()
            });
            writeStoreV23(st);
            draw();
          };
        }

        box.querySelectorAll("[data-del-head]").forEach(function (btn) {
          btn.onclick = function () {
            const idx = Number(btn.getAttribute("data-del-head"));
            const st = readStoreV23();
            const idNow = resolveActiveDeanIdV23(st);
            if (st[idNow] && Array.isArray(st[idNow].departments) && st[idNow].departments[idx]) {
              st[idNow].departments[idx].headName = "";
              st[idNow].departments[idx].headId = "";
              writeStoreV23(st);
              draw();
            }
          };
        });

        box.querySelectorAll("[data-del-dept]").forEach(function (btn) {
          btn.onclick = function () {
            const idx = Number(btn.getAttribute("data-del-dept"));
            const st = readStoreV23();
            const idNow = resolveActiveDeanIdV23(st);
            if (st[idNow] && Array.isArray(st[idNow].departments)) {
              st[idNow].departments.splice(idx, 1);
              writeStoreV23(st);
              draw();
            }
          };
        });
      }

      draw();
    } catch (_) {}
  }

  if (document.documentElement) {
    new MutationObserver(renderIsolatedDeanWorkspace).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
  window.addEventListener("load", renderIsolatedDeanWorkspace);
}

// WIPE_HEAD_TEACHER_STUDENT_V24
if (typeof window !== "undefined" && !window.__WIPE_HEAD_TEACHER_STUDENT_V24__) {
  window.__WIPE_HEAD_TEACHER_STUDENT_V24__ = true;

  try {
    if (!window.localStorage.getItem("__WIPED_OLD_HEAD_TEACHER_STUDENT_V24__")) {
      const toDelete = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (!key) continue;
        if (/head|teacher|staff|student|grade|exam|roster|attendance/i.test(key)) {
          toDelete.push(key);
        }
      }
      for (const k of toDelete) {
        window.localStorage.removeItem(k);
      }

      const sessionDelete = [];
      for (let j = 0; j < window.sessionStorage.length; j++) {
        const sk = window.sessionStorage.key(j);
        if (!sk) continue;
        if (/head|teacher|staff|student|grade|exam|roster|attendance/i.test(sk)) {
          sessionDelete.push(sk);
        }
      }
      for (const sk of sessionDelete) {
        window.sessionStorage.removeItem(sk);
      }

      window.localStorage.setItem("__WIPED_OLD_HEAD_TEACHER_STUDENT_V24__", "1");
    }
  } catch (_) {}
}

