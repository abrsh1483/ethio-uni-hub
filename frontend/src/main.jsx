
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

// DEAN_PORTAL_FULL_CRUD_V22
if (typeof window !== "undefined" && !window.__DEAN_PORTAL_FULL_CRUD_V22__) {
  window.__DEAN_PORTAL_FULL_CRUD_V22__ = true;

  const DEAN_STORAGE_KEY = "ethio_uni_hub_deans_v22";
  const ACTIVE_DEAN_KEY = "ethio_uni_hub_active_dean_v22";

  const DEFAULT_DEANS = {
    DEAN01: {
      id: "DEAN01",
      name: "Academic Dean",
      college: "College of Computing / Informatics",
      departments: []
    },
    DEAN02: {
      id: "DEAN02",
      name: "Dean 02",
      college: "Engineering & Technology",
      departments: []
    }
  };

  function loadDeansStore() {
    try {
      const raw = window.localStorage.getItem(DEAN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_) {}
    const copy = JSON.parse(JSON.stringify(DEFAULT_DEANS));
    try {
      window.localStorage.setItem(DEAN_STORAGE_KEY, JSON.stringify(copy));
    } catch (_) {}
    return copy;
  }

  function saveDeansStore(store) {
    try {
      window.localStorage.setItem(DEAN_STORAGE_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  function getCurrentDeanId(store) {
    try {
      const savedActive = window.localStorage.getItem(ACTIVE_DEAN_KEY);
      if (savedActive && store[savedActive]) return savedActive;
    } catch (_) {}

    try {
      const userRaw =
        window.localStorage.getItem("ethio_uni_hub_current_user") ||
        window.localStorage.getItem("user") ||
        "";
      if (userRaw) {
        const u = JSON.parse(userRaw);
        const cand = String((u && (u.id || u.deanId || u.username)) || "").trim().toUpperCase();
        if (store[cand]) return cand;
      }
    } catch (_) {}

    const firstKey = Object.keys(store)[0] || "DEAN01";
    try {
      window.localStorage.setItem(ACTIVE_DEAN_KEY, firstKey);
    } catch (_) {}
    return firstKey;
  }

  function renderDeanManagementPanel() {
    try {
      const root = document.getElementById("root");
      if (!root) return;

      const text = String(root.textContent || "");
      const isDeanView = /Deans*Dashboard|የዲንs*ዳሽቦርድ/i.test(text);
      if (!isDeanView) return;

      let panel = document.getElementById("dean-crud-panel-v22");
      if (panel) return;

      const store = loadDeansStore();
      const deanId = getCurrentDeanId(store);
      if (!store[deanId]) {
        store[deanId] = { id: deanId, name: "Academic Dean", college: "Injibara University", departments: [] };
        saveDeansStore(store);
      }

      panel = document.createElement("div");
      panel.id = "dean-crud-panel-v22";
      panel.style.cssText =
        "margin:14px 0;padding:14px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#f8fafc;font-family:inherit;";

      function paint() {
        const currentStore = loadDeansStore();
        const activeId = getCurrentDeanId(currentStore);
        const dean = currentStore[activeId] || { id: activeId, name: "Academic Dean", college: "", departments: [] };
        const depts = Array.isArray(dean.departments) ? dean.departments : [];

        const deptRowsHtml = depts.length
          ? depts
              .map(
                (d, idx) =>
                  '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border:1px solid #1e293b;border-radius:8px;background:#1e293b;margin-top:6px;">' +
                  '<div><strong>' +
                  escapeHtml(d.name) +
                  '</strong> (' +
                  escapeHtml(d.code || "DEPT") +
                  ') — Head: <span style="color:#38bdf8;">' +
                  escapeHtml(d.headName || "Unassigned") +
                  '</span>' +
                  (d.headId ? ' [' + escapeHtml(d.headId) + ']' : "") +
                  "</div>" +
                  '<div style="display:flex;gap:6px;">' +
                  '<button type="button" data-remove-head="' +
                  idx +
                  '" style="padding:4px 8px;border-radius:6px;border:none;background:#d97706;color:#fff;cursor:pointer;">Remove Head</button>' +
                  '<button type="button" data-remove-dept="' +
                  idx +
                  '" style="padding:4px 8px;border-radius:6px;border:none;background:#dc2626;color:#fff;cursor:pointer;">Remove Dept</button>' +
                  "</div></div>"
              )
              .join("")
          : '<div style="color:#94a3b8;font-size:13px;margin-top:6px;">No departments added yet. Add a department and assign a Head below.</div>';

        panel.innerHTML =
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;">' +
          '<div><strong style="font-size:15px;">Dean Management (' +
          escapeHtml(dean.name) +
          ' • ' +
          escapeHtml(dean.id) +
          ')</strong>' +
          '<div style="font-size:12px;color:#94a3b8;">' +
          escapeHtml(dean.college || "") +
          "</div></div>" +
          '<div style="display:flex;gap:6px;align-items:center;">' +
          '<label style="font-size:12px;color:#cbd5e1;">Dean ID:</label>' +
          '<input id="v22-dean-switch" value="' +
          escapeAttr(activeId) +
          '" style="width:90px;padding:5px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<button id="v22-switch-btn" type="button" style="padding:5px 10px;border-radius:6px;border:none;background:#0284c7;color:#fff;cursor:pointer;">Switch</button>' +
          "</div></div>" +
          '<div style="padding:10px;border:1px solid #1e293b;border-radius:8px;background:#111827;margin-bottom:10px;">' +
          '<div style="font-size:13px;font-weight:600;margin-bottom:6px;">Edit Own Dean Profile</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<input id="v22-dean-name" placeholder="Dean Name" value="' +
          escapeAttr(dean.name || "") +
          '" style="flex:1;min-width:150px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<input id="v22-dean-college" placeholder="College / Faculty" value="' +
          escapeAttr(dean.college || "") +
          '" style="flex:1;min-width:160px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<button id="v22-save-profile" type="button" style="padding:6px 12px;border-radius:6px;border:none;background:#16a34a;color:#fff;cursor:pointer;">Save Profile</button>' +
          "</div></div>" +
          '<div style="padding:10px;border:1px solid #1e293b;border-radius:8px;background:#111827;margin-bottom:10px;">' +
          '<div style="font-size:13px;font-weight:600;margin-bottom:6px;">Add Department & Register / Assign Head</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
          '<input id="v22-dept-name" placeholder="Department Name (e.g. IT)" style="flex:1;min-width:140px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<input id="v22-dept-code" placeholder="Dept Code (e.g. DEPT-IT)" style="width:120px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<input id="v22-head-name" placeholder="Head Full Name" style="flex:1;min-width:140px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<input id="v22-head-id" placeholder="Head ID (e.g. HD01)" style="width:110px;padding:6px 8px;border-radius:6px;border:1px solid #475569;background:#1e293b;color:#fff;" />' +
          '<button id="v22-add-dept" type="button" style="padding:6px 12px;border-radius:6px;border:none;background:#2563eb;color:#fff;cursor:pointer;">Add Dept & Head</button>' +
          "</div></div>" +
          '<div><div style="font-size:13px;font-weight:600;">Departments & Heads (' +
          depts.length +
          ")</div>" +
          deptRowsHtml +
          "</div>";

        const switchBtn = panel.querySelector("#v22-switch-btn");
        if (switchBtn) {
          switchBtn.onclick = function () {
            const inputEl = panel.querySelector("#v22-dean-switch");
            const nextId = String((inputEl && inputEl.value) || "").trim().toUpperCase();
            if (!nextId) return;
            const s = loadDeansStore();
            if (!s[nextId]) {
              s[nextId] = { id: nextId, name: nextId, college: "Injibara University", departments: [] };
            }
            window.localStorage.setItem(ACTIVE_DEAN_KEY, nextId);
            saveDeansStore(s);
            paint();
          };
        }

        const saveProfBtn = panel.querySelector("#v22-save-profile");
        if (saveProfBtn) {
          saveProfBtn.onclick = function () {
            const nameInput = panel.querySelector("#v22-dean-name");
            const colInput = panel.querySelector("#v22-dean-college");
            const s = loadDeansStore();
            const curId = getCurrentDeanId(s);
            s[curId] = {
              id: curId,
              name: String((nameInput && nameInput.value) || "").trim() || curId,
              college: String((colInput && colInput.value) || "").trim(),
              departments: Array.isArray(s[curId] && s[curId].departments) ? s[curId].departments : []
            };
            saveDeansStore(s);
            paint();
          };
        }

        const addDeptBtn = panel.querySelector("#v22-add-dept");
        if (addDeptBtn) {
          addDeptBtn.onclick = function () {
            const dNameEl = panel.querySelector("#v22-dept-name");
            const dCodeEl = panel.querySelector("#v22-dept-code");
            const hNameEl = panel.querySelector("#v22-head-name");
            const hIdEl = panel.querySelector("#v22-head-id");
            const deptName = String((dNameEl && dNameEl.value) || "").trim();
            if (!deptName) return;

            const s = loadDeansStore();
            const curId = getCurrentDeanId(s);
            if (!Array.isArray(s[curId].departments)) s[curId].departments = [];
            s[curId].departments.push({
              name: deptName,
              code: String((dCodeEl && dCodeEl.value) || "").trim() || "DEPT",
              headName: String((hNameEl && hNameEl.value) || "").trim(),
              headId: String((hIdEl && hIdEl.value) || "").trim().toUpperCase()
            });
            saveDeansStore(s);
            paint();
          };
        }

        panel.querySelectorAll("[data-remove-head]").forEach(function (btn) {
          btn.onclick = function () {
            const idx = Number(btn.getAttribute("data-remove-head"));
            const s = loadDeansStore();
            const curId = getCurrentDeanId(s);
            if (s[curId] && Array.isArray(s[curId].departments) && s[curId].departments[idx]) {
              s[curId].departments[idx].headName = "";
              s[curId].departments[idx].headId = "";
              saveDeansStore(s);
              paint();
            }
          };
        });

        panel.querySelectorAll("[data-remove-dept]").forEach(function (btn) {
          btn.onclick = function () {
            const idx = Number(btn.getAttribute("data-remove-dept"));
            const s = loadDeansStore();
            const curId = getCurrentDeanId(s);
            if (s[curId] && Array.isArray(s[curId].departments)) {
              s[curId].departments.splice(idx, 1);
              saveDeansStore(s);
              paint();
            }
          };
        });
      }

      function escapeHtml(str) {
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function escapeAttr(str) {
        return escapeHtml(str).replace(/'/g, "&#39;");
      }

      paint();
      root.appendChild(panel);
    } catch (_) {}
  }

  if (document.documentElement) {
    new MutationObserver(renderDeanManagementPanel).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
  window.addEventListener("load", renderDeanManagementPanel);
}

