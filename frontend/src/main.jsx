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


if (typeof window !== "undefined" && !window.__MOBILE_3LINE_MENU_RESPONSIVE_V37__) {
  window.__MOBILE_3LINE_MENU_RESPONSIVE_V37__ = true;

  const injectResponsiveAndMenu = () => {
    try {
      const styleId = "ethio-uni-hub-mobile-3line-style";
      let styleEl = document.getElementById(styleId);
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }

      styleEl.textContent = `
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        #inu-three-line-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 8px;
          border: 1px solid rgba(56, 189, 248, 0.45);
          background: rgba(15, 23, 42, 0.92);
          color: #f8fafc;
          font-size: 20px;
          line-height: 1;
          cursor: pointer;
          flex-shrink: 0;
        }

        @media (max-width: 768px) {
          #inu-three-line-btn {
            display: inline-flex !important;
          }

          header nav:not(.inu-mobile-drawer-open),
          .navbar nav:not(.inu-mobile-drawer-open),
          header > div:last-child:not(.inu-mobile-drawer-open) {
            display: none !important;
          }

          .inu-mobile-drawer-open {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
            gap: 8px !important;
            padding: 10px 0 !important;
          }

          table {
            display: block;
            width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }
        }
      `;

      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-three-line-btn")) {
        const btn = document.createElement("button");
        btn.id = "inu-three-line-btn";
        btn.type = "button";
        btn.setAttribute("aria-label", "Toggle Menu");
        btn.innerHTML = "&#9776;";

        btn.addEventListener("click", () => {
          const targets = header.querySelectorAll("nav, .navbar nav, > div:last-child");
          targets.forEach((el) => {
            if (el !== btn) {
              el.classList.toggle("inu-mobile-drawer-open");
            }
          });
        });

        header.insertBefore(btn, header.firstChild);
      }
    } catch (_) {}
  };

  window.addEventListener("load", injectResponsiveAndMenu);
  window.addEventListener("resize", injectResponsiveAndMenu);
  setInterval(injectResponsiveAndMenu, 800);
}

// STUDENT_MENU_AND_BG_V38
if (typeof window !== "undefined" && !window.__STUDENT_MENU_AND_BG_V38__) {
  window.__STUDENT_MENU_AND_BG_V38__ = true;

  const syncStudentBgAndNavDrawer = () => {
    try {
      const text = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(text) ||
        /Student Dashboard/i.test(text) ||
        /የተማሪ ዳሽቦርድ/i.test(text) ||
        /STUDENT PORTAL/i.test(text);

      let styleEl = document.getElementById("inu-v38-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v38-style";
        document.head.appendChild(styleEl);
      }

      const studentBgCss = isStudentPage
        ? `
          html, body, #root {
            background-color: #05111b !important;
            background-image: url("/student-bg.jpg"), url("/student-bg.png"), url("/student-bg.svg") !important;
            background-size: cover !important;
            background-position: center center !important;
            background-repeat: no-repeat !important;
            background-attachment: fixed !important;
            min-height: 100vh !important;
          }
          body > div, #root > div, main, section {
            background-color: transparent !important;
          }
        `
        : `
          html, body, #root {
            max-width: 100vw !important;
            overflow-x: hidden !important;
          }
        `;

      styleEl.textContent = `
        ${studentBgCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        #inu-nav-hamburger-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          border-radius: 8px;
          border: 1px solid rgba(56, 189, 248, 0.5);
          background: rgba(15, 23, 42, 0.92);
          color: #f8fafc;
          font-size: 21px;
          line-height: 1;
          cursor: pointer;
          margin-left: auto;
          flex-shrink: 0;
        }

        @media (max-width: 768px) {
          #inu-nav-hamburger-btn {
            display: inline-flex !important;
          }

          /* Hide only top navigation links/menus on mobile until hamburger is clicked */
          header nav:not(.inu-nav-open),
          .navbar nav:not(.inu-nav-open),
          header .nav-links:not(.inu-nav-open),
          header > div > div:last-child:not(.inu-nav-open) {
            display: none !important;
          }

          .inu-nav-open {
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 8px !important;
            width: 100% !important;
            padding: 10px 0 !important;
          }
        }
      `;

      // Attach hamburger button to top header bar for navigation menus (not student name/content)
      const headerBar = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (headerBar && !document.getElementById("inu-nav-hamburger-btn")) {
        const btn = document.createElement("button");
        btn.id = "inu-nav-hamburger-btn";
        btn.type = "button";
        btn.setAttribute("aria-label", "Navigation Menu");
        btn.innerHTML = "&#9776;";

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const menuContainers = headerBar.querySelectorAll("nav, .nav-links, > div > div:last-child");
          menuContainers.forEach((box) => {
            if (box !== btn && !box.contains(btn)) {
              box.classList.toggle("inu-nav-open");
            }
          });
        });

        headerBar.appendChild(btn);
      }
    } catch (_) {}
  };

  window.addEventListener("load", syncStudentBgAndNavDrawer);
  window.addEventListener("resize", syncStudentBgAndNavDrawer);
  window.addEventListener("click", () => setTimeout(syncStudentBgAndNavDrawer, 60), true);
  setTimeout(syncStudentBgAndNavDrawer, 150);
}

