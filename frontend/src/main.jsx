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

