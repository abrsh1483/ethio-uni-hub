
if (typeof window !== 'undefined' && !window.__INU_DIRECT_CRASH_SHIELD__) {
  window.__INU_DIRECT_CRASH_SHIELD__ = true;
  const showCrash = (title, detail) => {
    try {
      const target = document.getElementById('root') || document.body;
      if (!target) return;
      target.innerHTML =
        '<div style="padding:24px;background:#071929;color:#f8fafc;min-height:100vh;font-family:sans-serif">' +
        '<h2 style="margin-top:0;color:#38bdf8">' + title + '</h2>' +
        '<pre style="white-space:pre-wrap;background:#0b1f3a;padding:14px;border-radius:10px;color:#fca5a5;border:1px solid #1e3a5f">' +
        String(detail || '') +
        '</pre>' +
        '<button onclick="localStorage.clear();sessionStorage.clear();location.href='/'" ' +
        'style="padding:10px 18px;background:#0284c7;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:bold">' +
        'Storage ????? ????? ???</button></div>';
    } catch (_) {}
  };
  window.addEventListener('error', (ev) => {
    const msg = (ev && (ev.message || (ev.error && ev.error.message))) || 'Runtime error';
    const loc = ev && ev.filename ? ('\nFile: ' + ev.filename + ':' + ev.lineno + ':' + ev.colno) : '';
    const st = ev && ev.error && ev.error.stack ? ('\n' + ev.error.stack) : '';
    showCrash('????? ???? (Runtime Error)', msg + loc + st);
  });
  window.addEventListener('unhandledrejection', (ev) => {
    const reason = ev && ev.reason ? (ev.reason.stack || ev.reason.message || String(ev.reason)) : 'Unhandled promise rejection';
    showCrash('????? Promise ????', reason);
  });
}






import React from 'react';
/* INU_SAFE_LOGIN_GUARD_V2 */
if (typeof window !== "undefined") {
  window.addEventListener("error", function (e) { console.warn("Runtime error caught:", e && e.message); });
  window.addEventListener("unhandledrejection", function (e) { console.warn("Unhandled promise rejection:", e && e.reason); });
}
import { useCallback, useEffect, useState } from "react";
import "./index.css";
import AdminDashboard from "./AdminDashboard";
import DeanDashboard from "./DeanDashboard";
import HeadDashboard from "./HeadDashboard";
import TeacherDashboard from "./TeacherDashboard";
import StaffDashboard from "./StaffDashboard";
import StudentDashboard from "./StudentDashboard";

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

const LOGO_SRC = String(import.meta.env.VITE_INU_LOGO_URL || "/injibara-logo.jpg");

const COLLEGES = [
  "የግብርና፣ ምግብ፣ የአየር ንብረት እና ሳይንስ ኮሌጅ (College of Agriculture, Food, Climate and Science)",
  "የኢንጂነሪንግ እና ቴክኖሎጂ ኮሌጅ (College of Engineering and Technology - ኮምፒውተር ሳይንስ እና ኢንፎርሜሽን ቴክኖሎጂን ጨምሮ)",
  "የቢዝነስ እና ኢኮኖሚክስ ኮሌጅ (College of Business and Economics)",
  "የተፈጥሮ እና ቀመር ሳይንስ ኮሌጅ (College of Natural and Computational Sciences)",
  "የማህበራዊ ሳይንስ እና ስነ-ሰብ ኮሌጅ (College of Social Sciences and Humanities)",
  "የትምህርት እና ባህሪ ጥናት ኮሌጅ (College of Education and Behavioral Studies)",
  "የህግ ትምህርት ቤት (School of Law) እና የጤና ሳይንስ ኮሌጅ",
];

const CAMPUS_BUILDINGS = [
  {
    name: "ዋናው በር (Main Gate)",
    detail:
      "በአዲስ አበባ - ባህር ዳር ዋናው አስፋልት መንገድ ፊት ለፊት ይገኛል። የጥበቃ ቢሮ እና የእንግዳ መቀበያ እዚህ አሉ።",
  },
  {
    name: "የአስተዳደር ህንጻ (Admin Building)",
    detail:
      "ከዋናው በር እንደገቡ በቀጥታ ፊት ለፊት የሚገኝ ትልቅ ህንጻ ሲሆን፣ የፕሬዝዳንት ቢሮ፣ የሬጅስትራር (Registrar) ዋና ቢሮ እና የፋይናንስ ክፍሎችን ይይዛል።",
  },
  {
    name: "የመማሪያ ክፍሎች (Academic Blocks)",
    detail:
      "ከአስተዳደር ህንጻው በስተግራ እና በስተቀኝ ተከታትለው የተገነቡ ባለ 3 እና ባለ 4 ፎቅ ህንጻዎች (Block 01 - Block 20+) ናቸው። የኮሌጅ ዲኖች እና የትምህርት ክፍል ቢሮዎች እዚሁ ይገኛሉ።",
  },
  {
    name: "ቤተ-መጻሕፍት (Main Library)",
    detail:
      "በመማሪያ ክፍሎቹ መካከል ለተማሪዎች ቅርብ በሆነ ቦታ የሚገኝ ሲሆን፣ የንባብ አዳራሾች እና የዲጂታል ላይብረሪ (E-Library) አገልግሎት ይሰጣል።",
  },
  {
    name: "የተማሪዎች መመገቢያ (Students' Cafeteria)",
    detail:
      "በግቢው መካከለኛ ክፍል (በመማሪያ ክፍሎች እና በዶርሚተሪዎች መካከል) የሚገኝ ሰፊ አዳራሽ ነው።",
  },
  {
    name: "የተማሪዎች መኖሪያ (Dormitories)",
    detail:
      "ከመመገቢያ አዳራሹ ጀርባ ወደ ግቢው የኋላ/ላይኛው ክፍል ሲወጡ ይገኛሉ። የወንዶች እና የሴቶች መኖሪያ ህንጻዎች በተለያየ አጥር/ቀጠና የተከፈሉ ናቸው።",
  },
  {
    name: "የተማሪዎች ክሊኒክ (Student Clinic)",
    detail:
      "ከተማሪዎች መኖሪያ ህንጻዎች (ዶርም) አቅራቢያ የሚገኝ ሲሆን፣ ለተማሪዎች የ24 ሰዓት የመጀመሪያ ደረጃ ህክምና አገልግሎት ይሰጣል።",
  },
  {
    name: "መሰብሰቢያ አዳራሽ (Graduation / Multipurpose Hall)",
    detail: "በግቢው ፊት ለፊት አካባቢ የሚገኝ ትልቅ የስብሰባ እና የምረቃ አዳራሽ ነው።",
  },
];

const STUDENT_RULES = [
  {
    title: "1. መታወቂያ እና መግቢያ/መውጫ",
    points: [
      "ማንኛውም ተማሪ ወደ ግቢ ሲገባም ሆነ በግቢ ውስጥ ሲንቀሳቀስ የዩኒቨርሲቲውን መታወቂያ (ID Card) መያዝ እና ለጥበቃ አካላት ሲጠየቅ ማሳየት አለበት።",
      "የግቢ መግቢያ እና መውጫ ሰዓታትን (በተለይም የምሽት ሰዓት ገደቦችን) ማክበር ግዴታ ነው።",
    ],
  },
  {
    title: "2. የአካዳሚክ ዲሲፕሊን እና ክትትል",
    points: [
      "በትምህርት ክፍለ ጊዜያት ቢያንስ 85% የክፍል ክትትል (Attendance) መኖር አለበት።",
      "በፈተና ወቅት ማጭበርበር (Cheating)፣ የሌላ ሰው ሥራ መኮረጅ (Plagiarism) ወይም ፈተናን ማወክ እስከ ትምህርት መባረር የሚያደርስ ከባድ ቅጣት ያስከትላል።",
    ],
  },
  {
    title: "3. የመኖሪያ ቤት (Dormitory) ህጎች",
    points: [
      "የተመደበበትን ክፍል ንጽህና መጠበቅ እና የመንግሥት ንብረቶችን (አልጋ፣ ፍራሽ፣ መስታወት፣ ቁምሳጥን) በጥንቃቄ መያዝ።",
      "በዶርም ውስጥ ምግብ ማብሰል፣ ከፍተኛ ኃይል የሚጠቀሙ የኤሌክትሪክ ዕቃዎችን (ማሞቂያ/Stove) መጠቀም እና ድምፅ በመጨመር ሌሎችን ማወክ የተከለከለ ነው።",
      "ያለ ፈቃድ ክፍል መቀየር ወይም የውጭ ሰው (እንግዳ) ወደ መኝታ ክፍል ማስገባት አይፈቀድም።",
    ],
  },
  {
    title: "4. የምግብ አዳራሽ (Cafeteria) አጠቃቀም",
    points: [
      "የምግብ ካርድ (Meal Card) ወይም የዲጂታል መታወቂያ በመጠቀም በተወሰነው ሰዓት ብቻ መመገብ።",
      "የምግብ ዕቃዎችን (ሳህን፣ ማንኪያ፣ ኩባያ) ከካፌ ይዞ መውጣት የተከለከለ ነው።",
    ],
  },
  {
    title: "5. ፍጹም የተከለከሉ ተግባራት",
    points: [
      "በግቢ ውስጥ አልኮል መጠጣት፣ ጫት መቃም፣ ሲጋራ ማጨስ ወይም ማንኛውንም አደንዛዥ ዕፅ ይዞ መገኘት።",
      "ማንኛውንም ዓይነት ስለት ወይም ጦር መሣሪያ ይዞ መግባት።",
      "በብሔር፣ በሃይማኖት፣ በጾታ ወይም በፖለቲካ ልዩነት ምክንያት ግጭት መቀስቀስ፣ መደባደብ ወይም ጥላቻን መንዛት።",
    ],
  },
];

const ROLE_META = {
  student: {
    label: "STUDENT (ተማሪ)",
    desc: "የተማሪ ዳሽቦርድ — ኮርሶችን መመዝገብ፣ ፈተና መውሰድ፣ ውጤት እና ማስታወቂያ ማየት",
    accent: "#0284c7",
  },
  teacher: {
    label: "TEACHER (መምህር)",
    desc: "የመምህር ዳሽቦርድ — የተመደቡ ኮርሶች፣ ተማሪዎች፣ ፈተና ማዘጋጀት እና ውጤት መመዝገብ",
    accent: "#16a34a",
  },
  head: {
    label: "DEPARTMENT HEAD (የዲፓርትመንት ኃላፊ)",
    desc: "የዲፓርትመንት ኃላፊ ዳሽቦርድ — የዲፓርትመንት ምዝገባዎች፣ የመምህር ምደባ እና አካዳሚክ ክትትል",
    accent: "#9333ea",
  },
  dean: {
    label: "DEAN (የኮሌጅ ዲን)",
    desc: "የኮሌጅ ዲን ዳሽቦርድ — የኮሌጅ/ፋኩልቲ ሪፖርቶች፣ ማጽደቂያዎች እና አጠቃላይ ሂደት",
    accent: "#d97706",
  },
  staff: {
    label: "STAFF / REGISTRAR (ሬጅስትራር / ሰራተኛ)",
    desc: "የሬጅስትራር ዳሽቦርድ — የተማሪ መረጃዎች፣ የምዝገባ መርሃ ግብር እና ማረጋገጫ",
    accent: "#0d9488",
  },
  admin: {
    label: "ADMIN (ሲስተም አስተዳዳሪ)",
    desc: "የሲስተም አስተዳዳሪ ዳሽቦርድ — የተጠቃሚ መለያዎች፣ ተቋም እና የስርዓት ቅንብሮች",
    accent: "#dc2626",
  },
};

function normalizeRole(roleVal) {
  const r = String(roleVal || "").trim().toLowerCase();
  if (r === "department_head" || r === "dept_head") return "head";
  if (r === "instructor" || r === "lecturer") return "teacher";
  if (r === "registrar" || r === "registrar_staff") return "staff";
  if (r === "college_dean") return "dean";
  if (r === "system_admin" || r === "administrator") return "admin";
  return r;
}

function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

async function safeSetStorage(key, val) {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // ignore storage restriction
  }
}

async function safeRemoveStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage restriction
  }
}


async function getInitialRoleFromPath() {
  if (typeof window === "undefined") return "student";
  const p = (window.location.pathname || "").toLowerCase();
  if (p.includes("/staff") || p.includes("/authority") || p.includes("/admin")) return "staff";
  return "student";
}
async function getInitialPageFromPath() {
  if (typeof window === "undefined") return "home";
  const p = (window.location.pathname || "").toLowerCase();
  if (p.includes("/staff") || p.includes("/authority") || p.includes("/admin") || p.includes("/student") || p.includes("/login")) return "login";
  if (p.includes("/about")) return "about";
  return "home";
}


async function getRouteRole() {
  if (typeof window === "undefined") return "student";
  const path = (window.location.pathname || "").toLowerCase();
  return path.startsWith("/staff") || path.includes("/staff") || path.includes("/authority") ? "staff" : "student";
}
async function navigateToRole(role) {
  if (typeof window === "undefined") return;
  const target = role === "staff" ? "/staff" : "/student";
  if (window.location.pathname !== target) {
    window.history.pushState({}, "", target);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
}


async function resolvePathRole() {
  if (typeof window === "undefined") return "student";
  const p = (window.location.pathname || "").toLowerCase();
  return (p === "/staff" || p.startsWith("/staff/") || p.includes("/authority")) ? "staff" : "student";
}



function App() {
if (typeof document !== "undefined" && !document.getElementById("inu-login-ring-style")) {
  const st = document.createElement("style");
  st.id = "inu-login-ring-style";
  st.textContent = `
    @keyframes inuRingPulse {
      0%, 100% { box-shadow: 0 0 26px rgba(52, 211, 153, 0.45), inset 0 0 18px rgba(16, 185, 129, 0.25); }
      50% { box-shadow: 0 0 42px rgba(56, 189, 248, 0.55), inset 0 0 28px rgba(52, 211, 153, 0.4); }
    }
    .inu-login-shell {
      width: 100%;
      max-width: 540px;
      margin: 14px auto;
      padding: clamp(20px, 4vw, 32px);
      border-radius: 26px;
      background: linear-gradient(180deg, rgba(6, 78, 59, 0.9) 0%, rgba(2, 44, 34, 0.96) 100%);
      border: 1px solid rgba(110, 231, 183, 0.32);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.48);
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

.inu-top-navbar-fixed {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  z-index: 99999 !important;
  background: #081426 !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.45) !important;
}

    .inu-login-ring {
      width: 215px;
      height: 215px;
      margin: 0 auto;
      border-radius: 999px;
      padding: 16px;
      background: radial-gradient(circle at center, rgba(6, 95, 70, 0.65) 0%, rgba(2, 44, 34, 0.9) 75%);
      border: 3px solid rgba(52, 211, 153, 0.85);
      animation: inuRingPulse 3.4s ease-in-out infinite;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      text-align: center;
    }
    .inu-login-pill {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      padding: 5px;
      border-radius: 999px;
      background: rgba(2, 44, 34, 0.88);
      border: 1px solid rgba(110, 231, 183, 0.28);
    }
    .inu-login-input {
      width: 100%;
      padding: 13px 16px;
      border-radius: 14px;
      border: 1px solid rgba(110, 231, 183, 0.34);
      background: rgba(2, 44, 34, 0.78);
      color: #ecfdf5;
      font-size: 14.5px;
      outline: none;
      box-sizing: border-box;
    }
    .inu-login-input:focus {
      border-color: #34d399;
      box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.22);
    }

.inu-fixed-header,
header.inu-header,
nav.inu-nav {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  z-index: 1200 !important;
  backdrop-filter: blur(10px);
}
body.inu-has-fixed-header {
  padding-top: 84px !important;
}

  `;
  document.head.appendChild(st);
}
    const syncRole = () => setActiveRoleView(getRouteRole());
    window.addEventListener("popstate", syncRole);
    return () => window.removeEventListener("popstate", syncRole);
    try {
      const parsed = JSON.parse(safeGetStorage("ethio_uni_student") || "null");
      return parsed ? { ...parsed, role: "student" } : null;
    } catch {
      return null;
    }
    try {
      const parsed = JSON.parse(safeGetStorage("ethio_uni_staff") || "null");
      if (!parsed) return null;
      const role = normalizeRole(parsed.role || parsed.user_role || "staff");
      return { ...parsed, role };
    } catch {
      return null;
    }

  // Student login form

  // Staff / Authorities login form
    const onPop = async () => {
      if (getInitialRoleFromPath() === "staff") setStaffRoleInput("staff");
      else setStaffRoleInput("student");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  const getAuthToken = () =>
    safeGetStorage("ethio_uni_token") ||
    safeGetStorage("inu_token") ||
    safeGetStorage("token") ||
    "";
    const token = getAuthToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
void (async () => {


      try {


        const [coursesRes, accRes, studentsRes] = await Promise.all([


          fetch(`${API_BASE}/courses`, { headers }).catch(() => null),


          fetch(`${API_BASE}/staff/authorities`, { headers }).catch(() => null),


          fetch(`${API_BASE}/staff/students`, { headers }).catch(() => null),


        ]);



        if (coursesRes?.ok) {


          const cData = await coursesRes.json().catch(() => ({}));


          setCourses(


            Array.isArray(cData.courses) ? cData.courses : Array.isArray(cData) ? cData : []


          );


        }



        if (accRes?.ok) {


          const aData = await accRes.json().catch(() => ({}));


          setAccounts(


            Array.isArray(aData.accounts) ? aData.accounts : Array.isArray(aData) ? aData : []


          );


        }



        if (studentsRes?.ok) {


          const sData = await studentsRes.json().catch(() => ({}));


          setFreshmen(


            Array.isArray(sData.students) ? sData.students : Array.isArray(sData) ? sData : []


          );


        }


      } catch {


        // ignore partial fetch issues


      }


    })();
    if (studentUser || staffUser) {
      setActivePage("dashboard");
      refreshAllData();
    }
    setDashboardData((prev) => ({
      ...prev,
      metrics: {
        ...(prev.metrics || {}),
        total_students: freshmen.length,
        total_courses: courses.length,
      },
    }));
  async function handleCreateAccount(payload) {
    try {
      const res = await fetch(`${API_BASE}/staff/register-authority`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      alert(data.message || data.error || (res.ok ? "Saved" : "Failed"));
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      alert("Network error while creating account.");
      return false;
    }
  }

  async function handleUpdateAccount(idOrCode, payload) {
    try {
      const res = await fetch(
        `${API_BASE}/staff/authorities/${encodeURIComponent(idOrCode)}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${getAuthToken()}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));
      alert(data.message || data.error || (res.ok ? "Updated" : "Failed"));
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      alert("Network error while updating account.");
      return false;
    }
  }

  async function handleDeleteAccount(idOrCode, code) {
    const target = code || idOrCode;
    if (!window.confirm(`Delete account ${target}?`)) return false;
    try {
      const res = await fetch(
        `${API_BASE}/staff/authorities/${encodeURIComponent(target)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        }
      );
      const data = await res.json().catch(() => ({}));
      alert(data.message || data.error || (res.ok ? "Deleted" : "Failed"));
      if (res.ok) {
        await refreshAllData();
        return true;
      }
      return false;
    } catch {
      alert("Network error while deleting account.");
      return false;
    }
  }

  async function handleToggleGradePermission(nextVisible, nextPrefix) {
    setGovernance((prev) => ({
      ...prev,
      results_visible: nextVisible ? 1 : 0,
      id_prefix: nextPrefix || prev.id_prefix || "IU2026",
    }));
  }

  function openLoginPage(tab = "student") {
    setLoginTab(tab);
    setStudentErr("");
    setStaffErr("");
    setActivePage("login");
  }

  async function handleStudentLogin(e) {
    e.preventDefault();
    setStudentErr("");
    setStudentLoading(true);
    try {
      const res = await fetch(`${API_BASE}/students/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution_student_id: studentIdInput.trim(),
          full_name: studentNameInput.trim() || undefined,
          password: studentPassInput.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStudentErr(
          data.error ||
            data.message ||
            `የመግባት ስህተት (${res.status})። የተማሪ መለያ፣ ስም ወይም የይለፍ ቃል ያረጋግጡ።`
        );
        return;
      }
      if (data.token) {
        safeSetStorage("ethio_uni_token", data.token);
        safeSetStorage("inu_token", data.token);
        safeSetStorage("token", data.token);
      }
      const userObj = {
        ...(data.student || data.user || {}),
        institution_student_id:
          data.student?.institution_student_id ||
          data.user?.institution_student_id ||
          studentIdInput.trim(),
        full_name:
          data.student?.full_name ||
          data.user?.full_name ||
          studentNameInput.trim() ||
          "Student",
        role: "student",
      };
      safeSetStorage("ethio_uni_student", JSON.stringify(userObj));
      safeRemoveStorage("ethio_uni_staff");
      setStaffUser(null);
      setStudentUser(userObj);
      setActivePage("dashboard");
    } catch {
      setStudentErr(
        "ከሰርቨር ጋር መገናኘት አልተቻለም። ሰርቨሩ በመነቃቃት ላይ ሊሆን ይችላል፤ እባክዎ ኢንተርኔትዎን አረጋግጠው እንደገና ይሞክሩ።"
      );
    } finally {
      setStudentLoading(false);
    }
  }

  async function handleStaffLogin(e) {
    e.preventDefault();
    setStaffErr("");
    setStaffLoading(true);
    try {
      const res = await fetch(`${API_BASE}/staff/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staff_code: staffCodeInput.trim(),
          password: staffPassInput.trim(),
          role: staffRoleInput,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStaffErr(
          data.error || data.message || "የሰራተኛ ኮድ ወይም የይለፍ ቃል ትክክል አይደለም።"
        );
        return;
      }
      if (data.token) {
        safeSetStorage("ethio_uni_token", data.token);
        safeSetStorage("inu_token", data.token);
        safeSetStorage("token", data.token);
      }
      const rawStaff = data.staff || data.user || {};
      const resolvedRole = normalizeRole(
        rawStaff.role || rawStaff.user_role || staffRoleInput || "staff"
      );
      const staffObj = {
        ...rawStaff,
        staff_code: rawStaff.staff_code || staffCodeInput.trim(),
        full_name: rawStaff.full_name || "Staff Member",
        role: resolvedRole,
      };
      safeSetStorage("ethio_uni_staff", JSON.stringify(staffObj));
      safeRemoveStorage("ethio_uni_student");
      setStudentUser(null);
      setStaffUser(staffObj);
      setActivePage("dashboard");
    } catch {
      setStaffErr(
        "ከሰርቨር ጋር መገናኘት አልተቻለም። ሰርቨሩ በመነቃቃት ላይ ሊሆን ይችላል፤ እባክዎ ኢንተርኔትዎን አረጋግጠው እንደገና ይሞክሩ።"
      );
    } finally {
      setStaffLoading(false);
    }
  }

  function handleLogout() {
    safeRemoveStorage("ethio_uni_token");
    safeRemoveStorage("inu_token");
    safeRemoveStorage("token");
    safeRemoveStorage("ethio_uni_student");
    safeRemoveStorage("ethio_uni_staff");
    setStudentUser(null);
    setStaffUser(null);
    setActivePage("home");
  }

  const normalizedStaffRole = normalizeRole(
    staffUser?.role || staffUser?.user_role || ""
  );
  const activeRoleKey = studentUser ? "student" : normalizedStaffRole || "staff";
  const activeRoleMeta = ROLE_META[activeRoleKey] || ROLE_META.staff;

  function renderRoleBanner() {
    const displayName = studentUser?.full_name || staffUser?.full_name || "User";
    const displayCode =
      studentUser?.institution_student_id || staffUser?.staff_code || "";
    const displayDept = studentUser?.department || staffUser?.department || "";
  if (typeof document === "undefined") return;
  const styleId = "inu-force-fixed-header-style";
  if (!document.getElementById(styleId)) {
    const st = document.createElement("style");
    st.id = styleId;
    st.textContent = `
      header, nav, [role="navigation"], .inu-fixed-header, .inu-header, .inu-nav {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        width: 100% !important;
        z-index: 2000 !important;
        background: rgba(11, 23, 38, 0.96) !important;
        backdrop-filter: blur(10px);
      }
      body {
        padding-top: 76px !important;
      }

img {
  filter: none !important;
  -webkit-filter: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  max-width: 100% !important;
  height: auto !important;
  object-fit: cover !important;
  object-position: center !important;
  image-rendering: auto !important;
}
.inu-logo-img,
.inu-campus-img,
[class*="highlight"] img,
[class*="campus"] img,
[class*="banner"] img,
[class*="hero"] img {
  filter: none !important;
  -webkit-filter: none !important;
  opacity: 1 !important;
  max-height: 440px !important;
  width: 100% !important;
  object-fit: cover !important;
}

    `;
    document.head.appendChild(st);
  }

  const fixTopBar = () => {
    const candidates = document.querySelectorAll("header, nav, div");
    for (const el of candidates) {
      if (el.closest(".inu-login-shell")) continue;
      const rect = el.getBoundingClientRect();
      const txt = (el.innerText || "").trim();
      if (
        rect.height > 28 &&
        rect.height < 130 &&
        rect.width > 300 &&
        rect.top < 140 &&
        (txt.includes("English") || txt.includes("????") || txt.includes("????") || txt.includes("Login") || txt.includes("???") || txt.includes("Home"))
      ) {
        el.style.position = "fixed";
        el.style.top = "0px";
        el.style.left = "0px";
        el.style.right = "0px";
        el.style.width = "100%";
        el.style.zIndex = "2000";
        el.style.background = el.style.background || "rgba(11, 23, 38, 0.96)";
      }
    }
  };

  fixTopBar();
  window.addEventListener("scroll", fixTopBar, { passive: true });
  return () => window.removeEventListener("scroll", fixTopBar);
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const styleId_2 = "inu-master-live-fix-style";
  let styleEl = document.getElementById(styleId);
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = styleId;
  }
  styleEl.textContent = `
    header, nav, [role="navigation"], .inu-fixed-header, .inu-header, .inu-nav {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      width: 100% !important;
      z-index: 4000 !important;
      overflow: visible !important;
    }
    body {
      padding-top: 72px !important;
    }
    img {
      filter: none !important;
      -webkit-filter: none !important;
      opacity: 1 !important;
      max-width: 100% !important;
    }
  `;
  if (!styleEl.parentNode) document.head.appendChild(styleEl);

  const syncPageState = () => {
    const path = (window.location.pathname || "").toLowerCase();
    const isStaff = path === "/staff" || path.startsWith("/staff/") || path.includes("/authority");

    // Fix Student ID input placeholder and clear sample ID value if set to INU1600000 or INU1600000
    document.querySelectorAll("input").forEach((inp) => {
      const ph = (inp.getAttribute("placeholder") || "").toLowerCase();
      const lbl = (inp.closest("div")?.innerText || "").toLowerCase();
      if (ph.includes("inu") || ph.includes("1600") || ph.includes("id") || lbl.includes("???") || lbl.includes("student")) {
        inp.setAttribute("placeholder", "INU1600000");
        if (inp.value === "INU1600000" || inp.value === "INU1600000") {
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
          if (nativeSetter) {
            nativeSetter.call(inp, "");
            inp.dispatchEvent(new Event("input", { bubbles: true }));
          } else {
            inp.value = "";
          }
        }
      }
    });

    // Keep /student and /staff login shells cleanly separated
    document.querySelectorAll(".inu-login-shell").forEach((shell) => {
      const txt = (shell.innerText || "").toLowerCase();
      const isStaffCard = txt.includes("staff") || txt.includes("????") || txt.includes("????") || txt.includes("authority");
      shell.style.display = isStaff ? (isStaffCard ? "" : "none") : (isStaffCard ? "none" : "");
    });
  };

  syncPageState();
  const timer = setTimeout(syncPageState, 250);
  window.addEventListener("popstate", syncPageState);
  window.addEventListener("scroll", syncPageState, { passive: true });

  return () => {
    clearTimeout(timer);
    window.removeEventListener("popstate", syncPageState);
    window.removeEventListener("scroll", syncPageState);
  };
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const pinTopHeader = () => {
    const all = Array.from(document.querySelectorAll("header, nav, div"));
    let topBar = null;

    for (const el of all) {
      if (el === document.body || el === document.documentElement) continue;
      if (el.closest(".inu-login-shell")) continue;
      const r = el.getBoundingClientRect();
      const txt = (el.innerText || "");
      const hasTopNavWords =
        txt.includes("???") ||
        txt.includes("Home") ||
        txt.includes("?? ???????") ||
        txt.includes("About") ||
        txt.includes("????") ||
        txt.includes("Login") ||
        txt.includes("English") ||
        txt.includes("????");

      if (hasTopNavWords && r.width >= 320 && r.height >= 36 && r.height <= 140 && r.top >= -20 && r.top <= 180) {
        topBar = el;
        break;
      }
    }

    if (topBar) {
      topBar.style.setProperty("position", "fixed", "important");
      topBar.style.setProperty("top", "0px", "important");
      topBar.style.setProperty("left", "0px", "important");
      topBar.style.setProperty("right", "0px", "important");
      topBar.style.setProperty("width", "100%", "important");
      topBar.style.setProperty("z-index", "9999", "important");
      topBar.style.setProperty("background", "#081426", "important");
      topBar.style.setProperty("box-shadow", "0 4px 16px rgba(0, 0, 0, 0.45)", "important");

      // Clear transform/overflow on ancestors that might trap position: fixed
      let parent = topBar.parentElement;
      while (parent && parent !== document.body && parent !== document.documentElement) {
        parent.style.setProperty("transform", "none", "important");
        if (getComputedStyle(parent).overflowX === "hidden" || getComputedStyle(parent).overflowY === "hidden") {
          parent.style.setProperty("overflow", "visible", "important");
        }
        parent = parent.parentElement;
      }

      const h = Math.ceil(topBar.getBoundingClientRect().height) || 72;
      document.body.style.setProperty("padding-top", (h + 12) + "px", "important");
    }
  };

  pinTopHeader();
  const t1 = setTimeout(pinTopHeader, 200);
  const t2 = setTimeout(pinTopHeader, 800);
  window.addEventListener("scroll", pinTopHeader, { passive: true });
  window.addEventListener("resize", pinTopHeader);

  return () => {
    clearTimeout(t1);
    clearTimeout(t2);
    window.removeEventListener("scroll", pinTopHeader);
    window.removeEventListener("resize", pinTopHeader);
  };
  if (typeof document === "undefined" || typeof window === "undefined") return;

  const lockHeader = () => {
    const candidates = Array.from(document.querySelectorAll("header, nav, div"));
    for (const el of candidates) {
      if (el === document.body || el === document.documentElement) continue;
      if (el.closest(".inu-login-shell")) continue;
      const r = el.getBoundingClientRect();
      const txt = el.innerText || "";
      const isTopNav =
        (txt.includes("???") || txt.includes("Home") || txt.includes("?? ???????") || txt.includes("About") || txt.includes("????") || txt.includes("Login") || txt.includes("English") || txt.includes("????")) &&
        r.width >= 300 &&
        r.height >= 36 &&
        r.height <= 150 &&
        r.top <= 200;

      if (isTopNav) {
        el.classList.add("inu-top-navbar-fixed");
        el.style.setProperty("position", "fixed", "important");
        el.style.setProperty("top", "0px", "important");
        el.style.setProperty("left", "0px", "important");
        el.style.setProperty("right", "0px", "important");
        el.style.setProperty("width", "100%", "important");
        el.style.setProperty("z-index", "99999", "important");
        el.style.setProperty("background", "#081426", "important");

        let p = el.parentElement;
        while (p && p !== document.body && p !== document.documentElement) {
          p.style.setProperty("transform", "none", "important");
          p.style.setProperty("overflow", "visible", "important");
          p = p.parentElement;
        }

        const h = Math.ceil(el.getBoundingClientRect().height) || 72;
        document.body.style.setProperty("padding-top", (h + 12) + "px", "important");
        break;
      }
    }
  };

  lockHeader();
  const id = setInterval(lockHeader, 500);
  window.addEventListener("scroll", lockHeader, { passive: true });
  window.addEventListener("resize", lockHeader);

  return () => {
    clearInterval(id);
    window.removeEventListener("scroll", lockHeader);
    window.removeEventListener("resize", lockHeader);
  };
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const target = "\u12a5\u1295\u1240\u1263\u1295 \u12c8\u12f0 \u12a5\u1295\u1305\u1263\u122b \u12e2\u1292\u1268\u122d\u1232\u1272 \u1260\u12f0\u1205\u1293 \u1218\u1321";
  const keys = ["\u1218\u1290\u123b", "Home", "\u1235\u1208 \u12e2\u1292\u1268\u122d\u1232\u1272\u12cd", "About", "\u1218\u130d\u1262\u12eb", "Login", "English", "\u12a0\u121b\u122d\u129b"];

  const syncUi = () => {
    const nodes = Array.from(document.querySelectorAll("header, nav, div"));
    for (const el of nodes) {
      if (el === document.body || el === document.documentElement || el.id === "root") continue;
      if (el.closest(".inu-login-shell")) continue;
      const r = el.getBoundingClientRect();
      const txt = el.innerText || "";
      if (keys.some((k) => txt.includes(k)) && r.width >= 300 && r.height >= 36 && r.height <= 170 && r.top <= 240) {
        el.style.setProperty("position", "fixed", "important");
        el.style.setProperty("top", "0px", "important");
        el.style.setProperty("left", "0px", "important");
        el.style.setProperty("right", "0px", "important");
        el.style.setProperty("width", "100%", "important");
        el.style.setProperty("z-index", "999999", "important");
        el.style.setProperty("background", "#081426", "important");
        let p = el.parentElement;
        while (p && p !== document.body && p !== document.documentElement) {
          p.style.setProperty("transform", "none", "important");
          p.style.setProperty("overflow", "visible", "important");
          p = p.parentElement;
        }
        const h = Math.ceil(el.getBoundingClientRect().height) || 72;
        document.body.style.setProperty("padding-top", (h + 10) + "px", "important");
        break;
      }
    }

    document.querySelectorAll("body *").forEach((el) => {
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") return;
      if (el.children.length === 0 && (el.textContent || "").includes(target)) {
        el.textContent = (el.textContent || "").split(target).join("").trim();
      }
    });

    document.querySelectorAll("input").forEach((inp) => {
      const ph = (inp.getAttribute("placeholder") || "").toLowerCase();
      if (ph.includes("inu") || ph.includes("1600") || ph.includes("id")) {
        inp.setAttribute("placeholder", "INU1600000");
        if (inp.value === "INU1600000") inp.value = "";
      }
    });
  };

  syncUi();
  const iv = setInterval(syncUi, 400);
  window.addEventListener("scroll", syncUi, { passive: true });
  window.addEventListener("resize", syncUi);
  return () => {
    clearInterval(iv);
    window.removeEventListener("scroll", syncUi);
    window.removeEventListener("resize", syncUi);
  };
  return (
      <div
        style={{
          maxWidth: 1160,
          margin: "18px auto 0",
          padding: "14px 18px",
          borderRadius: 12,
          background: "#091e38",
          border: `1px solid ${activeRoleMeta.accent}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <span
            style={{
              background: activeRoleMeta.accent,
              color: "#ffffff",
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 0.4,
            }}
          >
            ROLE: {activeRoleMeta.label}
          </span>
          <div
            style={{
              marginTop: 8,
              fontSize: 15,
              fontWeight: 700,
              color: "#f8fafc",
            }}
          >
            {displayName}
            {displayCode ? ` • ${displayCode}` : ""}
            {displayDept ? ` • ${displayDept}` : ""}
          </div>
          <div style={{ marginTop: 3, fontSize: 13, color: "#cbd5e1" }}>
            {activeRoleMeta.desc}
          </div>
        </div>
      </div>
    );
  }

  function renderRoleDashboard() {
    /* SAFE_RENDER_ROLE_DASHBOARD */
    try {
    if (studentUser) {
      return (
        <StudentDashboardSafe
          user={studentUser}
          student={studentUser}
          studentUser={studentUser}
          actorRole="student"
          governance={governance}
          courses={courses}
          lang={lang}
          onRefresh={refreshAllData}
          onLogout={handleLogout}
        />
      );
    }

    if (!staffUser) return null;

    switch (normalizedStaffRole) {
      case "admin":
        return (
          <AdminDashboard
            staffUser={staffUser}
            actorRole="admin"
            dashboardData={dashboardData}
            governance={governance}
            freshmen={freshmen}
            integrityLogs={integrityLogs}
            courses={courses}
            accounts={accounts}
            lang={lang}
            onCreateAccount={handleCreateAccount}
            onUpdateAccount={handleUpdateAccount}
            onDeleteAccount={handleDeleteAccount}
            onToggleGradePermission={handleToggleGradePermission}
            onRefresh={refreshAllData}
          />
        );
      case "dean":
        return (
          <DeanDashboard
            staffUser={staffUser}
            actorRole="dean"
            dashboardData={dashboardData}
            governance={governance}
            courses={courses}
            accounts={accounts}
            lang={lang}
            onRefresh={refreshAllData}
          />
        );
      case "head":
        return (
          <HeadDashboard
            staffUser={staffUser}
            actorRole="head"
            dashboardData={dashboardData}
            governance={governance}
            freshmen={freshmen}
            courses={courses}
            accounts={accounts}
            lang={lang}
            onRefresh={refreshAllData}
          />
        );
      case "teacher":
        return (
          <TeacherDashboard
            staffUser={staffUser}
            actorRole="teacher"
            dashboardData={dashboardData}
            governance={governance}
            freshmen={freshmen}
            students={freshmen}
            courses={courses}
            lang={lang}
            onRefresh={refreshAllData}
          />
        );
      case "staff":
      default:
        return (
          <StaffDashboard
            staffUser={staffUser}
            actorRole="staff"
            dashboardData={dashboardData}
            governance={governance}
            freshmen={freshmen}
            courses={courses}
            lang={lang}
            onRefresh={refreshAllData}
          />
        );
    }
    } catch (dashErr) {
      console.error('renderRoleDashboard error:', dashErr);
      return (
        <div style={{ padding: 20, background: '#0b1f3a', color: '#f8fafc', borderRadius: 12, border: '1px solid #1e3a5f', margin: 12 }}>
          <h3 style={{ marginTop: 0, color: '#38bdf8' }}>?????? ??? ???? (Dashboard Error)</h3>
          <p style={{ color: '#fca5a5', whiteSpace: 'pre-wrap' }}>{String(dashErr?.message || dashErr)}</p>
        </div>
      );
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#051324",
        color: "#f8fafc",
        textAlign: "left",
      }}
    >
      {/* Top Navigation Bar */}
      <nav
        style={{
          background: "#081d36",
          borderBottom: "1px solid #17355c",
          padding: "12px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          onClick={() => setActivePage("home")}
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          {!logoError ? (
            <img
              src="/injibara-logo.jpg" className="inu-campus-img" onError={(e) => { if (!e.currentTarget.dataset.fb) { e.currentTarget.dataset.fb = "1"; e.currentTarget.src = "/injibara-logo.png.jpg"; } }}
              alt="Injibara University Logo"
              onError={() => setLogoError(true)}
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #38bdf8",
              }}
            />
          ) : (
            <span
              style={{
                background: "#eab308",
                color: "#051324",
                fontWeight: 800,
                padding: "6px 12px",
                borderRadius: 8,
                fontSize: 15,
              }}
            >
              INU
            </span>
          )}
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#fff" }}>
              እንጅባራ ዩኒቨርሲቲ (Injibara University)
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              Explore Your Potential! • አቅምዎን ይፈትሹ!
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {(studentUser || staffUser) && (
            <span
              style={{
                background: activeRoleMeta.accent,
                color: "#fff",
                padding: "6px 10px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {activeRoleKey.toUpperCase()}
            </span>
          )}

          <button
            type="button"
            onClick={() => setActivePage("home")}
            style={navBtnStyle(activePage === "home")}
          >
            መነሻ (Home)
          </button>
          <button
            type="button"
            onClick={() => setActivePage("about")}
            style={navBtnStyle(activePage === "about")}
          >
            ስለ ዩኒቨርሲቲው (About)
          </button>

          {!studentUser && !staffUser ? (
            <button
              type="button"
              onClick={() => openLoginPage("student")}
              style={navBtnStyle(activePage === "login", "#0284c7")}
            >
              መግቢያ (Login)
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setActivePage("dashboard")}
                style={navBtnStyle(activePage === "dashboard", "#16a34a")}
              >
                ዳሽቦርድ (Dashboard)
              </button>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  padding: "8px 14px",
                  borderRadius: 8,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                ውጣ (Logout)
              </button>
            </>
          )}
        </div>
      </nav>

      {/* PAGE 1: HOME */}
      {activePage === "home" && (<div style={{display:"flex",flexDirection:"column",gap:20,width:"100%",maxWidth:960,margin:"0 auto"}}><section style={{...cardStyle,display:"flex",flexDirection:"column",gap:14,background:"linear-gradient(135deg,rgba(6,95,70,0.92),rgba(4,120,87,0.85))",border:"1px solid rgba(110,231,183,0.35)"}}><div style={{display:"flex",flexWrap:"wrap",gap:16,alignItems:"center"}}><img src="/injibara-logo.jpg" alt="Injibara University Logo" className="inu-campus-img" onError={(e) => { if (!e.currentTarget.dataset.fb) { e.currentTarget.dataset.fb = "1"; e.currentTarget.src = "/injibara-logo.png.jpg"; } }} style={{width:88,height:88,borderRadius:16,objectFit:"contain",background:"#fff",padding:5,flexShrink:0}} /><div style={{flex:"1 1 250px",minWidth:0}}><div style={{fontSize:"clamp(18px,2.7vw,27px)",fontWeight:900,color:"#fff",lineHeight:1.2}}>INJIBARA UNIVERSITY</div><div style={{fontSize:"clamp(15px,2.1vw,21px)",fontWeight:800,color:"#fde047",marginTop:4}}>{"እንጅባራ ዩኒቨርሲቲ"}</div><div style={{color:"#ecfdf5",fontSize:"clamp(13px,1.5vw,15px)",marginTop:5}}>{"Explore Your Creative Potentials! • ያለህን እምቅ አቅም ለይተህ ተጠቅም!"}</div></div></div><div className="inu-mq-w"><div className="inu-mq-t">{"እንቋን ወደ እንጅባራ ዩኒቨርሲቲ እንቅስቃሴዎች በደህና መጡ • Explore Your Creative Potentials! • ያለህን እምቅ አቅም ለይተህ ተጠቅም! • Welcome to Injibara University"}</div></div></section><section style={{...cardStyle,display:"flex",flexDirection:"column",gap:16,background:"rgba(6,78,59,0.72)",border:"1px solid rgba(52,211,153,0.3)"}}><div style={{fontSize:"clamp(16px,2vw,20px)",fontWeight:800,color:"#fff"}}>{"የካምፓስ ገጽታ እና ክንውኖች • Campus Highlights"}</div><img src="/311617502_408638004785495_1109849706797077543_n-1.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"አረንጋአዴ የካምፓስ ገጽታ • Lush Green Campus"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"በእንጅባራ ከተማ የሚገኘው ግቢ ለትምህርትና ለምርምር ምፁ የሆነ አረንጋአዴ አካባቢ አለው። / Injibara University offers a serene, green campus built for learning."}</p></div><img src="/cb12.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"ዘመናዊ የትምህርት ሕንጽዎች • Academic Facilities"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ኮሌጅችና ትምህርት ቤቶች የተማሪዎችን እውቀትና ክህሎት ለማሳደግ በዘመናዊ መንገድ ተደራብተዋል። / Modern blocks and green walkways support academic excellence."}</p></div><img src="/doctor.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"የተማሪዎች ሕይወት • Vibrant Student Life"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ተማሪዎች በሰላማዊና በተረጋጋ የግቢ አካባቢ በንቃት ይሳተፋሉ። / Students thrive in an active, welcoming university community."}</p></div><img src="/download.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"አመራር እና ማህበረሰብ • Leadership & Community"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ዩኒቨርሲትው የማህበረሰብ አግልግሎትና ምርምርነ በትኩረት ያከናውነል። / Leadership and partners advance research and community service."}</p></div><img src="/dr-amro-scaled-1-1024x548-1.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"ዓለም አቅፍ ትብቡር • Global Partnership"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ከተለያዩ ተቋማት ከላር የጋራ ፕሮጀቅቶችና የልምድ ልውጥን ያካሃከዱ። / Collaborative initiatives connect INU with global partners."}</p></div><img src="/Dr-Kindie-PhD-1024x683-1.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"አረንጋአዴ የካምፓስ ገጽታ • Lush Green Campus"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"በእንጅባራ ከተማ የሚገኘው ግቢ ለትምህርትና ለምርምር ምፁ የሆነ አረንጋአዴ አካባቢ አለው። / Injibara University offers a serene, green campus built for learning."}</p></div><img src="/INU_Conference_01 (1).png" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"contain",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"ዘመናዊ የትምህርት ሕንጽዎች • Academic Facilities"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ኮሌጅችና ትምህርት ቤቶች የተማሪዎችን እውቀትና ክህሎት ለማሳደግ በዘመናዊ መንገድ ተደራብተዋል። / Modern blocks and green walkways support academic excellence."}</p></div><img src="/INU_Conference_01.png" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"contain",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"የተማሪዎች ሕይወት • Vibrant Student Life"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ተማሪዎች በሰላማዊና በተረጋጋ የግቢ አካባቢ በንቃት ይሳተፋሉ። / Students thrive in an active, welcoming university community."}</p></div><img src="/maxresdefault.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"አመራር እና ማህበረሰብ • Leadership & Community"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ዩኒቨርሲትው የማህበረሰብ አግልግሎትና ምርምርነ በትኩረት ያከናውነል። / Leadership and partners advance research and community service."}</p></div><img src="/photo_2.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"ዓለም አቅፍ ትብቡር • Global Partnership"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ከተለያዩ ተቋማት ከላር የጋራ ፕሮጀቅቶችና የልምድ ልውጥን ያካሃከዱ። / Collaborative initiatives connect INU with global partners."}</p></div><img src="/photo_2026-05-17_19-49-05.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"contain",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"አረንጋአዴ የካምፓስ ገጽታ • Lush Green Campus"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"በእንጅባራ ከተማ የሚገኘው ግቢ ለትምህርትና ለምርምር ምፁ የሆነ አረንጋአዴ አካባቢ አለው። / Injibara University offers a serene, green campus built for learning."}</p></div><img src="/photo_2026-11-24_21-13-43.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"ዘመናዊ የትምህርት ሕንጽዎች • Academic Facilities"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ኮሌጅችና ትምህርት ቤቶች የተማሪዎችን እውቀትና ክህሎት ለማሳደግ በዘመናዊ መንገድ ተደራብተዋል። / Modern blocks and green walkways support academic excellence."}</p></div><img src="/S1-Copy.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"የተማሪዎች ሕይወት • Vibrant Student Life"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ተማሪዎች በሰላማዊና በተረጋጋ የግቢ አካባቢ በንቃት ይሳተፋሉ። / Students thrive in an active, welcoming university community."}</p></div><img src="/Student-Life-2 (1).jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"አመራር እና ማህበረሰብ • Leadership & Community"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ዩኒቨርሲትው የማህበረሰብ አግልግሎትና ምርምርነ በትኩረት ያከናውነል። / Leadership and partners advance research and community service."}</p></div><img src="/Student-Life-2.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /><div style={{padding:"14px 16px",borderRadius:12,background:"rgba(4,120,87,0.38)",border:"1px solid rgba(110,231,183,0.28)"}}><div style={{fontWeight:800,color:"#fde047",marginBottom:5,fontSize:"clamp(14px,1.8vw,16px)"}}>{"ዓለም አቅፍ ትብቡር • Global Partnership"}</div><p style={{color:"#ecfdf5",margin:0,lineHeight:1.6,fontSize:"clamp(13px,1.6vw,14.5px)"}}>{"ከተለያዩ ተቋማት ከላር የጋራ ፕሮጀቅቶችና የልምድ ልውጥን ያካሃከዱ። / Collaborative initiatives connect INU with global partners."}</p></div><img src="/ww-1024x682-1.jpg" alt="Injibara University" className="inu-campus-img" onError={(e) => {const sec=e.currentTarget.closest("div,section");if(sec)e.currentTarget.style.display="none";}} style={{width:"100%",height:"auto",maxHeight:440,objectFit:"cover",background:"#022c22",borderRadius:14,display:"block"}} /></section></div>)}{activePage === "about" && (
        <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 20px" }}>
          <section style={{ ...cardStyle, marginBottom: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: "clamp(18px, 2.4vw, 24px)", fontWeight: 900, color: "#fff" }}>እንጅባራ ዩኒቨርሲቲ — አጠቃላይ መረጃ (About Injibara University)</div>
            <p style={{ color: "#e2e8f0", margin: 0, lineHeight: 1.65, fontSize: "clamp(13.5px, 1.7vw, 15.5px)" }}>እንጅባራ ዩኒቨርሲቲ (Injibara University) በአማራ ብሔራዊ ክልላዊ መንግሥት፣ በአዊ ብሔረሰብ አስተዳደር ዞን ዋና ከተማ በሆነችው እንጅባራ የሚገኝ ከፍተኛ የትምህርት ተቋም ነው። (4ኛ ትውልድ ዩኒቨርሲቲ • በ2007 ዓ.ም የተመሰረተ)</p>
            <p style={{ color: "#facc15", margin: 0, fontWeight: 700, fontSize: "clamp(13.5px, 1.7vw, 15.5px)" }}>መሪ ቃል (Motto)፦ "Explore Your Potential!" (አቅምዎን ይፈትሹ / ይጠቀሙ!)</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 4 }}>
              <div style={{ padding: 14, borderRadius: 12, background: "rgba(15,23,42,0.65)", border: "1px solid rgba(148,163,184,0.2)" }}>
                <div style={{ fontWeight: 800, color: "#38bdf8", marginBottom: 6 }}>የትኩረት መስክ እና ራዕይ</div>
                <p style={{ color: "#cbd5e1", margin: 0, lineHeight: 1.6, fontSize: 14 }}>ዩኒቨርሲቲው የአካባቢውን ሥነ-ምህዳር እና ሀብት መሠረት በማድረግ በግብርና፣ በደን ልማት፣ በቱሪዝም እና በተፈጥሮ ሀብት አያያዝ ዘርፎች የልህቀት ማዕከል የመሆን ራዕይ አለው።</p>
              </div>
              <div style={{ padding: 14, borderRadius: 12, background: "rgba(15,23,42,0.65)", border: "1px solid rgba(148,163,184,0.2)" }}>
                <div style={{ fontWeight: 800, color: "#38bdf8", marginBottom: 6 }}>መገኛ አድራሻ</div>
                <p style={{ color: "#cbd5e1", margin: 0, lineHeight: 1.6, fontSize: 14 }}>በአዲስ አበባ - ባህር ዳር ዋናው አስፋልት መንገድ ዳር (ከእንጅባራ ከተማ መሀል በስተደቡብ አቅጣጫ በግምት 2-3 ኪሎ ሜትር ርቀት ላይ) ይገኛል።</p>
              </div>
              <div style={{ padding: 14, borderRadius: 12, background: "rgba(15,23,42,0.65)", border: "1px solid rgba(148,163,184,0.2)" }}>
                <div style={{ fontWeight: 800, color: "#38bdf8", marginBottom: 6 }}>የመገናኛ አድራሻዎች</div>
                <p style={{ color: "#cbd5e1", margin: 0, lineHeight: 1.65, fontSize: 14 }}>• ፖስታ ሳጥን ቁጥር (P.O. Box): 40, እንጅባራ, ኢትዮጵያ<br />• ድረ-ገጽ (Website): www.inu.edu.et</p>
              </div>
              <div style={{ padding: 14, borderRadius: 12, background: "rgba(15,23,42,0.65)", border: "1px solid rgba(148,163,184,0.2)" }}>
                <div style={{ fontWeight: 800, color: "#38bdf8", marginBottom: 6 }}>ኮሌጆች እና ትምህርት ቤቶች (Colleges & Schools)</div>
                <p style={{ color: "#cbd5e1", margin: 0, lineHeight: 1.7, fontSize: 14 }}>• የግብርና፣ ምግብ፣ የአየር ንብረት እና ሳይንስ ኮሌጅ (College of Agriculture, Food, Climate and Science)<br />• የኢንጂነሪንግ እና ቴክኖሎጂ ኮሌጅ (College of Engineering and Technology - ኮምፒውተር ሳይንስ እና ኢንፎርሜሽን ቴክኖሎጂን ጨምሮ)<br />• የቢዝነስ እና ኢኮኖሚክስ ኮሌጅ (College of Business and Economics)<br />• የተፈጥሮ እና ቀመር ሳይንስ ኮሌጅ (College of Natural and Computational Sciences)<br />• የማህበራዊ ሳይንስ እና ስነ-ሰብ ኮሌጅ (College of Social Sciences and Humanities)<br />• የትምህርት እና ባህሪ ጥናት ኮሌጅ (College of Education and Behavioral Studies)<br />• የህግ ትምህርት ቤት (School of Law) እና የጤና ሳይንስ ኮሌጅ</p>
              </div>
            </div>
          </section>
          <h2
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#fff",
              marginBottom: 6,
            }}
          >
            ስለ እንጅባራ ዩኒቨርሲቲ (About Injibara University)
          </h2>
          <p style={{ color: "#cbd5e1", marginBottom: 24 }}>
            ጠቅላላ መረጃ፣ የተማሪዎች ህግ እና መመሪያዎች እንዲሁም የግቢው ህንጻዎች አቀማመጥ።
          </p>
          <section style={{ ...cardStyle, marginBottom: 24, display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
            <img src="/injibara-logo.jpg" className="inu-campus-img" onError={(e) => { if (!e.currentTarget.dataset.fb) { e.currentTarget.dataset.fb = "1"; e.currentTarget.src = "/injibara-logo.png.jpg"; } }} alt="Injibara University Logo" style={{ width: 108, height: 108, objectFit: "contain", borderRadius: 16, background: "#fff", padding: 6, flexShrink: 0 }} />
            <div style={{ flex: "1 1 280px" }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 6 }}>Injibara University (INU) - Campus Overview & Services</div>
              <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.65, marginBottom: 8 }}>Located in Injibara town, Awi Nationality Zone, Amhara Region, Ethiopia. Supports students with academic programs, library, student cafeteria, campus clinic/health services, dormitories, and digital portal access.</p>
              <a href="https://www.inu.edu.et" target="_blank" rel="noreferrer" style={{ color: "#38bdf8", fontSize: 13, fontWeight: 700, textDecoration: "none" }}>Official Website: https://www.inu.edu.et</a>
            </div>
          </section>

          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>1. ጠቅላላ መረጃ (General Information)</h3>
            <ul
              style={{
                color: "#e2e8f0",
                lineHeight: 1.8,
                fontSize: 15,
                paddingLeft: 20,
              }}
            >
              <li>
                <strong>የተመሰረተበት ዘመን፦</strong> በ2007 ዓ.ም (2015 እ.ኤ.አ.) በኢትዮጵያ
                መንግሥት ከተቋቋሙት 4ኛ ትውልድ (4th Generation) ዩኒቨርሲቲዎች አንዱ
                ሲሆን፣ መደበኛ የመማር ማስተማር ሥራውን በ2010 ዓ.ም ጀምሯል።
              </li>
              <li>
                <strong>መሪ ቃል (Motto)፦</strong> &quot;Explore Your Potential!&quot;
                (አቅምዎን ይፈትሹ / ይጠቀሙ!)
              </li>
              <li>
                <strong>የትኩረት መስክ፦</strong> ዩኒቨርሲቲው የአካባቢውን ሥነ-ምህዳር እና
                ሀብት መሠረት በማድረግ በግብርና፣ በደን ልማት፣ በቱሪዝም እና በተፈጥሮ ሀብት
                አያያዝ ዘርፎች የልህቀት ማዕከል የመሆን ራዕይ አለው።
              </li>
              <li>
                <strong>ኮሌጆች እና ትምህርት ቤቶች፦</strong>
                <ul style={{ marginTop: 6 }}>
                  {COLLEGES.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </li>
            </ul>
          </section>

          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>
              2. የተማሪዎች ህግ እና መመሪያዎች (Students&apos; Code of Conduct)
            </h3>
            <p style={{ color: "#cbd5e1", fontSize: 14, marginBottom: 14 }}>
              በዩኒቨርሲቲው ሴኔት ህግ (Senate Legislation) እና በተማሪዎች አገልግሎት
              ዳይሬክቶሬት መመሪያ መሠረት ተማሪዎች ሊያከብሯቸው የሚገቡ ዋና ዋና ህጎች፦
            </p>
            <div style={{ display: "grid", gap: 14 }}>
              {STUDENT_RULES.map((rule, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "#051324",
                    border: "1px solid #17355c",
                    borderRadius: 10,
                    padding: 14,
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      color: "#facc15",
                      marginBottom: 6,
                    }}
                  >
                    {rule.title}
                  </div>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      color: "#e2e8f0",
                      fontSize: 14,
                      lineHeight: 1.7,
                    }}
                  >
                    {rule.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>
              3. የህንጻዎች አድራሻ እና የግቢው አቀማመጥ (Campus Layout &amp; Buildings)
            </h3>
            <p style={{ color: "#cbd5e1", fontSize: 14, marginBottom: 14 }}>
              እንጅባራ ዩኒቨርሲቲ በአዲስ አበባ - ባህር ዳር ዋናው አስፋልት መንገድ ዳር (ከእንጅባራ
              ከተማ መሀል በስተደቡብ አቅጣጫ በግምት 2-3 ኪሎ ሜትር ርቀት ላይ) ይገኛል። የግቢው
              የውስጥ አደረጃጀት በዋናነት በሚከተሉት ቀጠናዎች የተከፈለ ነው፦
            </p>
            <div style={{ overflowX: "auto" }}>
              <table
                style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
              >
                <thead>
                  <tr style={{ background: "#051324", color: "#facc15" }}>
                    <th style={thStyle}>የህንጻ / ቦታ ስም</th>
                    <th style={thStyle}>የሚገኝበት አቅጣጫ እና ዝርዝር መረጃ</th>
                  </tr>
                </thead>
                <tbody>
                  {CAMPUS_BUILDINGS.map((b, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #17355c" }}>
                      <td
                        style={{
                          ...tdStyle,
                          fontWeight: 700,
                          color: "#fff",
                          width: "30%",
                        }}
                      >
                        {b.name}
                      </td>
                      <td style={{ ...tdStyle, color: "#e2e8f0" }}>{b.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: "1px solid #17355c",
                fontSize: 14,
              }}
            >
              <strong style={{ color: "#facc15" }}>የመገናኛ አድራሻዎች፦</strong>
              <span style={{ marginLeft: 10 }}>
                ፖስታ ሳጥን ቁጥር (P.O. Box): 40, እንጅባራ, ኢትዮጵያ • ድረ-ገጽ
                (Website): www.inu.edu.et
              </span>
            </div>
          </section>
        </main>
      )}

      {/* PAGE 3: LOGIN PAGE */}
      {activePage === "login" && (
        <main
          style={{
            minHeight: "calc(100vh - 68px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "28px 16px",
            background:
              "radial-gradient(circle at top, #0d2a4d 0%, #051324 70%)",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 460,
              background: "linear-gradient(180deg, #091e38 0%, #061529 100%)",
              border: "1px solid #1c3d66",
              borderRadius: 20,
              padding: "26px 24px",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                marginBottom: 18,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, color: "#e2e8f0" }}>
                {lang === "am"
                  ? "እንኳን ወደ እንጅባራ ዩኒቨርሲቲ በደህና መጡ"
                  : "Welcome to Injibara University"}
              </div>
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === "am" ? "en" : "am"))}
                style={{
                  background: "#0c2544",
                  color: "#e2e8f0",
                  border: "1px solid #2b4c7e",
                  borderRadius: 8,
                  padding: "5px 12px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {lang === "am" ? "English" : "አማርኛ"}
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                background: "#051222",
                border: "1px solid #1b385e",
                borderRadius: 12,
                padding: 4,
                gap: 4,
                marginBottom: 18,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setLoginTab("student");
                  setStudentErr("");
                }}
                style={{
                  padding: "9px 10px",
                  borderRadius: 9,
                  border: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  background: loginTab === "student" ? "#0284c7" : "transparent",
                  color: loginTab === "student" ? "#fff" : "#94a3b8",
                }}
              >
                {lang === "am" ? "የተማሪ መግቢያ" : "Student Login"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginTab("staff");
                  setStaffErr("");
                }}
                style={{
                  padding: "9px 10px",
                  borderRadius: 9,
                  border: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: "pointer",
                  background: loginTab === "staff" ? "#eab308" : "transparent",
                  color: loginTab === "staff" ? "#051324" : "#94a3b8",
                }}
              >
                {lang === "am" ? "አመራር / ሰራተኛ" : "Staff / Authority"}
              </button>
            </div>

            {loginTab === "student" && (
              <div>
                {studentErr && (
                  <div
                    style={{
                      background: "#7f1d1d",
                      border: "1px solid #ef4444",
                      color: "#fecaca",
                      padding: "10px 12px",
                      borderRadius: 10,
                      marginBottom: 12,
                      fontSize: 13,
                    }}
                  >
                    {studentErr}
                  </div>
                )}

                {resolvePathRole() === "student" && (<div className="inu-login-shell">
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
      <div style={{ fontSize: "clamp(14px, 2vw, 16.5px)", fontWeight: 800, color: "#ecfdf5" }}>
        እንቋን ወደ እንጅባራ ዩኒቨርሲቲ በደህና መጡ
      </div>
      
    </div>

    <div className="inu-login-ring">
      <img
        src="/injibara-logo.jpg"
        alt="Injibara University Logo"
        className="inu-campus-img"
        onError={(e) => {
          if (!e.currentTarget.dataset.fb) {
            e.currentTarget.dataset.fb = "1";
            e.currentTarget.src = "/injibara-logo.png.jpg";
          }
        }}
        style={{
          width: 78,
          height: 78,
          borderRadius: "50%",
          objectFit: "contain",
          background: "#ffffff",
          padding: 4,
          boxShadow: "0 4px 14px rgba(0,0,0,0.3)"
        }}
      />
      <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: "0.08em", color: "#ffffff", lineHeight: 1.15 }}>
        WELCOME
      </div>
      <div style={{ fontSize: 13, fontWeight: 800, color: "#fde047", lineHeight: 1.25 }}>
        እንጅባራ ዩኒቨርሲቲ
      </div>
    </div>

    <div className="inu-login-pill">
      <div style={{ padding: "10px 12px", borderRadius: 999, textAlign: "center", fontWeight: 800, fontSize: 13.5, color: "#ffffff", background: "linear-gradient(90deg, #059669 0%, #10b981 100%)" }}>
        የተማሪ መግቢያ
      </div>
      <div style={{ padding: "10px 12px", borderRadius: 999, textAlign: "center", fontWeight: 800, fontSize: 13.5, color: "#a7f3d0" }}>
        አመራር / ሰራተኛ
      </div>
    </div>

    <form
                  onSubmit={handleStudentLogin}
                  style={{ display: "grid", gap: 14 }}
                >
                  <div>
                    <label style={glowLabelStyle}>
                      {lang === "am" ? "የተማሪ መለያ ID" : "Student ID"}
                    </label>
                    <input
                      type="text"
                      placeholder="INU1600000"
                      value={studentIdInput}
                      onChange={(e) => setStudentIdInput(e.target.value)}
                      style={glowInputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label style={glowLabelStyle}>
                      {lang === "am" ? "ሙሉ ስም" : "Full Name"}
                    </label>
                    <input
                      type="text"
                      placeholder="ABRHAM MINALE BELETE"
                      value={studentNameInput}
                      onChange={(e) => setStudentNameInput(e.target.value)}
                      style={glowInputStyle}
                    />
                  </div>

                  <div>
                    <label style={glowLabelStyle}>
                      {lang === "am" ? "የይለፍ ቃል" : "Password"}
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={studentPassInput}
                      onChange={(e) => setStudentPassInput(e.target.value)}
                      style={glowInputStyle}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={studentLoading}
                    style={{
                      marginTop: 4,
                      background: "#0284c7",
                      color: "#fff",
                      border: "none",
                      borderRadius: 12,
                      padding: "12px 16px",
                      fontWeight: 800,
                      fontSize: 14,
                      cursor: "pointer",
                    }}
                  >
                    {studentLoading
                      ? lang === "am"
                        ? "በመግባት ላይ..."
                        : "Signing in..."
                      : lang === "am"
                      ? "ወደ ተማሪ ፖርታል ግባ"
                      : "Login as Student"}
                  </button>
                </form>
  </div>)}
              </div>
            )}

            {loginTab === "staff" && (
              <div>
                {staffErr && (
                  <div
                    style={{
                      background: "#7f1d1d",
                      border: "1px solid #ef4444",
                      color: "#fecaca",
                      padding: "10px 12px",
                      borderRadius: 10,
                      marginBottom: 12,
                      fontSize: 13,
                    }}
                  >
                    {staffErr}
                  </div>
                )}

                <form
                  onSubmit={handleStaffLogin}
                  style={{ display: "grid", gap: 14 }}
                >
                  <div>
                    <label style={glowLabelStyle}>
                      {lang === "am" ? "የስራ ድርሻ (Actor Role)" : "Actor Role"}
                    </label>
                    <select
                      value={staffRoleInput}
                      onChange={(e) => setStaffRoleInput(e.target.value)}
                      style={glowInputStyle}
                    >
                      <option value="teacher">
                        {lang === "am" ? "መምህር (Teacher)" : "Teacher"}
                      </option>
                      <option value="head">
                        {lang === "am"
                          ? "የዲፓርትመንት ኃላፊ (Department Head)"
                          : "Department Head"}
                      </option>
                      <option value="dean">
                        {lang === "am" ? "የኮሌጅ ዲን (College Dean)" : "College Dean"}
                      </option>
                      <option value="staff">
                        {lang === "am"
                          ? "ሬጅስትራር ሰራተኛ (Registrar Staff)"
                          : "Registrar Staff"}
                      </option>
                      <option value="admin">
                        {lang === "am"
                          ? "ሲስተም አስተዳዳሪ (System Admin)"
                          : "System Admin"}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label style={glowLabelStyle}>
                      {lang === "am"
                        ? "የመለያ ኮድ (Staff / Authority ID)"
                        : "Staff / Authority ID"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. admin123, dean123, head123"
                      value={staffCodeInput}
                      onChange={(e) => setStaffCodeInput(e.target.value)}
                      style={glowInputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label style={glowLabelStyle}>
                      {lang === "am" ? "የይለፍ ቃል (Password)" : "Password"}
                    </label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={staffPassInput}
                      onChange={(e) => setStaffPassInput(e.target.value)}
                      style={glowInputStyle}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={staffLoading}
                    style={{
                      marginTop: 4,
                      background: "#eab308",
                      color: "#051324",
                      border: "none",
                      borderRadius: 12,
                      padding: "12px 16px",
                      fontWeight: 800,
                      fontSize: 14,
                      cursor: "pointer",
                    }}
                  >
                    {staffLoading
                      ? lang === "am"
                        ? "በመግባት ላይ..."
                        : "Signing in..."
                      : lang === "am"
                      ? "ወደ ዳሽቦርድ ግባ"
                      : "Login to Dashboard"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </main>
      )}

      {/* PAGE 4: FUNCTIONAL ROLE DASHBOARD */}
      {activePage === "dashboard" && (studentUser || staffUser) && (
        <main>
          {renderRoleBanner()}
          {renderRoleDashboard()}
        </main>
      )}
    </div>
  );
}

function navBtnStyle(isActive, activeBg = "#1d4ed8") {
  return {
    background: isActive ? activeBg : "transparent",
    color: isActive && activeBg === "#eab308" ? "#051324" : "#fff",
    border: isActive ? "none" : "1px solid #334155",
    padding: "8px 14px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
  };
}

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 14,
  padding: 24,
};

const cardTitleStyle = {
  color: "#facc15",
  fontSize: 19,
  fontWeight: 700,
  marginTop: 0,
  marginBottom: 10,
};

const glowLabelStyle = {
  display: "block",
  textAlign: "center",
  fontSize: 13,
  fontWeight: 600,
  color: "#cbd5e1",
  marginBottom: 6,
};

const glowInputStyle = {
  width: "100%",
  padding: "11px 14px",
  borderRadius: 14,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 14,
  boxSizing: "border-box",
};

const thStyle = {
  textAlign: "left",
  padding: "10px 12px",
  borderBottom: "1px solid #17355c",
};

const tdStyle = {
  padding: "10px 12px",
  verticalAlign: "top",
};

function StudentDashboardSafe(props) {
  try {
    return React.createElement(StudentDashboard, props);
  } catch (err) {
    console.error('StudentDashboard render error:', err);
    const u = (props && (props.user || props.student || props.studentUser)) || {};
    return React.createElement(
      'div',
      {
        style: {
          padding: '24px',
          color: '#f8fafc',
          background: '#0b1f3a',
          borderRadius: '12px',
          border: '1px solid #1e3a5f',
          margin: '16px'
        }
      },
      React.createElement('h3', { style: { marginTop: 0, color: '#38bdf8' } }, '???? ????? (Student Dashboard)'),
      React.createElement('p', null, '??: ', String(u.full_name || u.name || '???')),
      React.createElement('p', null, '????? (ID): ', String(u.institution_student_id || u.student_id || '')),
      React.createElement(
        'p',
        { style: { color: '#fca5a5', fontSize: '13px', whiteSpace: 'pre-wrap' } },
        '?????? Render ????: ',
        String((err && (err.message || String(err))) || 'Unknown error')
      )
    );
  }
}

class InuErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errText: '', stackText: '' };
  }
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errText: (error && (error.message || String(error))) || '??? Render ???? ?????',
      stackText: error && error.stack ? String(error.stack).slice(0, 900) : ''
    };
  }
  componentDidCatch(error, info) {
    console.error('INU ErrorBoundary caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return React.createElement(
        'div',
        {
          style: {
            padding: '24px',
            color: '#f8fafc',
            background: '#071929',
            minHeight: '100vh',
            fontFamily: 'sans-serif'
          }
        },
        React.createElement('h2', { style: { marginTop: 0, color: '#38bdf8' } }, '??? ???? ?????'),
        React.createElement('p', { style: { color: '#fca5a5', fontWeight: 'bold' } }, this.state.errText),
        this.state.stackText
          ? React.createElement(
              'pre',
              {
                style: {
                  whiteSpace: 'pre-wrap',
                  color: '#cbd5e1',
                  background: '#0b1f3a',
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '12px'
                }
              },
              this.state.stackText
            )
          : null,
        React.createElement(
          'button',
          {
            type: 'button',
            onClick: () => {
              try {
                localStorage.clear();
                sessionStorage.clear();
              } catch (e) {}
              window.location.href = '/';
            },
            style: {
              padding: '10px 18px',
              background: '#0284c7',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              marginTop: '12px'
            }
          },
          'Storage ????? ?? Login ????'
        )
      );
    }
    return this.props.children;
  }
}

function WrappedApp(props) {
  return React.createElement(InuErrorBoundary, null, React.createElement(App, props));
}

export default WrappedApp;
