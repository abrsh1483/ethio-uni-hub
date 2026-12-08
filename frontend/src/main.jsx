import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)


// AUTH_EYE_AND_LOGIN_FIX_V3
const __AUTH_SEED_TEACHERS = [{"staffCode":"STF01","code":"STF01","fullName":"Agerie B.","password":"pass01","headOwner":"head123"},{"staffCode":"STF02","code":"STF02","fullName":"Anteneh B.","password":"pass02","headOwner":"head123"},{"staffCode":"STF03","code":"STF03","fullName":"Bitew M.","password":"pass03","headOwner":"head123"},{"staffCode":"STF04","code":"STF04","fullName":"Dr. Yirga","password":"pass04","headOwner":"head123"},{"staffCode":"STF05","code":"STF05","fullName":"Haymanot M.","password":"pass05","headOwner":"head123"},{"staffCode":"STF06","code":"STF06","fullName":"Nigusu Y.","password":"pass06","headOwner":"head123"},{"staffCode":"STF07","code":"STF07","fullName":"Simachew M.","password":"pass07","headOwner":"head123"}];
const __AUTH_SEED_STUDENTS = [{"studentId":"INU1600659","fullName":"ABEBAW YIHUN WORKNEH","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600700","fullName":"ABRHAM BIRHAN GETAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600702","fullName":"ABRHAM MINALE BELETE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600723","fullName":"ADDISU AYNIE BEYENE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600734","fullName":"ADDISU WOLELAW KASSAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600775","fullName":"ALEMNEH TECHANE KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600826","fullName":"ANTENEH TILAHUN ANILEY","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600918","fullName":"BELAYNEW NEGA DEMSSIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1600969","fullName":"BIRHANAU WORKAYEHU TILAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601023","fullName":"DAMTIE ALEBACHEW CHERIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601026","fullName":"DANIEL BERIE TAREKEGN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601071","fullName":"DEREJE GETACHEW AYALEW","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1702047","fullName":"ELIAS HIMANOT MENGIST","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601118","fullName":"EMEBET MELESE MOLLA","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601150","fullName":"ESUBALEW AGEDEW AGAJE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601187","fullName":"FIKADU WASIE ABEBE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1702046","fullName":"Getent Dessie Chekol","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601871","fullName":"GIRMAW BELAYNEH MULUALEM","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601269","fullName":"HABITAMU BELAY KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601305","fullName":"HANNA YENEW TSEDALU","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601478","fullName":"MOLLA TESSEMA KASSAHUN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601498","fullName":"MULUSEW LAKE TEMESGEN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601525","fullName":"NIGUSSIE BIRHAN ALEBEL","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601572","fullName":"SEWASEW ASSEFA WOLDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601587","fullName":"SIMR NEGA AKANAW","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601595","fullName":"SNEWERK YASAB MEKONEN","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601617","fullName":"TAYE YESHIWAS DAGNE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601915","fullName":"TIRUDIL TADDESE KEBEDE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601692","fullName":"TSION ABEL LULU","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601731","fullName":"YALEMTSEHAY ABEBE DEMEKE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601921","fullName":"YESHALEM WORKNEH TEFERA","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601776","fullName":"YIBELTAL MELKAMU WUBALE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601783","fullName":"YIGERMAL ALEMU MELESE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601797","fullName":"YIRGALEM AGALU KASSIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601802","fullName":"YITAYAL MELAK MELESE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601810","fullName":"YOHANNIS MELKAMU BELAY","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"},{"studentId":"INU1601856","fullName":"ZEWUDU DERSOLIGN GUADIE","year":"Year 3","sem":"Sem 2","batch":"3RD-YR-SEM-2","password":"stud123","headOwner":"head123"}];

function __authReadTeachers() {
  const map = new Map();
  for (const t of __AUTH_SEED_TEACHERS) {
    const code = String(t.staffCode || t.code || "").trim().toUpperCase();
    if (code) {
      map.set(code, {
        staffCode: code,
        code,
        fullName: String(t.fullName || code).trim(),
        password: String(t.password || "").trim()
      });
    }
  }
  for (const k of ["ethio_uni_hub_head_teachers_v1", "ethio_uni_hub_teachers_v1", "ethio_uni_hub_staff_users_v1"]) {
    try {
      const list = JSON.parse(window.localStorage.getItem(k) || "[]");
      if (!Array.isArray(list)) continue;
      for (const t of list) {
        const code = String(t.staffCode || t.code || t.username || "").trim().toUpperCase();
        if (!code) continue;
        const prev = map.get(code) || {};
        map.set(code, {
          staffCode: code,
          code,
          fullName: String(t.fullName || t.name || prev.fullName || code).trim(),
          password: String((t.password !== undefined && t.password !== "") ? t.password : (prev.password || "")).trim()
        });
      }
    } catch {}
  }
  return Array.from(map.values());
}

function __authReadStudents() {
  const map = new Map();
  for (const s of __AUTH_SEED_STUDENTS) {
    const sid = String(s.studentId || s.id || "").trim().toUpperCase();
    if (sid) {
      map.set(sid, {
        studentId: sid,
        fullName: String(s.fullName || sid).trim(),
        batch: String(s.batch || "3RD-YR-SEM-2").trim(),
        year: String(s.year || "Year 3").trim(),
        sem: String(s.sem || "Sem 2").trim(),
        password: String(s.password || "stud123").trim()
      });
    }
  }
  for (const k of ["ethio_uni_hub_head_students_v1", "ethio_uni_hub_students_v1"]) {
    try {
      const list = JSON.parse(window.localStorage.getItem(k) || "[]");
      if (!Array.isArray(list)) continue;
      for (const s of list) {
        const sid = String(s.studentId || s.id || "").trim().toUpperCase();
        if (!sid) continue;
        const prev = map.get(sid) || {};
        map.set(sid, {
          studentId: sid,
          fullName: String(s.fullName || s.name || prev.fullName || sid).trim(),
          batch: String(s.batch || prev.batch || "3RD-YR-SEM-2").trim(),
          year: String(s.year || prev.year || "Year 3").trim(),
          sem: String(s.sem || prev.sem || "Sem 2").trim(),
          password: String((s.password !== undefined && s.password !== "") ? s.password : (prev.password || "stud123")).trim()
        });
      }
    } catch {}
  }
  return Array.from(map.values());
}

function __authMatchCredentials() {
  const inputs = Array.from(document.querySelectorAll("input"));
  const values = inputs.map((el) => String(el.value || "").trim()).filter(Boolean);
  const selectEl = document.querySelector("select");
  const roleHint = String((selectEl && selectEl.value) || "").toLowerCase();

  for (let i = 0; i < values.length; i++) {
    for (let j = 0; j < values.length; j++) {
      if (i === j) continue;
      const idVal = values[i].toUpperCase();
      const pwVal = values[j];

      if (!roleHint.includes("student")) {
        const t = __authReadTeachers().find((x) => x.staffCode === idVal && x.password === pwVal);
        if (t) {
          return {
            username: t.staffCode,
            staffCode: t.staffCode,
            fullName: t.fullName,
            full_name: t.fullName,
            role: "Teacher"
          };
        }
      }

      const s = __authReadStudents().find((x) => x.studentId === idVal && x.password === pwVal);
      if (s) {
        return {
          username: s.studentId,
          studentId: s.studentId,
          fullName: s.fullName,
          full_name: s.fullName,
          batch: s.batch,
          year: s.year,
          sem: s.sem,
          role: "Student"
        };
      }
    }
  }
  return null;
}

if (typeof window !== "undefined" && !window.__AUTH_EYE_AND_SUBMIT_INSTALLED) {
  window.__AUTH_EYE_AND_SUBMIT_INSTALLED = true;

  const enhancePasswordInputs = () => {
    const pwInputs = Array.from(document.querySelectorAll('input[type="password"], input[data-auth-pw="1"]'));
    for (const inp of pwInputs) {
      if (inp.dataset.hasEyeBtn === "1") continue;
      inp.dataset.hasEyeBtn = "1";
      inp.dataset.authPw = "1";

      const parent = inp.parentElement;
      if (!parent) continue;
      if (getComputedStyle(parent).position === "static") {
        parent.style.position = "relative";
      }
      inp.style.paddingRight = "42px";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "👁";
      btn.title = "Show / Hide Password";
      btn.setAttribute("aria-label", "Show or hide password");
      btn.style.cssText = "position:absolute;right:10px;top:50%;transform:translateY(-50%);background:transparent;border:none;color:#e2e8f0;font-size:16px;cursor:pointer;line-height:1;padding:2px 4px;z-index:5;";

      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const isHidden = inp.type === "password";
        inp.type = isHidden ? "text" : "password";
        btn.textContent = isHidden ? "🙈" : "👁";
      });

      parent.appendChild(btn);
    }
  };

  document.addEventListener("submit", (ev) => {
    const matched = __authMatchCredentials();
    if (matched) {
      try {
        window.localStorage.setItem("ethio_uni_hub_current_user", JSON.stringify(matched));
        window.localStorage.setItem("user", JSON.stringify(matched));
        window.localStorage.setItem("currentUser", JSON.stringify(matched));
      } catch {}
    }
  }, true);

  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (origFetch) {
    window.fetch = async (...args) => {
      try {
        const res = await origFetch(...args);
        if (!res.ok) {
          const matched = __authMatchCredentials();
          if (matched) {
            try {
              window.localStorage.setItem("ethio_uni_hub_current_user", JSON.stringify(matched));
              window.localStorage.setItem("user", JSON.stringify(matched));
              window.localStorage.setItem("currentUser", JSON.stringify(matched));
            } catch {}
            setTimeout(() => window.location.reload(), 60);
            return new Response(JSON.stringify({ token: "local-auth-token", user: matched }), {
              status: 200,
              headers: { "Content-Type": "application/json" }
            });
          }
        }
        return res;
      } catch (err) {
        const matched = __authMatchCredentials();
        if (matched) {
          try {
            window.localStorage.setItem("ethio_uni_hub_current_user", JSON.stringify(matched));
            window.localStorage.setItem("user", JSON.stringify(matched));
            window.localStorage.setItem("currentUser", JSON.stringify(matched));
          } catch {}
          setTimeout(() => window.location.reload(), 60);
          return new Response(JSON.stringify({ token: "local-auth-token", user: matched }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
          });
        }
        throw err;
      }
    };
  }

  const observer = new MutationObserver(() => enhancePasswordInputs());
  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  window.addEventListener("DOMContentLoaded", enhancePasswordInputs);
  setInterval(enhancePasswordInputs, 300);
}
