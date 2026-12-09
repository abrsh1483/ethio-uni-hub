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


if (typeof window !== "undefined" && !window.__STUDENT_LAYOUT_ORDER_V39__) {
  window.__STUDENT_LAYOUT_ORDER_V39__ = true;

  const organizeStudentPortalLayout = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText);

      let styleEl = document.getElementById("inu-v39-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v39-style";
        document.head.appendChild(styleEl);
      }

      const bgRule = isStudentPage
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
        : "";

      styleEl.textContent = `
        ${bgRule}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        /* Remove stray duplicate hamburger buttons inside main cards */
        main #inu-nav-hamburger-btn,
        main button[aria-label="Navigation Menu"],
        main button[aria-label="Toggle Menu"] {
          display: none !important;
        }

        #inu-top-3line-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 8px;
          border: 1px solid rgba(56, 189, 248, 0.55);
          background: rgba(15, 23, 42, 0.92);
          color: #f8fafc;
          font-size: 20px;
          cursor: pointer;
          flex-shrink: 0;
        }

        @media (max-width: 768px) {
          #inu-top-3line-btn {
            display: inline-flex !important;
          }

          header nav:not(.inu-top-nav-expanded),
          header .nav-links:not(.inu-top-nav-expanded),
          header > div:last-child:not(.inu-top-nav-expanded) {
            display: none !important;
          }

          .inu-top-nav-expanded {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            width: 100% !important;
            padding: 10px 0 !important;
          }
        }

        #inu-student-welcome-chatbot-banner {
          margin: 10px 0 14px;
          padding: 10px 14px;
          border-radius: 10px;
          background: rgba(14, 165, 233, 0.14);
          border: 1px solid rgba(56, 189, 248, 0.35);
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
          letter-spacing: 0.3px;
        }

        #inu-student-services-group {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 10px;
          margin: 14px 0;
        }

        .inu-student-service-item {
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(15, 23, 42, 0.86);
          border: 1px solid rgba(56, 189, 248, 0.28);
          color: #f8fafc;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
        }
      `;

      // 1. Place single 3-line menu on the top header containing Home, About, Login/Dashboard/Logout, Language
      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-top-3line-btn")) {
        const menuBtn = document.createElement("button");
        menuBtn.id = "inu-top-3line-btn";
        menuBtn.type = "button";
        menuBtn.setAttribute("aria-label", "Home, About, Login, Language Menu");
        menuBtn.innerHTML = "&#9776;";

        menuBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const navBoxes = header.querySelectorAll("nav, .nav-links, > div:last-child");
          navBoxes.forEach((nb) => {
            if (nb !== menuBtn && !nb.contains(menuBtn)) {
              nb.classList.toggle("inu-top-nav-expanded");
            }
          });
        });

        header.appendChild(menuBtn);
      }

      if (!isStudentPage) return;

      // 2. Add "እንኳን ደህና መጡ ወደ INU CHAT BOT" right after student name block
      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }

      // 3. Group Telegram Link, AI Chat, Result, Online Exam, Change Password together, each as its own item
      if (!document.getElementById("inu-student-services-group")) {
        const group = document.createElement("div");
        group.id = "inu-student-services-group";

        const matchers = [
          { label: "Telegram Link", test: /telegram|t.me|1483_bot/i },
          { label: "AI Chat", test: /ais*ረዳት|ais*chat|chats*bot/i },
          { label: "Result", test: /ውጤት|result/i },
          { label: "Online Exam", test: /ፈተና|exam/i },
          { label: "Change Password", test: /የይለፍs*ቃል|password/i }
        ];

        const clickableCandidates = Array.from(document.querySelectorAll("a, button"));
        matchers.forEach((m) => {
          const found = clickableCandidates.find((el) => m.test.test(el.textContent || "") || m.test.test(el.href || ""));
          if (found) {
            const clone = document.createElement(found.tagName === "A" ? "a" : "button");
            clone.className = "inu-student-service-item";
            clone.textContent = (found.textContent || m.label).trim() || m.label;
            if (found.tagName === "A" && found.href) {
              clone.href = found.href;
              clone.target = found.target || "_blank";
              clone.rel = "noopener noreferrer";
            } else {
              clone.type = "button";
              clone.addEventListener("click", () => found.click());
            }
            group.appendChild(clone);
          }
        });

        if (group.children.length > 0) {
          const welcomeBanner = document.getElementById("inu-student-welcome-chatbot-banner");
          if (welcomeBanner && welcomeBanner.parentElement) {
            welcomeBanner.insertAdjacentElement("afterend", group);
          }
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", organizeStudentPortalLayout);
  window.addEventListener("resize", organizeStudentPortalLayout);
  window.addEventListener("click", () => setTimeout(organizeStudentPortalLayout, 80), true);
  setTimeout(organizeStudentPortalLayout, 200);
}


if (typeof window !== "undefined" && !window.__CLEAN_STUDENT_PORTAL_V40__) {
  window.__CLEAN_STUDENT_PORTAL_V40__ = true;

  const cleanStudentPortal = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText);

      // Remove duplicate generated blocks so there is no repeated content
      ["#inu-student-services-group", "#inu-student-welcome-chatbot-banner"].forEach((sel) => {
        const nodes = Array.from(document.querySelectorAll(sel));
        nodes.slice(1).forEach((n) => n.remove());
      });

      // Remove stray/duplicate hamburger buttons; keep at most one on header
      const allHamburgers = Array.from(
        document.querySelectorAll("#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn")
      );
      allHamburgers.slice(1).forEach((b) => b.remove());

      // Remove unwanted table on student portal view
      if (isStudentPage) {
        document.querySelectorAll("main table, section table").forEach((tbl) => tbl.remove());
      }

      let styleEl = document.getElementById("inu-v40-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v40-style";
        document.head.appendChild(styleEl);
      }

      const bgCss = isStudentPage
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
        : "";

      styleEl.textContent = `
        ${bgCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        /* Hide any duplicate hamburger inside main content */
        main button[aria-label*="Menu"],
        main button[aria-label*="menu"] {
          display: none !important;
        }

        #inu-single-3line-menu {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 8px;
          border: 1px solid rgba(56, 189, 248, 0.55);
          background: rgba(15, 23, 42, 0.94);
          color: #f8fafc;
          font-size: 20px;
          cursor: pointer;
          flex-shrink: 0;
        }

        @media (max-width: 768px) {
          #inu-single-3line-menu {
            display: inline-flex !important;
          }

          header nav:not(.inu-3line-open),
          header .nav-links:not(.inu-3line-open),
          header > div:last-child:not(.inu-3line-open) {
            display: none !important;
          }

          .inu-3line-open {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            width: 100% !important;
            padding: 10px 0 !important;
          }
        }

        #inu-student-welcome-chatbot-banner {
          margin: 10px 0 12px;
          padding: 10px 14px;
          border-radius: 10px;
          background: rgba(14, 165, 233, 0.14);
          border: 1px solid rgba(56, 189, 248, 0.35);
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }
      `;

      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-single-3line-menu")) {
        const btn = document.createElement("button");
        btn.id = "inu-single-3line-menu";
        btn.type = "button";
        btn.setAttribute("aria-label", "3-Line Menu");
        btn.innerHTML = "&#9776;";

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const targets = header.querySelectorAll("nav, .nav-links, > div:last-child");
          targets.forEach((t) => {
            if (t !== btn && !t.contains(btn)) {
              t.classList.toggle("inu-3line-open");
            }
          });
        });

        header.appendChild(btn);
      }

      if (!isStudentPage) return;

      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", cleanStudentPortal);
  window.addEventListener("resize", cleanStudentPortal);
  window.addEventListener("click", () => setTimeout(cleanStudentPortal, 80), true);
  setTimeout(cleanStudentPortal, 200);
}


if (typeof window !== "undefined" && !window.__FLAT_BG_STUDENT_V41__) {
  window.__FLAT_BG_STUDENT_PORTAL_V41__ = true;

  const applyFlatStudentOnCircuitBg = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText) ||
        /የተማሪ አካዳሚክ ፖርታል/i.test(bodyText);

      // Remove all tables on student view
      if (isStudentPage) {
        document.querySelectorAll("table").forEach((tbl) => tbl.remove());
      }

      // Hide "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)" heading/element
      if (isStudentPage) {
        const nodes = Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span"));
        nodes.forEach((el) => {
          const t = (el.textContent || "").trim();
          if (
            (t === "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)" ||
              /^የተማሪ አካዳሚክ ፖርታል\s*\(Student Dashboard\)$/i.test(t)) &&
            el.children.length <= 1
          ) {
            el.style.setProperty("display", "none", "important");
          }
        });
      }

      // Keep single 3-line menu button
      const allHamburgers = Array.from(
        document.querySelectorAll("#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn, #inu-single-3line-menu")
      );
      allHamburgers.slice(1).forEach((b) => b.remove());

      let styleEl = document.getElementById("inu-v41-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v41-style";
        document.head.appendChild(styleEl);
      }

      const studentFlatCss = isStudentPage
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

          /* Remove boxes/cards and tables so menu & text sit directly on the circuit background */
          body > div,
          #root > div,
          main,
          section,
          article,
          main > div,
          main div,
          section div,
          .card,
          [class*="card"],
          [class*="box"],
          [class*="panel"] {
            background: transparent !important;
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }

          table, thead, tbody, tr, th, td {
            display: none !important;
          }
        `
        : "";

      styleEl.textContent = `
        ${studentFlatCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        #inu-single-3line-menu {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.5);
          background: transparent !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          flex-shrink: 0;
        }

        @media (max-width: 768px) {
          #inu-single-3line-menu {
            display: inline-flex !important;
          }

          header nav:not(.inu-3line-open),
          header .nav-links:not(.inu-3line-open),
          header > div:last-child:not(.inu-3line-open) {
            display: none !important;
          }

          .inu-3line-open {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            width: 100% !important;
            padding: 8px 0 !important;
          }
        }

        #inu-student-welcome-chatbot-banner {
          margin: 10px 0 12px;
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }
      `;

      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-single-3line-menu")) {
        const btn = document.createElement("button");
        btn.id = "inu-single-3line-menu";
        btn.type = "button";
        btn.setAttribute("aria-label", "3-Line Menu");
        btn.innerHTML = "&#9776;";

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const targets = header.querySelectorAll("nav, .nav-links, > div:last-child");
          targets.forEach((t) => {
            if (t !== btn && !t.contains(btn)) {
              t.classList.toggle("inu-3line-open");
            }
          });
        });

        header.appendChild(btn);
      }

      if (!isStudentPage) return;

      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", applyFlatStudentOnCircuitBg);
  window.addEventListener("resize", applyFlatStudentOnCircuitBg);
  window.addEventListener("click", () => setTimeout(applyFlatStudentOnCircuitBg, 80), true);
  setTimeout(applyFlatStudentOnCircuitBg, 200);
}


if (typeof window !== "undefined" && !window.__CLEAN_WORKING_3LINE_NO_BOX_V42__) {
  window.__CLEAN_WORKING_3LINE_NO_BOX_V42__ = true;

  const runCleanStudentLayout = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText) ||
        /የተማሪ አካዳሚክ ፖርታል/i.test(bodyText);

      // Remove duplicate generated blocks
      ["#inu-student-services-group", "#inu-student-welcome-chatbot-banner"].forEach((sel) => {
        const list = Array.from(document.querySelectorAll(sel));
        list.slice(1).forEach((el) => el.remove());
      });

      // Remove all tables on student page
      if (isStudentPage) {
        document.querySelectorAll("table").forEach((t) => t.remove());
      }

      // Remove stray or duplicate hamburger buttons
      const allBtns = Array.from(
        document.querySelectorAll(
          "#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn, #inu-single-3line-menu, #inu-working-3line-btn"
        )
      );
      allBtns.slice(1).forEach((b) => b.remove());

      // Remove duplicate Telegram / Result / Exam links inside main if already shown elsewhere
      if (isStudentPage) {
        const seenLabels = new Set();
        const linksAndBtns = Array.from(document.querySelectorAll("main a, main button, section a, section button"));
        linksAndBtns.forEach((item) => {
          if (item.id === "inu-working-3line-btn") return;
          const label = (item.textContent || "").trim().toLowerCase();
          if (!label) return;
          if (/telegram|ውጤት ይመልከቱ|ኦንላይን ፈተና/.test(label)) {
            if (seenLabels.has(label)) {
              item.remove();
            } else {
              seenLabels.add(label);
            }
          }
        });

        // Hide "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)"
        const textEls = Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span"));
        textEls.forEach((el) => {
          const t = (el.textContent || "").trim();
          if (
            (t === "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)" ||
              /^የተማሪ አካዳሚክ ፖርታል\s*\(Student Dashboard\)$/i.test(t)) &&
            el.children.length <= 1
          ) {
            el.style.setProperty("display", "none", "important");
          }
        });
      }

      let styleEl = document.getElementById("inu-v42-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v42-style";
        document.head.appendChild(styleEl);
      }

      const studentBgAndFlatCss = isStudentPage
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

          /* Remove boxes/cards/borders and tables so items sit directly on circuit background */
          body > div,
          #root > div,
          main,
          section,
          article,
          main div,
          section div,
          [class*="card"],
          [class*="box"],
          [class*="panel"],
          [class*="container"] {
            background: transparent !important;
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }

          table, thead, tbody, tr, th, td {
            display: none !important;
          }
        `
        : "";

      styleEl.textContent = `
        ${studentBgAndFlatCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        /* Hide non-working / duplicate menu buttons */
        #inu-nav-hamburger-btn,
        #inu-top-3line-btn,
        #inu-three-line-btn,
        #inu-single-3line-menu,
        main button[aria-label*="Menu"],
        main button[aria-label*="menu"] {
          display: none !important;
        }

        #inu-working-3line-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55);
          background: rgba(5, 17, 27, 0.75) !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          flex-shrink: 0;
          z-index: 999;
        }

        @media (max-width: 768px) {
          #inu-working-3line-btn {
            display: inline-flex !important;
          }

          header nav:not(.inu-3line-active),
          header .nav-links:not(.inu-3line-active),
          header > div:last-child:not(.inu-3line-active) {
            display: none !important;
          }

          .inu-3line-active {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            width: 100% !important;
            padding: 8px 0 !important;
          }
        }

        #inu-student-welcome-chatbot-banner {
          margin: 10px 0 12px;
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }
      `;

      // Single working 3-line button in header
      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-working-3line-btn")) {
        const btn = document.createElement("button");
        btn.id = "inu-working-3line-btn";
        btn.type = "button";
        btn.setAttribute("aria-label", "Toggle Navigation Menu");
        btn.innerHTML = "&#9776;";

        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const navGroups = header.querySelectorAll("nav, .nav-links, > div:last-child");
          navGroups.forEach((grp) => {
            if (grp !== btn && !grp.contains(btn)) {
              grp.classList.toggle("inu-3line-active");
            }
          });
        });

        header.appendChild(btn);
      }

      if (!isStudentPage) return;

      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", runCleanStudentLayout);
  window.addEventListener("resize", runCleanStudentLayout);
  window.addEventListener("click", () => setTimeout(runCleanStudentLayout, 80), true);
  setTimeout(runCleanStudentLayout, 200);
}


if (typeof window !== "undefined" && !window.__UNBOX_STUDENT_ACTIONS_V43__) {
  window.__UNBOX_STUDENT_ACTIONS_V43__ = true;

  const stripBoxesAroundStudentItems = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText) ||
        /የተማሪ አካዳሚክ ፖርታል/i.test(bodyText);

      // Remove unwanted tables
      if (isStudentPage) {
        document.querySelectorAll("table").forEach((tbl) => tbl.remove());
      }

      // Remove duplicate generated blocks or extra hamburger buttons
      ["#inu-student-services-group", "#inu-student-welcome-chatbot-banner"].forEach((sel) => {
        const els = Array.from(document.querySelectorAll(sel));
        els.slice(1).forEach((el) => el.remove());
      });

      const allHbs = Array.from(
        document.querySelectorAll(
          "#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn, #inu-single-3line-menu, #inu-working-3line-btn"
        )
      );
      allHbs.slice(1).forEach((b) => b.remove());

      // Unbox "ውጤት ይመልከቱ", "ኦንላይን ፈተና", "AI ረዳት", "የይለፍ ቃል ቀይር" and their parent boxes
      if (isStudentPage) {
        const targetWords = /ውጤት ይመልከቱ|ኦንላይን ፈተና|AI ረዳት|የይለፍ ቃል ቀይር/;
        const candidates = Array.from(document.querySelectorAll("a, button, div, span, p, li"));

        candidates.forEach((el) => {
          const txt = (el.textContent || "").trim();
          if (!targetWords.test(txt)) return;

          el.style.setProperty("background", "transparent", "important");
          el.style.setProperty("background-color", "transparent", "important");
          el.style.setProperty("border", "none", "important");
          el.style.setProperty("border-radius", "0", "important");
          el.style.setProperty("box-shadow", "none", "important");

          // If this element is a wrapper/box around those items, make it transparent and borderless too
          if (el.children.length > 0 && txt.length < 180) {
            el.style.setProperty("background", "transparent", "important");
            el.style.setProperty("background-color", "transparent", "important");
            el.style.setProperty("border", "none", "important");
            el.style.setProperty("box-shadow", "none", "important");
          }
        });

        // Hide "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)"
        Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span")).forEach((el) => {
          const t = (el.textContent || "").trim();
          if (
            (t === "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)" ||
              /^የተማሪ አካዳሚክ ፖርታል\s*\(Student Dashboard\)$/i.test(t)) &&
            el.children.length <= 1
          ) {
            el.style.setProperty("display", "none", "important");
          }
        });
      }

      let styleEl = document.getElementById("inu-v43-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v43-style";
        document.head.appendChild(styleEl);
      }

      const studentCss = isStudentPage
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

          body > div,
          #root > div,
          main,
          section,
          article,
          main div,
          section div,
          main button,
          main a,
          section button,
          section a {
            background: transparent !important;
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }

          table, thead, tbody, tr, th, td {
            display: none !important;
          }
        `
        : "";

      styleEl.textContent = `
        ${studentCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        #inu-nav-hamburger-btn,
        #inu-top-3line-btn,
        #inu-three-line-btn,
        #inu-single-3line-menu,
        main button[aria-label*="Menu"],
        main button[aria-label*="menu"] {
          display: none !important;
        }

        #inu-working-3line-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55);
          background: transparent !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          flex-shrink: 0;
          z-index: 999;
        }

        @media (max-width: 768px) {
          #inu-working-3line-btn {
            display: inline-flex !important;
          }

          header nav:not(.inu-3line-active),
          header .nav-links:not(.inu-3line-active),
          header > div:last-child:not(.inu-3line-active) {
            display: none !important;
          }

          .inu-3line-active {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            width: 100% !important;
            padding: 8px 0 !important;
          }
        }

        #inu-student-welcome-chatbot-banner {
          margin: 10px 0 12px;
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }
      `;

      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-working-3line-btn")) {
        const btn = document.createElement("button");
        btn.id = "inu-working-3line-btn";
        btn.type = "button";
        btn.setAttribute("aria-label", "Toggle Navigation Menu");
        btn.innerHTML = "&#9776;";

        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const navGroups = header.querySelectorAll("nav, .nav-links, > div:last-child");
          navGroups.forEach((grp) => {
            if (grp !== btn && !grp.contains(btn)) {
              grp.classList.toggle("inu-3line-active");
            }
          });
        });

        header.appendChild(btn);
      }

      if (!isStudentPage) return;

      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", stripBoxesAroundStudentItems);
  window.addEventListener("resize", stripBoxesAroundStudentItems);
  window.addEventListener("click", () => setTimeout(stripBoxesAroundStudentItems, 80), true);
  setTimeout(stripBoxesAroundStudentItems, 200);
}


if (typeof window !== "undefined" && !window.__DEDUP_AND_UNBOX_EXAM_RESULT_V44__) {
  window.__DEDUP_AND_UNBOX_EXAM_RESULT_V44__ = true;

  const dedupAndUnboxStudentItems = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText) ||
        /የተማሪ አካዳሚክ ፖርታል/i.test(bodyText) ||
        /INU CHAT BOT/i.test(bodyText);

      // Remove unwanted tables
      if (isStudentPage) {
        document.querySelectorAll("table").forEach((tbl) => tbl.remove());
      }

      // Remove duplicate generated blocks or extra hamburger buttons
      ["#inu-student-services-group", "#inu-student-welcome-chatbot-banner"].forEach((sel) => {
        const els = Array.from(document.querySelectorAll(sel));
        els.slice(1).forEach((el) => el.remove());
      });

      const allHbs = Array.from(
        document.querySelectorAll(
          "#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn, #inu-single-3line-menu, #inu-working-3line-btn"
        )
      );
      allHbs.slice(1).forEach((b) => b.remove());

      if (isStudentPage) {
        // Deduplicate "ውጤት ይመልከቱ" and "ኦንላይን ፈተና" so each appears only once
        const seenActionKeys = new Set();
        const actionNodes = Array.from(document.querySelectorAll("a, button, [role='button']"));
        actionNodes.forEach((el) => {
          if (el.id === "inu-working-3line-btn") return;
          const raw = (el.textContent || "").trim();
          const norm = raw.replace(/\s+/g, " ");
          let key = "";
          if (/ውጤት\s*ይመልከቱ|view\s*result/i.test(norm)) key = "RESULT_ACTION";
          else if (/ኦንላይን\s*ፈተና|online\s*exam/i.test(norm)) key = "EXAM_ACTION";
          else if (/telegram|1483_bot/i.test(norm)) key = "TELEGRAM_ACTION";

          if (key) {
            if (seenActionKeys.has(key)) {
              const parentBox = el.closest("div, li, article");
              if (parentBox && parentBox.children.length === 1 && (parentBox.textContent || "").trim() === raw) {
                parentBox.remove();
              } else {
                el.remove();
              }
            } else {
              seenActionKeys.add(key);
            }
          }
        });

        // Strip boxes/cards below or around "ውጤት ይመልከቱ" and "ኦንላይን ፈተና"
        const allBoxes = Array.from(document.querySelectorAll("main div, main section, main article, section div"));
        allBoxes.forEach((box) => {
          const t = (box.textContent || "").trim();
          if (/ውጤት\s*ይመልከቱ|ኦንላይን\s*ፈተና|INU CHAT BOT/i.test(t) && t.length < 400) {
            box.style.setProperty("background", "transparent", "important");
            box.style.setProperty("background-color", "transparent", "important");
            box.style.setProperty("border", "none", "important");
            box.style.setProperty("border-radius", "0", "important");
            box.style.setProperty("box-shadow", "none", "important");
          }
        });

        // Hide "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)"
        Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span")).forEach((el) => {
          const t = (el.textContent || "").trim();
          if (
            (t === "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)" ||
              /^የተማሪ አካዳሚክ ፖርታል\s*\(Student Dashboard\)$/i.test(t)) &&
            el.children.length <= 1
          ) {
            el.style.setProperty("display", "none", "important");
          }
        });
      }

      let styleEl = document.getElementById("inu-v44-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v44-style";
        document.head.appendChild(styleEl);
      }

      const studentCss = isStudentPage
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

          body > div,
          #root > div,
          main,
          section,
          article,
          main div,
          section div,
          main button,
          main a,
          section button,
          section a {
            background: transparent !important;
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }

          table, thead, tbody, tr, th, td {
            display: none !important;
          }
        `
        : "";

      styleEl.textContent = `
        ${studentCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        #inu-nav-hamburger-btn,
        #inu-top-3line-btn,
        #inu-three-line-btn,
        #inu-single-3line-menu,
        main button[aria-label*="Menu"],
        main button[aria-label*="menu"] {
          display: none !important;
        }

        #inu-working-3line-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55);
          background: transparent !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          flex-shrink: 0;
          z-index: 999;
        }

        @media (max-width: 768px) {
          #inu-working-3line-btn {
            display: inline-flex !important;
          }

          header nav:not(.inu-3line-active),
          header .nav-links:not(.inu-3line-active),
          header > div:last-child:not(.inu-3line-active) {
            display: none !important;
          }

          .inu-3line-active {
            display: flex !important;
            flex-direction: column !important;
            gap: 8px !important;
            width: 100% !important;
            padding: 8px 0 !important;
          }
        }

        #inu-student-welcome-chatbot-banner {
          margin: 10px 0 12px;
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }
      `;

      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-working-3line-btn")) {
        const btn = document.createElement("button");
        btn.id = "inu-working-3line-btn";
        btn.type = "button";
        btn.setAttribute("aria-label", "Toggle Navigation Menu");
        btn.innerHTML = "&#9776;";

        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const navGroups = header.querySelectorAll("nav, .nav-links, > div:last-child");
          navGroups.forEach((grp) => {
            if (grp !== btn && !grp.contains(btn)) {
              grp.classList.toggle("inu-3line-active");
            }
          });
        });

        header.appendChild(btn);
      }

      if (!isStudentPage) return;

      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", dedupAndUnboxStudentItems);
  window.addEventListener("resize", dedupAndUnboxStudentItems);
  window.addEventListener("click", () => setTimeout(dedupAndUnboxStudentItems, 80), true);
  setTimeout(dedupAndUnboxStudentItems, 200);
}


if (typeof window !== "undefined" && !window.__STUDENT_PC_ROW_PHONE_3LINE_V45__) {
  window.__STUDENT_PC_ROW_PHONE_3LINE_V45__ = true;

  const arrangeStudentPortal = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText) ||
        /የተማሪ አካዳሚክ ፖርታል/i.test(bodyText) ||
        /INU CHAT BOT/i.test(bodyText);

      // Clean old/duplicate elements
      ["#inu-student-services-group", "#inu-student-welcome-chatbot-banner", "#inu-pc-row-phone-3line-wrap"].forEach((sel) => {
        const list = Array.from(document.querySelectorAll(sel));
        list.slice(1).forEach((n) => n.remove());
      });

      const oldHbs = Array.from(
        document.querySelectorAll(
          "#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn, #inu-single-3line-menu, #inu-working-3line-btn"
        )
      );
      oldHbs.forEach((b) => b.remove());

      let styleEl = document.getElementById("inu-v45-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v45-style";
        document.head.appendChild(styleEl);
      }

      const studentCss = isStudentPage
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

          /* Remove every card/box/border/table on student view */
          body > div,
          #root > div,
          main,
          section,
          article,
          main div,
          section div,
          article div,
          [class*="card"],
          [class*="box"],
          [class*="panel"],
          [class*="container"] {
            background: transparent !important;
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }

          table, thead, tbody, tr, th, td {
            display: none !important;
          }
        `
        : "";

      styleEl.textContent = `
        ${studentCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        /* Header 3-line menu button (Phone only) */
        #inu-header-3line-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55);
          background: transparent !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          margin-left: auto;
          flex-shrink: 0;
        }

        /* Student services bar: horizontal row in PC, 3-line toggle in Phone */
        #inu-pc-row-phone-3line-wrap {
          margin: 14px 0;
        }

        #inu-services-3line-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55);
          background: transparent !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          margin-bottom: 8px;
        }

        #inu-services-items-list {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: center;
          gap: 18px;
        }

        .inu-service-flat-link {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 4px 2px !important;
          color: #e0f2fe !important;
          font-size: 14px !important;
          font-weight: 600 !important;
          cursor: pointer;
          text-decoration: none;
          white-space: nowrap;
        }
        .inu-service-flat-link:hover {
          color: #38bdf8 !important;
          text-decoration: underline;
        }

        #inu-student-welcome-chatbot-banner {
          margin: 8px 0 12px;
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          /* In Phone: Header shows ONLY 3-line menu button (until toggled) */
          header > *:not(#inu-header-3line-btn):not(.inu-header-nav-open) {
            display: none !important;
          }

          #inu-header-3line-btn {
            display: inline-flex !important;
          }

          .inu-header-nav-open {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
            gap: 8px !important;
            padding-top: 8px !important;
          }

          /* In Phone: 5 student actions collapse into 3-line menu */
          #inu-services-3line-btn {
            display: inline-flex !important;
          }

          #inu-services-items-list:not(.inu-services-open) {
            display: none !important;
          }

          #inu-services-items-list.inu-services-open {
            display: flex !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 10px !important;
          }
        }
      `;

      // 1. Setup Header 3-line button for Phone
      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-header-3line-btn")) {
        const hBtn = document.createElement("button");
        hBtn.id = "inu-header-3line-btn";
        hBtn.type = "button";
        hBtn.setAttribute("aria-label", "Header Menu");
        hBtn.innerHTML = "&#9776;";

        hBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          Array.from(header.children).forEach((child) => {
            if (child !== hBtn) {
              child.classList.toggle("inu-header-nav-open");
            }
          });
        });

        header.appendChild(hBtn);
      }

      if (!isStudentPage) return;

      // Hide "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)"
      Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span")).forEach((el) => {
        const t = (el.textContent || "").trim();
        if (
          (t === "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)" ||
            /^የተማሪ አካዳሚክ ፖርታል\s*\(Student Dashboard\)$/i.test(t)) &&
          el.children.length <= 1
        ) {
          el.style.setProperty("display", "none", "important");
        }
      });

      // 2. Add "እንኳን ደህና መጡ ወደ INU CHAT BOT" right after student name
      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }

      // 3. Build unified 5-item bar (Horizontal row on PC, 3-line toggle on Phone) & hide duplicates
      if (!document.getElementById("inu-pc-row-phone-3line-wrap")) {
        const itemSpecs = [
          { key: "result", label: "ውጤት ይመልከቱ", regex: /ውጤት\s*ይመልከቱ|view\s*result/i },
          { key: "ai", label: "AI ረዳት", regex: /ai\s*ረዳት|ai\s*chat/i },
          { key: "pwd", label: "የይለፍ ቃል ቀይር", regex: /የይለፍ\s*ቃል\s*ቀይር|change\s*password/i },
          { key: "exam", label: "ኦንላይን ፈተና", regex: /ኦንላይን\s*ፈተና|online\s*exam/i },
          { key: "tg", label: "Telegram Bot (@ethio_uni_hub_1483_bot)", regex: /telegram|1483_bot/i }
        ];

        const wrap = document.createElement("div");
        wrap.id = "inu-pc-row-phone-3line-wrap";

        const sBtn = document.createElement("button");
        sBtn.id = "inu-services-3line-btn";
        sBtn.type = "button";
        sBtn.setAttribute("aria-label", "Student Services Menu");
        sBtn.innerHTML = "&#9776;";

        const list = document.createElement("div");
        list.id = "inu-services-items-list";

        sBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          list.classList.toggle("inu-services-open");
        });

        const allClickables = Array.from(document.querySelectorAll("a, button"));
        itemSpecs.forEach((spec) => {
          const matches = allClickables.filter(
            (el) =>
              !wrap.contains(el) &&
              el.id !== "inu-header-3line-btn" &&
              (spec.regex.test((el.textContent || "").trim()) || spec.regex.test(el.href || ""))
          );

          const primary = matches[0];
          const flatEl = document.createElement(primary && primary.tagName === "A" ? "a" : "button");
          flatEl.className = "inu-service-flat-link";
          flatEl.textContent = spec.label;

          if (primary && primary.tagName === "A" && primary.href) {
            flatEl.href = primary.href;
            flatEl.target = primary.target || "_blank";
            flatEl.rel = "noopener noreferrer";
          } else {
            flatEl.type = "button";
            flatEl.addEventListener("click", () => {
              if (primary) primary.click();
            });
          }

          // Hide original duplicate buttons/links so items don't repeat
          matches.forEach((m) => {
            m.style.setProperty("display", "none", "important");
          });

          list.appendChild(flatEl);
        });

        wrap.appendChild(sBtn);
        wrap.appendChild(list);

        const bannerEl = document.getElementById("inu-student-welcome-chatbot-banner");
        if (bannerEl && bannerEl.parentElement) {
          bannerEl.insertAdjacentElement("afterend", wrap);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", arrangeStudentPortal);
  window.addEventListener("resize", arrangeStudentPortal);
  window.addEventListener("click", () => setTimeout(arrangeStudentPortal, 80), true);
  setTimeout(arrangeStudentPortal, 200);
}


if (typeof window !== "undefined" && !window.__FIX_TRIPLE_RESULT_AND_TABLE_BORDER_V46__) {
  window.__FIX_TRIPLE_RESULT_AND_TABLE_BORDER_V46__ = true;

  const cleanTripleResultAndTableBorder = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:\s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText) ||
        /የተማሪ አካዳሚክ ፖርታል/i.test(bodyText) ||
        /INU CHAT BOT/i.test(bodyText);

      // Remove extra/duplicate generated containers and old hamburger buttons
      ["#inu-student-services-group", "#inu-student-welcome-chatbot-banner", "#inu-pc-row-phone-3line-wrap"].forEach((sel) => {
        const list = Array.from(document.querySelectorAll(sel));
        list.slice(1).forEach((el) => el.remove());
      });

      document
        .querySelectorAll(
          "#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn, #inu-single-3line-menu, #inu-working-3line-btn, #inu-header-3line-btn"
        )
        .forEach((b) => b.remove());

      let styleEl = document.getElementById("inu-v46-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v46-style";
        document.head.appendChild(styleEl);
      }

      const studentNoTableBorderCss = isStudentPage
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

          /* Remove background tables and borders across student page */
          table, thead, tbody, tr, th, td {
            display: none !important;
            border: none !important;
            background: transparent !important;
          }

          body > div,
          #root > div,
          main,
          section,
          article,
          main div,
          section div,
          article div,
          [class*="card"],
          [class*="box"],
          [class*="panel"],
          [class*="container"],
          [class*="table"] {
            background: transparent !important;
            background-color: transparent !important;
            border: none !important;
            border-width: 0 !important;
            outline: none !important;
            box-shadow: none !important;
          }
        `
        : "";

      styleEl.textContent = `
        ${studentNoTableBorderCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        #inu-clean-header-3line {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.5) !important;
          background: transparent !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          margin-left: auto;
          flex-shrink: 0;
        }

        #inu-student-services-row {
          margin: 14px 0;
        }

        #inu-student-services-3line {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.5) !important;
          background: transparent !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          margin-bottom: 8px;
        }

        #inu-student-services-list {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: center;
          gap: 18px;
        }

        .inu-student-action-link {
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 4px 2px !important;
          color: #e0f2fe !important;
          font-size: 14px !important;
          font-weight: 600 !important;
          cursor: pointer;
          text-decoration: none;
          white-space: nowrap;
        }
        .inu-student-action-link:hover {
          color: #38bdf8 !important;
          text-decoration: underline;
        }

        #inu-student-welcome-chatbot-banner {
          margin: 8px 0 12px;
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          header > *:not(#inu-clean-header-3line):not(.inu-hdr-open) {
            display: none !important;
          }
          #inu-clean-header-3line {
            display: inline-flex !important;
          }
          .inu-hdr-open {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
            gap: 8px !important;
            padding-top: 8px !important;
          }
          #inu-student-services-3line {
            display: inline-flex !important;
          }
          #inu-student-services-list:not(.inu-srv-open) {
            display: none !important;
          }
          #inu-student-services-list.inu-srv-open {
            display: flex !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 10px !important;
          }
        }
      `;

      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-clean-header-3line")) {
        const hBtn = document.createElement("button");
        hBtn.id = "inu-clean-header-3line";
        hBtn.type = "button";
        hBtn.setAttribute("aria-label", "Header Menu");
        hBtn.innerHTML = "&#9776;";
        hBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          Array.from(header.children).forEach((ch) => {
            if (ch !== hBtn) ch.classList.toggle("inu-hdr-open");
          });
        });
        header.appendChild(hBtn);
      }

      if (!isStudentPage) return;

      // Physically remove all table elements and strip inline borders/backgrounds
      document.querySelectorAll("table").forEach((tbl) => tbl.remove());
      document.querySelectorAll("main *, section *, article *").forEach((el) => {
        if (el.id === "inu-clean-header-3line" || el.id === "inu-student-services-3line") return;
        el.style.setProperty("border", "none", "important");
        el.style.setProperty("box-shadow", "none", "important");
        if (!el.closest("#inu-clean-header-3line") && !el.closest("#inu-student-services-3line")) {
          el.style.setProperty("background-color", "transparent", "important");
        }
      });

      // Hide "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)"
      Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span")).forEach((el) => {
        const t = (el.textContent || "").trim();
        if (
          (t === "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)" ||
            /^የተማሪ አካዳሚክ ፖርታል\s*\(Student Dashboard\)$/i.test(t)) &&
          el.children.length <= 1
        ) {
          el.style.setProperty("display", "none", "important");
        }
      });

      // Welcome chatbot line after student name
      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }

      // Deduplicate and mount the 5 items once (3x duplicate "ውጤት ይመልከቱ" eliminated)
      if (!document.getElementById("inu-student-services-row")) {
        const specs = [
          { label: "ውጤት ይመልከቱ", regex: /ውጤት\s*ይመልከቱ|view\s*result/i },
          { label: "AI ረዳት", regex: /ai\s*ረዳት|ai\s*chat/i },
          { label: "የይለፍ ቃል ቀይር", regex: /የይለፍ\s*ቃል\s*ቀይር|change\s*password/i },
          { label: "ኦንላይን ፈተና", regex: /ኦንላይን\s*ፈተና|online\s*exam/i },
          { label: "Telegram Bot (@ethio_uni_hub_1483_bot)", regex: /telegram|1483_bot/i }
        ];

        const wrap = document.createElement("div");
        wrap.id = "inu-student-services-row";

        const sBtn = document.createElement("button");
        sBtn.id = "inu-student-services-3line";
        sBtn.type = "button";
        sBtn.setAttribute("aria-label", "Student Menu");
        sBtn.innerHTML = "&#9776;";

        const list = document.createElement("div");
        list.id = "inu-student-services-list";

        sBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          list.classList.toggle("inu-srv-open");
        });

        const clickables = Array.from(document.querySelectorAll("a, button"));
        specs.forEach((sp) => {
          const foundAll = clickables.filter(
            (el) =>
              !wrap.contains(el) &&
              el.id !== "inu-clean-header-3line" &&
              (sp.regex.test((el.textContent || "").trim()) || sp.regex.test(el.href || ""))
          );

          const first = foundAll[0];
          const actionNode = document.createElement(first && first.tagName === "A" ? "a" : "button");
          actionNode.className = "inu-student-action-link";
          actionNode.textContent = sp.label;

          if (first && first.tagName === "A" && first.href) {
            actionNode.href = first.href;
            actionNode.target = first.target || "_blank";
            actionNode.rel = "noopener noreferrer";
          } else {
            actionNode.type = "button";
            actionNode.addEventListener("click", () => {
              if (first) first.click();
            });
          }

          // Remove duplicate occurrences of the same item so "ውጤት ይመልከቱ" never repeats 3 times
          foundAll.forEach((orig) => {
            orig.remove();
          });

          list.appendChild(actionNode);
        });

        wrap.appendChild(sBtn);
        wrap.appendChild(list);

        const bannerEl = document.getElementById("inu-student-welcome-chatbot-banner");
        if (bannerEl && bannerEl.parentElement) {
          bannerEl.insertAdjacentElement("afterend", wrap);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", cleanTripleResultAndTableBorder);
  window.addEventListener("resize", cleanTripleResultAndTableBorder);
  window.addEventListener("click", () => setTimeout(cleanTripleResultAndTableBorder, 80), true);
  setTimeout(cleanTripleResultAndTableBorder, 200);
}


if (typeof window !== "undefined" && !window.__DEDUP_PER_MENU_BG_HOVER_V47__) {
  window.__DEDUP_PER_MENU_BG_HOVER_V47__ = true;

  const applyPerMenuColorsAndDedup = () => {
    try {
      const bodyText = (document.body && document.body.innerText) || "";
      const isStudentPage =
        /ROLE:s*STUDENT/i.test(bodyText) ||
        /Student Dashboard/i.test(bodyText) ||
        /የተማሪ ዳሽቦርድ/i.test(bodyText) ||
        /STUDENT PORTAL/i.test(bodyText) ||
        /የተማሪ አካዳሚክ ፖርታል/i.test(bodyText) ||
        /INU CHAT BOT/i.test(bodyText);

      // Clean old/duplicate containers & extra hamburger buttons
      ["#inu-student-services-group", "#inu-student-welcome-chatbot-banner", "#inu-student-services-row"].forEach((sel) => {
        const list = Array.from(document.querySelectorAll(sel));
        list.slice(1).forEach((el) => el.remove());
      });

      document
        .querySelectorAll(
          "#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn, #inu-single-3line-menu, #inu-working-3line-btn, #inu-header-3line-btn"
        )
        .forEach((b) => b.remove());

      let styleEl = document.getElementById("inu-v47-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v47-style";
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

          table, thead, tbody, tr, th, td {
            display: none !important;
          }

          main > div, section > div, article > div {
            background: transparent !important;
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }
        `
        : "";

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

        #inu-clean-header-3line {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55) !important;
          background: rgba(15, 23, 42, 0.85) !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          margin-left: auto;
          flex-shrink: 0;
        }
        #inu-clean-header-3line:hover {
          background: rgba(2, 132, 199, 0.9) !important;
        }

        #inu-student-services-row {
          margin: 14px 0;
        }

        #inu-student-services-3line {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55) !important;
          background: rgba(15, 23, 42, 0.85) !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          margin-bottom: 8px;
        }
        #inu-student-services-3line:hover {
          background: rgba(2, 132, 199, 0.9) !important;
        }

        #inu-student-services-list {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }

        .inu-menu-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 14px !important;
          border-radius: 8px !important;
          font-size: 13px !important;
          font-weight: 700 !important;
          color: #ffffff !important;
          text-decoration: none !important;
          cursor: pointer;
          transition: background-color 0.2s ease, transform 0.15s ease !important;
          border: 1px solid rgba(255, 255, 255, 0.16) !important;
        }
        .inu-menu-pill:hover {
          transform: translateY(-1px);
        }

        .inu-menu-result {
          background-color: #0369a1 !important;
        }
        .inu-menu-result:hover {
          background-color: #0284c7 !important;
        }

        .inu-menu-ai {
          background-color: #0f766e !important;
        }
        .inu-menu-ai:hover {
          background-color: #0d9488 !important;
        }

        .inu-menu-pwd {
          background-color: #b45309 !important;
        }
        .inu-menu-pwd:hover {
          background-color: #d97706 !important;
        }

        .inu-menu-exam {
          background-color: #4338ca !important;
        }
        .inu-menu-exam:hover {
          background-color: #4f46e5 !important;
        }

        .inu-menu-tg {
          background-color: #1d4ed8 !important;
        }
        .inu-menu-tg:hover {
          background-color: #2563eb !important;
        }

        #inu-student-welcome-chatbot-banner {
          margin: 8px 0 12px;
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          header > *:not(#inu-clean-header-3line):not(.inu-hdr-open) {
            display: none !important;
          }
          #inu-clean-header-3line {
            display: inline-flex !important;
          }
          .inu-hdr-open {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
            gap: 8px !important;
            padding-top: 8px !important;
          }
          #inu-student-services-3line {
            display: inline-flex !important;
          }
          #inu-student-services-list:not(.inu-srv-open) {
            display: none !important;
          }
          #inu-student-services-list.inu-srv-open {
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 8px !important;
          }
        }
      `;

      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-clean-header-3line")) {
        const hBtn = document.createElement("button");
        hBtn.id = "inu-clean-header-3line";
        hBtn.type = "button";
        hBtn.setAttribute("aria-label", "Header Menu");
        hBtn.innerHTML = "&#9776;";
        hBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          Array.from(header.children).forEach((ch) => {
            if (ch !== hBtn) ch.classList.toggle("inu-hdr-open");
          });
        });
        header.appendChild(hBtn);
      }

      if (!isStudentPage) return;

      document.querySelectorAll("table").forEach((tbl) => tbl.remove());

      // Hide "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)"
      Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span")).forEach((el) => {
        const t = (el.textContent || "").trim();
        if (
          (t === "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)" ||
            /^የተማሪ አካዳሚክ ፖርታልs*(Student Dashboard)$/i.test(t)) &&
          el.children.length <= 1
        ) {
          el.style.setProperty("display", "none", "important");
        }
      });

      // Welcome banner right after student name
      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const allNodes = Array.from(document.querySelectorAll("h1, h2, h3, p, div"));
        const studentNameEl = allNodes.find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(banner, mainEl.firstChild);
        }
      }

      // Build clean deduplicated menu row with distinct background & hover colors per item
      if (!document.getElementById("inu-student-services-row")) {
        const menuDefs = [
          { label: "ውጤት ይመልከቱ", cls: "inu-menu-result", regex: /ውጤትs*ይመልከቱ|views*result/i },
          { label: "AI ረዳት", cls: "inu-menu-ai", regex: /ais*ረዳት|ais*chat/i },
          { label: "የይለፍ ቃል ቀይር", cls: "inu-menu-pwd", regex: /የይለፍs*ቃልs*ቀይር|changes*password/i },
          { label: "ኦንላይን ፈተና", cls: "inu-menu-exam", regex: /ኦንላይንs*ፈተና|onlines*exam/i },
          { label: "Telegram Bot (@ethio_uni_hub_1483_bot)", cls: "inu-menu-tg", regex: /telegram|1483_bot/i }
        ];

        const wrap = document.createElement("div");
        wrap.id = "inu-student-services-row";

        const sBtn = document.createElement("button");
        sBtn.id = "inu-student-services-3line";
        sBtn.type = "button";
        sBtn.setAttribute("aria-label", "Student Menu");
        sBtn.innerHTML = "&#9776;";

        const list = document.createElement("div");
        list.id = "inu-student-services-list";

        sBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          list.classList.toggle("inu-srv-open");
        });

        const allClickables = Array.from(document.querySelectorAll("a, button"));
        menuDefs.forEach((def) => {
          const matched = allClickables.filter(
            (el) =>
              !wrap.contains(el) &&
              el.id !== "inu-clean-header-3line" &&
              (def.regex.test((el.textContent || "").trim()) || def.regex.test(el.href || ""))
          );

          const first = matched[0];
          const itemEl = document.createElement(first && first.tagName === "A" ? "a" : "button");
          itemEl.className = "inu-menu-pill " + def.cls;
          itemEl.textContent = def.label;

          if (first && first.tagName === "A" && first.href) {
            itemEl.href = first.href;
            itemEl.target = first.target || "_blank";
            itemEl.rel = "noopener noreferrer";
          } else {
            itemEl.type = "button";
            itemEl.addEventListener("click", () => {
              if (first) first.click();
            });
          }

          // Remove all original/duplicate copies so nothing repeats
          matched.forEach((m) => m.remove());
          list.appendChild(itemEl);
        });

        // Also remove any leftover standalone repeated text nodes matching "ውጤት ይመልከቱ"
        Array.from(document.querySelectorAll("main a, main button, main div, main span, main p")).forEach((node) => {
          if (wrap.contains(node)) return;
          const txt = (node.textContent || "").trim();
          if (txt === "ውጤት ይመልከቱ" && node.children.length === 0) {
            node.remove();
          }
        });

        wrap.appendChild(sBtn);
        wrap.appendChild(list);

        const bannerEl = document.getElementById("inu-student-welcome-chatbot-banner");
        if (bannerEl && bannerEl.parentElement) {
          bannerEl.insertAdjacentElement("afterend", wrap);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", applyPerMenuColorsAndDedup);
  window.addEventListener("resize", applyPerMenuColorsAndDedup);
  window.addEventListener("click", () => setTimeout(applyPerMenuColorsAndDedup, 80), true);
  setTimeout(applyPerMenuColorsAndDedup, 200);
}

// UNIFIED_NIFIED_NARROW_WIDE_STUDENT_V48
if (typeof window !== "undefined" && !window.__UNIFIED_NARROW_WIDE_STUDENT_V48__) {
  window.__UNIFIED_NARROW_WIDE_STUDENT_V48__ = true;

  const isStudentContext = () => {
    const t = (document.body && document.body.innerText) || "";
    return (
      /ROLE:s*STUDENT/i.test(t) ||
      /Student Academic Portal/i.test(t) ||
      /Student Dashboard/i.test(t) ||
      /የተማሪ ዳሽቦርድ/i.test(t) ||
      /STUDENT PORTAL/i.test(t) ||
      /የተማሪ አካዳሚክ ፖርታል/i.test(t) ||
      /INU CHAT BOT/i.test(t) ||
      /INU1600702/i.test(t) ||
      /ABRHAM MINALE/i.test(t)
    );
  };

  const syncUnifiedStudentView = () => {
    try {
      const studentActive = isStudentContext();

      // Remove duplicate generated blocks & stale hamburger buttons
      ["#inu-student-services-group", "#inu-student-welcome-chatbot-banner", "#inu-student-services-row"].forEach((sel) => {
        const els = Array.from(document.querySelectorAll(sel));
        els.slice(1).forEach((el) => el.remove());
      });

      document
        .querySelectorAll(
          "#inu-nav-hamburger-btn, #inu-top-3line-btn, #inu-three-line-btn, #inu-single-3line-menu, #inu-working-3line-btn, #inu-header-3line-btn"
        )
        .forEach((b) => b.remove());

      let styleEl = document.getElementById("inu-v48-style");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "inu-v48-style";
        document.head.appendChild(styleEl);
      }

      const studentCss = studentActive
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

          table, thead, tbody, tr, th, td {
            display: none !important;
          }

          main > div, section > div, article > div,
          [class*="card"], [class*="box"], [class*="panel"] {
            background: transparent !important;
            background-color: transparent !important;
            border: none !important;
            box-shadow: none !important;
          }
        `
        : "";

      styleEl.textContent = `
        ${studentCss}
        html, body, #root {
          max-width: 100vw !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        *, *::before, *::after {
          box-sizing: border-box !important;
        }

        #inu-clean-header-3line {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55) !important;
          background: rgba(15, 23, 42, 0.85) !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          margin-left: auto;
          flex-shrink: 0;
        }
        #inu-clean-header-3line:hover {
          background: rgba(2, 132, 199, 0.9) !important;
        }

        #inu-student-services-row {
          margin: 14px 0;
        }

        #inu-student-services-3line {
          display: none;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 6px;
          border: 1px solid rgba(125, 211, 252, 0.55) !important;
          background: rgba(15, 23, 42, 0.85) !important;
          color: #f8fafc;
          font-size: 21px;
          cursor: pointer;
          margin-bottom: 8px;
        }
        #inu-student-services-3line:hover {
          background: rgba(2, 132, 199, 0.9) !important;
        }

        #inu-student-services-list {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }

        .inu-menu-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 14px !important;
          border-radius: 8px !important;
          font-size: 13px !important;
          font-weight: 700 !important;
          color: #ffffff !important;
          text-decoration: none !important;
          cursor: pointer;
          transition: background-color 0.2s ease, transform 0.15s ease !important;
          border: 1px solid rgba(255, 255, 255, 0.18) !important;
        }
        .inu-menu-pill:hover {
          transform: translateY(-1px);
        }

        .inu-menu-result {
          background-color: #0369a1 !important;
        }
        .inu-menu-result:hover {
          background-color: #0284c7 !important;
        }

        .inu-menu-ai {
          background-color: #0f766e !important;
        }
        .inu-menu-ai:hover {
          background-color: #0d9488 !important;
        }

        .inu-menu-pwd {
          background-color: #b45309 !important;
        }
        .inu-menu-pwd:hover {
          background-color: #d97706 !important;
        }

        .inu-menu-exam {
          background-color: #4338ca !important;
        }
        .inu-menu-exam:hover {
          background-color: #4f46e5 !important;
        }

        .inu-menu-tg {
          background-color: #1d4ed8 !important;
        }
        .inu-menu-tg:hover {
          background-color: #2563eb !important;
        }

        #inu-student-welcome-chatbot-banner {
          margin: 8px 0 12px;
          color: #e0f2fe;
          font-weight: 700;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          header > *:not(#inu-clean-header-3line):not(.inu-hdr-open) {
            display: none !important;
          }
          #inu-clean-header-3line {
            display: inline-flex !important;
          }
          .inu-hdr-open {
            display: flex !important;
            flex-direction: column !important;
            width: 100% !important;
            gap: 8px !important;
            padding-top: 8px !important;
          }
          #inu-student-services-3line {
            display: inline-flex !important;
          }
          #inu-student-services-list:not(.inu-srv-open) {
            display: none !important;
          }
          #inu-student-services-list.inu-srv-open {
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 8px !important;
          }
        }
      `;

      const header = document.querySelector("header") || document.querySelector("nav")?.parentElement;
      if (header && !document.getElementById("inu-clean-header-3line")) {
        const hBtn = document.createElement("button");
        hBtn.id = "inu-clean-header-3line";
        hBtn.type = "button";
        hBtn.setAttribute("aria-label", "Header Menu");
        hBtn.innerHTML = "&#9776;";
        hBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          Array.from(header.children).forEach((ch) => {
            if (ch !== hBtn) ch.classList.toggle("inu-hdr-open");
          });
        });
        header.appendChild(hBtn);
      }

      if (!studentActive) return;

      document.querySelectorAll("table").forEach((tbl) => tbl.remove());

      // Remove old English/legacy duplicate action buttons outside our unified row
      if (!document.getElementById("inu-student-services-row")) {
        const menuDefs = [
          { label: "ውጤት ይመልከቱ", cls: "inu-menu-result", regex: /ውጤትs*ይመልከቱ|views*results?/i },
          { label: "AI ረዳት", cls: "inu-menu-ai", regex: /ais*ረዳት|ais*chat|campuss*ai/i },
          { label: "የይለፍ ቃል ቀይር", cls: "inu-menu-pwd", regex: /የይለፍs*ቃልs*ቀይር|changes*password/i },
          { label: "ኦንላይን ፈተና", cls: "inu-menu-exam", regex: /ኦንላይንs*ፈተና|onlines*exams?/i },
          { label: "Telegram Bot (@ethio_uni_hub_1483_bot)", cls: "inu-menu-tg", regex: /telegram|1483_bot/i }
        ];

        const wrap = document.createElement("div");
        wrap.id = "inu-student-services-row";

        const sBtn = document.createElement("button");
        sBtn.id = "inu-student-services-3line";
        sBtn.type = "button";
        sBtn.setAttribute("aria-label", "Student Menu");
        sBtn.innerHTML = "&#9776;";

        const list = document.createElement("div");
        list.id = "inu-student-services-list";

        sBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          list.classList.toggle("inu-srv-open");
        });

        const allClickables = Array.from(document.querySelectorAll("a, button"));
        menuDefs.forEach((def) => {
          const matched = allClickables.filter(
            (el) =>
              !wrap.contains(el) &&
              el.id !== "inu-clean-header-3line" &&
              (def.regex.test((el.textContent || "").trim()) || def.regex.test(el.href || ""))
          );

          const first = matched[0];
          const itemEl = document.createElement(first && first.tagName === "A" ? "a" : "button");
          itemEl.className = "inu-menu-pill " + def.cls;
          itemEl.textContent = def.label;

          if (first && first.tagName === "A" && first.href) {
            itemEl.href = first.href;
            itemEl.target = first.target || "_blank";
            itemEl.rel = "noopener noreferrer";
          } else {
            itemEl.type = "button";
            itemEl.addEventListener("click", () => {
              if (first) first.click();
            });
          }

          matched.forEach((m) => m.remove());
          list.appendChild(itemEl);
        });

        // Remove any leftover duplicate labels
        Array.from(document.querySelectorAll("main a, main button, main div, main span, main p")).forEach((node) => {
          if (wrap.contains(node)) return;
          const txt = (node.textContent || "").trim();
          if (
            (txt === "ውጤት ይመልከቱ" ||
              txt === "View Results" ||
              txt === "Online Exams" ||
              txt === "Campus AI" ||
              txt === "Change Password") &&
            node.children.length === 0
          ) {
            node.remove();
          }
        });

        wrap.appendChild(sBtn);
        wrap.appendChild(list);

        const targetAnchor =
          document.getElementById("inu-student-welcome-chatbot-banner") ||
          Array.from(document.querySelectorAll("h1, h2, h3, p, div")).find((el) =>
            /ABRHAM MINALE|INU1600702/i.test(el.textContent || "")
          );

        if (targetAnchor && targetAnchor.parentElement) {
          targetAnchor.parentElement.insertAdjacentElement("afterend", wrap);
        } else {
          const mainEl = document.querySelector("main") || document.body;
          mainEl.insertBefore(wrap, mainEl.firstChild);
        }
      }

      if (!document.getElementById("inu-student-welcome-chatbot-banner")) {
        const banner = document.createElement("div");
        banner.id = "inu-student-welcome-chatbot-banner";
        banner.textContent = "እንኳን ደህና መጡ ወደ INU CHAT BOT";

        const studentNameEl = Array.from(document.querySelectorAll("h1, h2, h3, p, div")).find(
          (el) => /ABRHAM MINALE|INU1600702/i.test(el.textContent || "") && el.children.length === 0
        );

        if (studentNameEl && studentNameEl.parentElement) {
          studentNameEl.parentElement.insertAdjacentElement("afterend", banner);
        }
      }
    } catch (_) {}
  };

  window.addEventListener("load", syncUnifiedStudentView);
  window.addEventListener("resize", syncUnifiedStudentView);
  window.addEventListener("click", () => setTimeout(syncUnifiedStudentView, 80), true);
  setInterval(syncUnifiedStudentView, 700);
}

