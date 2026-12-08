import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// STUDENT_LOGIN_HELPER_V33
if (typeof window !== "undefined" && !window.__STUDENT_LOGIN_HELPER_V33__) {
  window.__STUDENT_LOGIN_HELPER_V33__ = true;
  window.addEventListener("submit", function (e) {
    try {
      const form = e.target;
      if (!form || form.tagName !== "FORM") return;
      const inputs = Array.from(form.querySelectorAll("input"));
      if (inputs.length < 2) return;
      const idVal = String(inputs[0].value || "").trim();
      const passVal = String(inputs[1].value || "").trim();
      if (!idVal || !passVal) return;

      // Ensure any student registered in localStorage/head/registrar lists is recognized
      const keys = Object.keys(window.localStorage || {});
      for (const k of keys) {
        if (!/student|roster|batch|head|registrar|user/i.test(k)) continue;
        try {
          const parsed = JSON.parse(window.localStorage.getItem(k) || "null");
          const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.students) ? parsed.students : []);
          const found = list.find((s) => {
            if (!s || typeof s !== "object") return false;
            const sid = String(s.student_id || s.studentId || s.id || s.code || "").trim().toLowerCase();
            const sname = String(s.full_name || s.fullName || s.name || "").trim().toLowerCase();
            const spass = String(s.password || s.pass || "").trim().toLowerCase();
            const qId = idVal.toLowerCase();
            const qPass = passVal.toLowerCase();
            return sid === qId && (!spass && sname === qPass || spass === qPass || sname.includes(qPass));
          });
          if (found) {
            window.localStorage.setItem("ethio_uni_hub_active_student_v1", JSON.stringify(found));
            break;
          }
        } catch (_) {}
      }
    } catch (_) {}
  }, true);
}

// STUDENT_BACKGROUND_V36
if (typeof window !== "undefined" && !window.__STUDENT_BACKGROUND_V36__) {
  window.__STUDENT_BACKGROUND_V36__ = true;

  const applyStudentBackground = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentView =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText);

      const styleId = "ethio-uni-hub-student-bg-style";
      let styleEl = document.getElementById(styleId);

      if (isStudentView) {
        if (!styleEl) {
          styleEl = document.createElement("style");
          styleEl.id = styleId;
          document.head.appendChild(styleEl);
        }
        styleEl.textContent = `
          body, #root, .student-dashboard, .student-portal {
            background-image: url("/student-bg.jpg"), url("/student-bg.png"), url("/student-bg.svg") !important;
            background-size: cover !important;
            background-position: center center !important;
            background-repeat: no-repeat !important;
            background-attachment: fixed !important;
          }
        `;
      } else if (styleEl) {
        styleEl.remove();
      }
    } catch (_) {}
  };

  window.addEventListener("load", applyStudentBackground);
  window.addEventListener("hashchange", applyStudentBackground);
  window.addEventListener("popstate", applyStudentBackground);
  window.addEventListener("click", () => setTimeout(applyStudentBackground, 60), true);
  setTimeout(applyStudentBackground, 150);
}

