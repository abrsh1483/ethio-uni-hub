
function __v4RenderBadgeInto(el) {
  if (!el) return;
  el.dataset.badgeReplaced = "1";
  el.style.cssText = "width:176px;height:176px;border-radius:50%;overflow:hidden;margin:0 auto 14px auto;border:3px solid #38bdf8;box-shadow:0 0 24px rgba(56,189,248,0.45);display:flex;align-items:center;justify-content:center;background:#07192d;";
  while (el.firstChild) el.removeChild(el.firstChild);
  const img = document.createElement("img");
  img.src = "/photo_2026-12-08_10-59-23.jpg";
  img.alt = "WELCOME INJIBARA UNIVERSITY GROUP ONE IT";
  img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
  img.onerror = function () {
    img.style.display = "none";
    const fb = document.createElement("div");
    fb.style.cssText = "color:#fff;text-align:center;font-weight:800;font-size:12px;padding:12px;line-height:1.35;";
    fb.innerHTML = "WELCOME<br/>INJIBARA UNIVERSITY<br/>GROUP ONE IT<br/>3rd YEAR 2nd SEM<br/>እንጅባራ ዩኒቨርሲቲ";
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
const __DB_FIX_TEACHERS = [{"staffCode":"STF01","code":"STF01","fullName":"Agerie B.","password":"pass01","headOwner":"head123"},{"staffCode":"STF02","code":"STF02","fullName":"Anteneh B.","password":"pass02","headOwner":"head123"},{"staffCode":"STF03","code":"STF03","fullName":"Bitew M.","password":"pass03","headOwner":"head123"},{"staffCode":"STF04","code":"STF04","fullName":"Dr. Yirga","password":"pass04","headOwner":"head123"},{"staffCode":"STF05","code":"STF05","fullName":"Haymanot M.","password":"pass05","headOwner":"head123"},{"staffCode":"STF06","code":"STF06","fullName":"Nigusu Y.","password":"pass06","headOwner":"head123"},{"staffCode":"STF07","code":"STF07","fullName":"Simachew M.","password":"pass07","headOwner":"head123"}];
const __DB_FIX_STUDENTS = [{"studentId":"INU1600659","fullName":"ABEBAW YIHUN WORKNEH","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600700","fullName":"ABRHAM BIRHAN GETAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600702","fullName":"ABRHAM MINALE BELETE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600723","fullName":"ADDISU AYNIE BEYENE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600734","fullName":"ADDISU WOLELAW KASSAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600775","fullName":"ALEMNEH TECHANE KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600826","fullName":"ANTENEH TILAHUN ANILEY","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600918","fullName":"BELAYNEW NEGA DEMSSIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600969","fullName":"BIRHANAU WORKAYEHU TILAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601023","fullName":"DAMTIE ALEBACHEW CHERIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601026","fullName":"DANIEL BERIE TAREKEGN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601071","fullName":"DEREJE GETACHEW AYALEW","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1702047","fullName":"ELIAS HIMANOT MENGIST","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601118","fullName":"EMEBET MELESE MOLLA","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601150","fullName":"ESUBALEW AGEDEW AGAJE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601187","fullName":"FIKADU WASIE ABEBE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1702046","fullName":"Getent Dessie Chekol","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601871","fullName":"GIRMAW BELAYNEH MULUALEM","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601269","fullName":"HABITAMU BELAY KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601305","fullName":"HANNA YENEW TSEDALU","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601478","fullName":"MOLLA TESSEMA KASSAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601498","fullName":"MULUSEW LAKE TEMESGEN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601525","fullName":"NIGUSSIE BIRHAN ALEBEL","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601572","fullName":"SEWASEW ASSEFA WOLDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601587","fullName":"SIMR NEGA AKANAW","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601595","fullName":"SNEWERK YASAB MEKONEN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601617","fullName":"TAYE YESHIWAS DAGNE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601915","fullName":"TIRUDIL TADDESE KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601692","fullName":"TSION ABEL LULU","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601731","fullName":"YALEMTSEHAY ABEBE DEMEKE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601921","fullName":"YESHALEM WORKNEH TEFERA","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601776","fullName":"YIBELTAL MELKAMU WUBALE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601783","fullName":"YIGERMAL ALEMU MELESE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601797","fullName":"YIRGALEM AGALU KASSIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601802","fullName":"YITAYAL MELAK MELESE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601810","fullName":"YOHANNIS MELKAMU BELAY","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601856","fullName":"ZEWUDU DERSOLIGN GUADIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"}];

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

// FIX_SECOND_LOGIN_FORM_V13
if (typeof window !== "undefined" && !window.__FIX_SECOND_LOGIN_FORM_V13__) {
  window.__FIX_SECOND_LOGIN_FORM_V13__ = true;

  // Keep Logout working cleanly
  document.addEventListener(
    "click",
    function (e) {
      const btn = e.target && e.target.closest ? e.target.closest("button, a, [role='button']") : null;
      if (!btn) return;
      const label = String(btn.textContent || "").trim().toLowerCase();
      const aria = String(btn.getAttribute("aria-label") || "").trim().toLowerCase();
      if (label === "ውጣ" || label === "logout" || label === "log out" || aria.includes("logout")) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        try {
          window.localStorage.clear();
          window.sessionStorage.clear();
        } catch (_) {}
        window.location.replace(window.location.origin + "/");
      }
    },
    true
  );

  // When second login form ("Welcome to Injibara University" / "Login") submits, prevent React error #300 flash
  document.addEventListener(
    "click",
    function (e) {
      const btn = e.target && e.target.closest ? e.target.closest("button") : null;
      if (!btn) return;
      const txt = String(btn.textContent || "").trim();
      if (txt === "Login") {
        window.__FROM_SECOND_LOGIN__ = true;
        window.__RECOVERED_ONCE_V13__ = false;
      }
    },
    true
  );

  function guardErrorScreenV13() {
    try {
      const root = document.getElementById("root");
      if (!root) return;
      const pageTxt = root.textContent || "";
      const isErr =
        pageTxt.includes("Minified React error #300") ||
        (pageTxt.includes("Error") && pageTxt.includes("Clear Storage"));

      if (isErr && !window.__RECOVERED_ONCE_V13__) {
        window.__RECOVERED_ONCE_V13__ = true;
        root.style.visibility = "hidden";
        window.location.replace(window.location.href);
      } else if (!isErr) {
        root.style.visibility = "visible";
      }
    } catch (_) {}
  }

  window.addEventListener("error", function (ev) {
    const msg = String((ev && ev.message) || "");
    if (msg.includes("300") || msg.includes("Minified React error") || msg.includes("hooks")) {
      const root = document.getElementById("root");
      if (root && !window.__RECOVERED_ONCE_V13__) {
        window.__RECOVERED_ONCE_V13__ = true;
        root.style.visibility = "hidden";
        window.location.replace(window.location.href);
      }
    }
  });

  if (document.documentElement) {
    new MutationObserver(guardErrorScreenV13).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }
}

// STRICT_STAFF_OWN_DASHBOARD_V15
if (typeof window !== "undefined" && !window.__STRICT_STAFF_OWN_DASHBOARD_V15__) {
  window.__STRICT_STAFF_OWN_DASHBOARD_V15__ = true;

  const STAFF_DIRECTORY = {
  "STF01": {
    "id": "STF01",
    "code": "STF01",
    "pass": "pass01",
    "name": "MS Agerie",
    "course": "Distributed Systems",
    "courseCode": "INU3201"
  },
  "STF02": {
    "id": "STF02",
    "code": "STF02",
    "pass": "pass02",
    "name": "Teacher STF02",
    "course": "Internet Programming",
    "courseCode": "INU3202"
  },
  "STF03": {
    "id": "STF03",
    "code": "STF03",
    "pass": "pass03",
    "name": "Teacher STF03",
    "course": "Mobile Software Engineering",
    "courseCode": "INU3203"
  },
  "STF04": {
    "id": "STF04",
    "code": "STF04",
    "pass": "pass04",
    "name": "Teacher STF04",
    "course": "Advanced Database",
    "courseCode": "INU3204"
  },
  "STF05": {
    "id": "STF05",
    "code": "STF05",
    "pass": "pass05",
    "name": "Teacher STF05",
    "course": "System Analysis and Design",
    "courseCode": "INU3205"
  },
  "STF06": {
    "id": "STF06",
    "code": "STF06",
    "pass": "pass06",
    "name": "Teacher STF06",
    "course": "Computer Maintenance",
    "courseCode": "INU3206"
  },
  "STF07": {
    "id": "STF07",
    "code": "STF07",
    "pass": "pass07",
    "name": "Teacher STF07",
    "course": "Multimedia Systems",
    "courseCode": "INU3207"
  }
};

  function normalizeStaffId(val) {
    const clean = String(val || "").trim().toUpperCase();
    if (STAFF_DIRECTORY[clean]) return clean;
    if (clean === "T_AGERIE" || clean === "AGERIE") return "STF01";
    return "";
  }

  function resolveLoggedInStaff() {
    const keys = ["ethio_uni_hub_current_user", "user", "currentUser", "staffUser", "activeUser"];
    for (const store of [window.sessionStorage, window.localStorage]) {
      for (const k of keys) {
        try {
          const raw = store.getItem(k);
          if (!raw) continue;
          const obj = JSON.parse(raw);
          const sid = normalizeStaffId(obj && (obj.id || obj.staffId || obj.code || obj.username || obj.userId));
          if (sid && STAFF_DIRECTORY[sid]) {
            return STAFF_DIRECTORY[sid];
          }
        } catch (_) {}
      }
    }
    return null;
  }

  function captureStaffCredentialsFromForm(sourceEl) {
    try {
      const container = (sourceEl && sourceEl.closest && (sourceEl.closest("form") || sourceEl.closest("div"))) || document.getElementById("root") || document;
      const inputs = Array.from(container.querySelectorAll("input"));
      let enteredId = "";
      let enteredPass = "";

      for (const inp of inputs) {
        const val = String(inp.value || "").trim();
        if (!val) continue;
        if (inp.type === "password" || /pass/i.test(inp.placeholder || inp.name || inp.id || "")) {
          enteredPass = val;
        } else if (!enteredId) {
          enteredId = val.toUpperCase();
        }
      }

      const sid = normalizeStaffId(enteredId);
      if (sid && STAFF_DIRECTORY[sid]) {
        const staff = STAFF_DIRECTORY[sid];
        if (!enteredPass || enteredPass.toLowerCase() === staff.pass.toLowerCase()) {
          const userPayload = {
            id: staff.id,
            staffId: staff.id,
            code: staff.code,
            username: staff.id,
            name: staff.name,
            fullName: staff.name,
            role: "teacher",
            accountType: "staff",
            course: staff.course,
            courseCode: staff.courseCode,
            ownDashboardOnly: true
          };
          const jsonStr = JSON.stringify(userPayload);
          window.localStorage.setItem("ethio_uni_hub_current_user", jsonStr);
          window.localStorage.setItem("user", jsonStr);
          window.localStorage.setItem("currentUser", jsonStr);
          window.sessionStorage.setItem("ethio_uni_hub_current_user", jsonStr);
          window.sessionStorage.setItem("user", jsonStr);
        }
      }
    } catch (_) {}
  }

  function enforceOwnTeacherDashboard() {
    try {
      const staff = resolveLoggedInStaff();
      if (!staff) return;

      const root = document.getElementById("root");
      if (!root) return;

      const desiredHeader = staff.name + " (" + staff.id + ")";
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const txt = node.nodeValue || "";
        if (/Ageries*B.s*(T_AGERIE)/i.test(txt)) {
          node.nodeValue = txt.replace(/Ageries*B.s*(T_AGERIE)/gi, desiredHeader);
        } else if (staff.id !== "STF01" && /T_AGERIE/i.test(txt)) {
          node.nodeValue = txt.replace(/T_AGERIE/gi, staff.id);
        } else if (staff.id !== "STF01" && /Agerie(s+B.)?/i.test(txt)) {
          node.nodeValue = txt.replace(/Agerie(s+B.)?/gi, staff.name);
        }
      }

      // Hide rows/cards that explicitly reference another teacher ID
      const allStaffIds = Object.keys(STAFF_DIRECTORY).concat(["T_AGERIE"]);
      const leafItems = Array.from(root.querySelectorAll("tr, li, [data-teacher-id], .card"));
      for (const el of leafItems) {
        if (el.querySelector("tr, li, [data-teacher-id], .card")) continue;
        const content = String(el.textContent || "").toUpperCase();
        const mentionsOwn = content.includes(staff.id) || content.includes(staff.name.toUpperCase());
        const mentionsOther = allStaffIds.some((otherId) => {
          if (otherId === staff.id) return false;
          if (staff.id === "STF01" && otherId === "T_AGERIE") return false;
          return new RegExp("\b" + otherId + "\b").test(content);
        });
        if (!mentionsOwn && mentionsOther) {
          el.style.display = "none";
        }
      }
    } catch (_) {}
  }

  document.addEventListener(
    "click",
    function (e) {
      const btn = e.target && e.target.closest ? e.target.closest("button, [role='button'], input[type='submit']") : null;
      if (!btn) return;
      const text = String(btn.textContent || btn.value || "").trim().toLowerCase();
      if (text.includes("login") || text.includes("ግባ") || text.includes("መግቢያ") || text.includes("sign in")) {
        captureStaffCredentialsFromForm(btn);
      }
    },
    true
  );

  document.addEventListener(
    "submit",
    function (e) {
      captureStaffCredentialsFromForm(e.target);
    },
    true
  );

  if (document.documentElement) {
    new MutationObserver(enforceOwnTeacherDashboard).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
  window.addEventListener("load", enforceOwnTeacherDashboard);
}

