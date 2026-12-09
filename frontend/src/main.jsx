import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// REQUIRE_COURSE_AND_VERIFICATION_EXAM_V49
if (typeof window !== "undefined" && !window.__REQUIRE_COURSE_AND_VERIFICATION_EXAM_V49__) {
  window.__REQUIRE_COURSE_AND_VERIFICATION_EXAM_V49__ = true;

  const enforceExamCourseAndVerification = () => {
    try {
      const inputs = Array.from(document.querySelectorAll("input, select, textarea"));
      const courseInput = inputs.find((el) => {
        const key = ((el.name || "") + " " + (el.id || "") + " " + (el.placeholder || "") + " " + (el.getAttribute("aria-label") || "")).toLowerCase();
        const prevText = ((el.previousElementSibling && el.previousElementSibling.textContent) || (el.parentElement && el.parentElement.textContent) || "").toLowerCase();
        return /courses*code|coursecode|የኮርስs*ኮድ/i.test(key) || /courses*code|የኮርስs*ኮድ/i.test(prevText);
      });

      const verifyInput = inputs.find((el) => {
        const key = ((el.name || "") + " " + (el.id || "") + " " + (el.placeholder || "") + " " + (el.getAttribute("aria-label") || "")).toLowerCase();
        const prevText = ((el.previousElementSibling && el.previousElementSibling.textContent) || (el.parentElement && el.parentElement.textContent) || "").toLowerCase();
        return /verification|verify|verif|ማረጋገጫ/i.test(key) || /verification|ማረጋገጫ/i.test(prevText);
      });

      if (courseInput) {
        courseInput.required = true;
        courseInput.setAttribute("required", "required");
      }
      if (verifyInput) {
        verifyInput.required = true;
        verifyInput.setAttribute("required", "required");
      }
    } catch (_) {}
  };

  document.addEventListener(
    "submit",
    (e) => {
      try {
        const form = e.target;
        if (!form || !form.querySelectorAll) return;
        const text = (form.innerText || "").toLowerCase();
        const isExamForm = /exam|ፈተና|verification|courses*code/i.test(text);
        if (!isExamForm) return;

        const inputs = Array.from(form.querySelectorAll("input, select, textarea"));
        const courseEl = inputs.find((el) =>
          /courses*code|coursecode|የኮርስs*ኮድ/i.test(((el.name || "") + " " + (el.placeholder || "") + " " + (el.parentElement?.textContent || "")))
        );
        const verifyEl = inputs.find((el) =>
          /verification|verify|ማረጋገጫ/i.test(((el.name || "") + " " + (el.placeholder || "") + " " + (el.parentElement?.textContent || "")))
        );

        const missingCourse = courseEl && String(courseEl.value || "").trim() === "";
        const missingVerify = verifyEl && String(verifyEl.value || "").trim() === "";

        if (missingCourse || missingVerify) {
          e.preventDefault();
          e.stopPropagation();
          alert("እባክዎ Course Code እና Verification No. ሁለቱንም በግድ ይሙሉ! (Both Course Code and Verification No. are required.)");
          if (missingCourse && courseEl.focus) courseEl.focus();
          else if (missingVerify && verifyEl.focus) verifyEl.focus();
        }
      } catch (_) {}
    },
    true
  );

  window.addEventListener("load", enforceExamCourseAndVerification);
  setInterval(enforceExamCourseAndVerification, 800);
}

