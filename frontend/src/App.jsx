import React, { useCallback, useEffect, useState } from "react";
import "./index.css";
import AdminDashboard from "./AdminDashboard";
import DeanDashboard from "./DeanDashboard";
import HeadDashboard from "./HeadDashboard";
import TeacherDashboard from "./TeacherDashboard";
import StaffDashboard from "./StaffDashboard";
import StudentDashboard from "./StudentDashboard";
import { apiFetch } from "./api";

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

const COLLEGES = [
  "       (College of Agriculture, Food, Climate and Science)",
  "    (College of Engineering and Technology -      )",
  "    (College of Business and Economics)",
  "     (College of Natural and Computational Sciences)",
  "   -  (College of Social Sciences and Humanities)",
  "     (College of Education and Behavioral Studies)",
  "   (School of Law)    ",
];

const CAMPUS_BUILDINGS = [
  {
    name: "  (Main Gate)",
    detail:
      "  -               ",
  },
  {
    name: "  (Admin Building)",
    detail:
      "             (Registrar)      ",
  },
  {
    name: "  (Academic Blocks)",
    detail:
      "        3   4   (Block 01 - Block 20+)         ",
  },
  {
    name: "- (Main Library)",
    detail:
      "              (E-Library)  ",
  },
  {
    name: "  (Students' Cafeteria)",
    detail:
      "   (    )    ",
  },
  {
    name: "  (Dormitories)",
    detail:
      "     /          /  ",
  },
  {
    name: "  (Student Clinic)",
    detail:
      "   ()     ?24      ",
  },
  {
    name: "  (Graduation / Multipurpose Hall)",
    detail: "          ",
  },
];

const STUDENT_RULES = [
  {
    title: "1.   /",
    points: [
      "           (ID Card)       ",
      "     (   )   ",
    ],
  },
  {
    title: "2.    ",
    points: [
      "    85%   (Attendance)  ",
      "   (Cheating)?     (Plagiarism)          ",
    ],
  },
  {
    title: "3.   (Dormitory) ",
    points: [
      "       (   )  ",
      "         (/Stove)        ",
      "       ()     ",
    ],
  },
  {
    title: "4.   (Cafeteria) ",
    points: [
      "  (Meal Card)        ",
      "  (  )     ",
    ],
  },
  {
    title: "5.   ",
    points: [
      "             ",
      "       ",
      "            ",
    ],
  },
];

const ROLE_META = {
  student: {
    label: "STUDENT (???)",
    desc: "???? ????? ? ????? ?????? ??? ????? ??? ?? ?????? ???",
    accent: "#0284c7",
  },
  teacher: {
    label: "TEACHER (????)",
    desc: "????? ????? ? ????? ????? ?????? ??? ????? ?? ??? ?????",
    accent: "#16a34a",
  },
  head: {
    label: "DEPARTMENT HEAD (???????? ???)",
    desc: "???????? ??? ????? ? ???????? ??????? ????? ??? ?? ????? ????",
    accent: "#9333ea",
  },
  dean: {
    label: "DEAN (???? ??)",
    desc: "???? ?? ????? ? ????/???? ?????? ??????? ?? ????? ???",
    accent: "#d97706",
  },
  staff: {
    label: "STAFF / REGISTRAR (?????? / ????)",
    desc: "??????? ????? ? ???? ?????? ????? ??? ??? ?? ?????",
    accent: "#0d9488",
  },
  admin: {
    label: "ADMIN (???? ??????)",
    desc: "????? ?????? ????? ? ????? ?????? ??? ?? ????? ?????",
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
  return r || "staff";
}

function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, val) {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // ignore storage restriction
  }
}

function safeRemoveStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage restriction
  }
}

function getInitialStudent() {
  try {
    const raw = safeGetStorage("ethio_uni_student");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? { ...parsed, role: "student" } : null;
  } catch {
    return null;
  }
}

function getInitialStaff() {
  try {
    const raw = safeGetStorage("ethio_uni_staff");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return { ...parsed, role: normalizeRole(parsed.role || parsed.user_role || "staff") };
  } catch {
    return null;
  }
}


const WEBSITE_MENU_ITEMS = [
  { key: "home", label: "Home" },
  { key: "ai_chat", label: "AI chat" },
  { key: "my_course", label: "My Course" },
  { key: "my_status", label: "My Status" },
  { key: "my_grade", label: "My Grade" },
  { key: "my_dormitory", label: "My Dormitory" },
  { key: "graduated_students", label: "Graduated Students" },
  { key: "online_exam", label: "ONLINE exam" },
  { key: "course_registration", label: "course registration" },
  { key: "selection_result_smry", label: "Selection Result Smry" },
  { key: "priority_summary", label: "Priority Summary" },
  { key: "inu_web_site", label: "INU Web Site" },
  { key: "profile_password", label: "Change Password" },
];

const TELEGRAM_MAIN_MENU = [
  "Home",
  "My Course",
  "My Status",
  "My Grade",
  "My Dormitory",
  "Graduated Students",
  "Selection Result Smry",
  "Priority Summary",
  "INU Web Site",
];

function App() {
  const [studentUser, setStudentUser] = useState(getInitialStudent);
  const [staffUser, setStaffUser] = useState(getInitialStaff);
  const [activePage, setActivePage] = useState(() =>
    getInitialStudent() || getInitialStaff() ? "dashboard" : "home"
  );
  const [lang, setLang] = useState("am");
  const [loginTab, setLoginTab] = useState("student");
  const [logoError, setLogoError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedWebMenu, setSelectedWebMenu] = useState("home");
  const [courseCodeQuery, setCourseCodeQuery] = useState("");
  const [currentPasswordInput, setCurrentPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [passwordStatusMsg, setPasswordStatusMsg] = useState("");

  const [studentIdInput, setStudentIdInput] = useState("");
  const [studentNameInput, setStudentNameInput] = useState("");
  const [studentPassInput, setStudentPassInput] = useState("");
  const [studentErr, setStudentErr] = useState("");
  const [studentLoading, setStudentLoading] = useState(false);

  const [staffRoleInput, setStaffRoleInput] = useState("teacher");
  const [staffCodeInput, setStaffCodeInput] = useState("");
  const [staffPassInput, setStaffPassInput] = useState("");
  const [staffErr, setStaffErr] = useState("");
  const [staffLoading, setStaffLoading] = useState(false);

  const [courses, setCourses] = useState([]);
  const [freshmen, setFreshmen] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [integrityLogs, setIntegrityLogs] = useState([]);
  const [governance, setGovernance] = useState({ results_visible: 0, id_prefix: "IU2026" });
  const [dashboardData, setDashboardData] = useState({ metrics: {} });

  const refreshAllData = useCallback(async () => {
    try {
      const [cRes, aRes, sRes] = await Promise.all([
        apiFetch("/api/courses").catch(() => null),
        apiFetch("/api/staff/authorities").catch(() => null),
        apiFetch("/api/staff/students").catch(() => null),
      ]);
      if (cRes) {
        setCourses(Array.isArray(cRes.courses) ? cRes.courses : Array.isArray(cRes) ? cRes : []);
      }
      if (aRes) {
        setAccounts(Array.isArray(aRes.accounts) ? aRes.accounts : Array.isArray(aRes) ? aRes : []);
      }
      if (sRes) {
        setFreshmen(Array.isArray(sRes.students) ? sRes.students : Array.isArray(sRes) ? sRes : []);
      }
    } catch {
      // ignore partial load errors
    }
  }, []);

  useEffect(() => {
    if (studentUser || staffUser) {
      refreshAllData();
    }
  }, [studentUser, staffUser, refreshAllData]);

  useEffect(() => {
    setDashboardData((prev) => ({
      ...prev,
      metrics: {
        ...(prev.metrics || {}),
        total_students: freshmen.length,
        total_courses: courses.length,
      },
    }));
  }, [freshmen.length, courses.length]);

  async function handleCreateAccount(payload) {
    try {
      const res = await fetch(`${API_BASE}/staff/register-authority`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      const res = await fetch(`${API_BASE}/staff/authorities/${encodeURIComponent(idOrCode)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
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
      const res = await fetch(`${API_BASE}/staff/authorities/${encodeURIComponent(target)}`, {
        method: "DELETE",
      });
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
            `  (${res.status})?       `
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
        "             "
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
          data.error || data.message || "      "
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
        "             "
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
            {displayCode ? ` ? ${displayCode}` : ""}
            {displayDept ? ` ? ${displayDept}` : ""}
          </div>
          <div style={{ marginTop: 3, fontSize: 13, color: "#cbd5e1" }}>
            {activeRoleMeta.desc}
          </div>
        </div>
      </div>
    );
  }

  function renderRoleDashboard() {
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
              src="/injibara-logo.jpg"
              alt="Injibara University Logo"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/injibara-logo.png.jpg";
                } else {
                  setLogoError(true);
                }
              }}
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
              እንጅባራ ዢኒቨርሲቲ (Injibara University)
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              Explore Your Potential! ? ????? ????!</div>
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
            ስለ ዢኒቨርሲቲው (About)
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

      {activePage === "home" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%", maxWidth: 1040, margin: "24px auto", padding: "0 16px" }}>
          <section style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: 14, background: "linear-gradient(135deg,rgba(6,95,70,0.92),rgba(4,120,87,0.85))", border: "1px solid rgba(110,231,183,0.35)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
              <img
                src="/injibara-logo.jpg"
                alt="Injibara University Logo"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fb) {
                    e.currentTarget.dataset.fb = "1";
                    e.currentTarget.src = "/injibara-logo.png.jpg";
                  }
                }}
                style={{ width: 88, height: 88, borderRadius: 16, objectFit: "contain", background: "#fff", padding: 5, flexShrink: 0 }}
              />
              <div style={{ flex: "1 1 250px", minWidth: 0 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#fff", lineHeight: 1.2 }}>INJIBARA UNIVERSITY</div>
                <div style={{ fontSize: 19, fontWeight: 800, color: "#fde047", marginTop: 4 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
                <div style={{ color: "#ecfdf5", fontSize: 14, marginTop: 5 }}>Explore Your Creative Potentials! ? ???? ??? ??? ???? ????!</div>
              </div>
            </div>
            <p style={{ color: "#ecfdf5", lineHeight: 1.7, margin: 0, fontSize: 14 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? ( ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? Extension ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? ) ? Website AI Chatbot ?  ?  ?  ? Telegram Bot ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? Website ?  ? Online Exam ?  ?  ?  ?  ?  ?  ?  ?  ? </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <a
                href="http://t.me/ethio_uni_hub_1483_bot"
                target="_blank"
                rel="noreferrer"
                style={{ background: "#0284c7", color: "#fff", padding: "9px 14px", borderRadius: 8, fontWeight: 700, textDecoration: "none", fontSize: 13 }}
              >
                Telegram Bot: @ethio_uni_hub_1483_bot
              </a>
            </div>
          </section>

          <section style={{ ...cardStyle, display: "grid", gap: 12 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#38bdf8" }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? Campus Highlights</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
              <div style={{ background: "#051324", border: "1px solid #17355c", borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700, color: "#facc15", marginBottom: 6 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
                <div style={{ color: "#e2e8f0", fontSize: 14, lineHeight: 1.65 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? - ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? (ID) ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? / ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
              </div>
              <div style={{ background: "#051324", border: "1px solid #17355c", borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700, color: "#facc15", marginBottom: 6 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
                <div style={{ color: "#e2e8f0", fontSize: 14, lineHeight: 1.65 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
              </div>
              <div style={{ background: "#051324", border: "1px solid #17355c", borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700, color: "#facc15", marginBottom: 6 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
                <div style={{ color: "#e2e8f0", fontSize: 14, lineHeight: 1.65 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? Website ?  ?  ?  ?  ?  ? Online Exam ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
              </div>
              <div style={{ background: "#051324", border: "1px solid #17355c", borderRadius: 10, padding: 14 }}>
                <div style={{ fontWeight: 700, color: "#facc15", marginBottom: 6 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
                <div style={{ color: "#e2e8f0", fontSize: 14, lineHeight: 1.65 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? (Extension ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? ) ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? AI Chatbot ?  ?  ? Telegram Bot ?  ?  ?  ?  ? </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {activePage === "about" && (
        <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 20px" }}>
          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>1.   (General Information)</h3>
            <ul style={{ color: "#e2e8f0", lineHeight: 1.8, fontSize: 15, paddingLeft: 20 }}>
              <li>
                <strong> </strong>2007 ? . ? (2015 ? . ? . ? .)    4 ?  ? 2010 ? . ? </li>
              <li>
                <strong>  (Motto)?</strong> &quot;Explore Your Potential!&quot; (  / !)
              </li>
              <li>
                <strong>   </strong>
                <ul style={{ marginTop: 6 }}>
                  {COLLEGES.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </li>
            </ul>
          </section>

          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>2.     (Students&apos; Code of Conduct)</h3>
            <div style={{ display: "grid", gap: 14 }}>
              {STUDENT_RULES.map((rule, idx) => (
                <div key={idx} style={{ background: "#051324", border: "1px solid #17355c", borderRadius: 10, padding: 14 }}>
                  <div style={{ fontWeight: 700, color: "#facc15", marginBottom: 6 }}>{rule.title}</div>
                  <ul style={{ margin: 0, paddingLeft: 18, color: "#e2e8f0", fontSize: 14, lineHeight: 1.7 }}>
                    {rule.points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={cardTitleStyle}>3.      (Campus Layout &amp; Buildings)</h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ background: "#051324", color: "#facc15" }}>
                    <th style={thStyle}> /  </th>
                    <th style={thStyle}>    </th>
                  </tr>
                </thead>
                <tbody>
                  {CAMPUS_BUILDINGS.map((b, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid #17355c" }}>
                      <td style={{ ...tdStyle, fontWeight: 700, color: "#fff", width: "30%" }}>{b.name}</td>
                      <td style={{ ...tdStyle, color: "#e2e8f0" }}>{b.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      )}

      {activePage === "login" && (
        <main
          style={{
            minHeight: "calc(100vh - 68px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "28px 16px",
            background: "radial-gradient(circle at top, #0d2a4d 0%, #051324 70%)",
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#e2e8f0" }}>
                {lang === "am" ? "     " : "Welcome to Injibara University"}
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
                }}
              >
                {lang === "am" ? "English" : ""}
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
                {lang === "am" ? " " : "Student Login"}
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
                {lang === "am" ? " / " : "Staff / Authority"}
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

                <form onSubmit={handleStudentLogin} style={{ display: "grid", gap: 14 }}>
                  <div>
                    <label style={glowLabelStyle}>{lang === "am" ? "  ID" : "Student ID"}</label>
                    <input
                      type="text"
                      placeholder="INU1600723"
                      value={studentIdInput}
                      onChange={(e) => setStudentIdInput(e.target.value)}
                      style={glowInputStyle}
                      required
                    />
                  </div>

                  <div>
                    <label style={glowLabelStyle}>{lang === "am" ? " " : "Full Name"}</label>
                    <input
                      type="text"
                      placeholder="ADDISU AYNIE BEYENE"
                      value={studentNameInput}
                      onChange={(e) => setStudentNameInput(e.target.value)}
                      style={glowInputStyle}
                    />
                  </div>

                  <div>
                    <label style={glowLabelStyle}>{lang === "am" ? " " : "Password"}</label>
                    <input
                      type="password"
                      placeholder=""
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
                        ? " ..."
                        : "Signing in..."
                      : lang === "am"
                      ? "   "
                      : "Login as Student"}
                  </button>
                </form>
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

                <form onSubmit={handleStaffLogin} style={{ display: "grid", gap: 14 }}>
                  <div>
                    <label style={glowLabelStyle}>{lang === "am" ? "  (Actor Role)" : "Actor Role"}</label>
                    <select
                      value={staffRoleInput}
                      onChange={(e) => setStaffRoleInput(e.target.value)}
                      style={glowInputStyle}
                    >
                      <option value="teacher">{lang === "am" ? " (Teacher)" : "Teacher"}</option>
                      <option value="head">{lang === "am" ? "  (Department Head)" : "Department Head"}</option>
                      <option value="dean">{lang === "am" ? "  (College Dean)" : "College Dean"}</option>
                      <option value="staff">{lang === "am" ? "  (Registrar Staff)" : "Registrar Staff"}</option>
                      <option value="admin">{lang === "am" ? "  (System Admin)" : "System Admin"}</option>
                    </select>
                  </div>

                  <div>
                    <label style={glowLabelStyle}>{lang === "am" ? "  (Staff / Authority ID)" : "Staff / Authority ID"}</label>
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
                    <label style={glowLabelStyle}>{lang === "am" ? "  (Password)" : "Password"}</label>
                    <input
                      type="password"
                      placeholder=""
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
                        ? " ..."
                        : "Signing in..."
                      : lang === "am"
                      ? "  "
                      : "Login to Dashboard"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </main>
      )}

      {activePage === "dashboard" && (studentUser || staffUser) && (
        <main>
          {renderRoleBanner()}
          <div style={{ maxWidth: 1160, margin: "12px auto 0", padding: "0 16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, background: "#091e38", border: "1px solid #1e3a5f", borderRadius: 12, padding: "10px 14px" }}>
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            style={{
              background: "#0284c7",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "8px 12px",
              fontWeight: 800,
              cursor: "pointer",
              display: "inline-flex",
              flexDirection: "column",
              gap: 3,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ width: 16, height: 2, background: "#fff", display: "block" }} />
            <span style={{ width: 16, height: 2, background: "#fff", display: "block" }} />
            <span style={{ width: 16, height: 2, background: "#fff", display: "block" }} />
          </button>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            {WEBSITE_MENU_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setSelectedWebMenu(item.key);
                  setMobileMenuOpen(false);
                  if (item.key === "home") setActivePage("home");
                  if (item.key === "inu_web_site") {
                    window.open("https://www.inu.edu.et", "_blank", "noopener,noreferrer");
                  }
                }}
                style={{
                  background: selectedWebMenu === item.key ? "#0284c7" : "#051324",
                  color: "#f8fafc",
                  border: "1px solid #1e3a5f",
                  borderRadius: 7,
                  padding: "6px 10px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {mobileMenuOpen && (
          <div style={{ marginTop: 8, background: "#061529", border: "1px solid #0284c7", borderRadius: 12, padding: 12, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
            {WEBSITE_MENU_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setSelectedWebMenu(item.key);
                  setMobileMenuOpen(false);
                  if (item.key === "home") setActivePage("home");
                  if (item.key === "inu_web_site") {
                    window.open("https://www.inu.edu.et", "_blank", "noopener,noreferrer");
                  }
                }}
                style={{
                  background: selectedWebMenu === item.key ? "#0284c7" : "#0b1f3a",
                  color: "#fff",
                  border: "1px solid #1e3a5f",
                  borderRadius: 8,
                  padding: "8px 10px",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {selectedWebMenu === "my_course" && (
          <div style={{ marginTop: 12, background: "#0b1f3a", border: "1px solid #1e3a5f", borderRadius: 12, padding: 16 }}>
            <div style={{ fontWeight: 800, color: "#fde047", marginBottom: 8 }}>My Course ? Course Code Assessment (Mid / Final / Assignment)</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <input
                type="text"
                placeholder="Enter Course Code (e.g. CS201)"
                value={courseCodeQuery}
                onChange={(e) => setCourseCodeQuery(e.target.value.toUpperCase())}
                style={{ ...glowInputStyle, maxWidth: 260 }}
              />
            </div>
            <div style={{ marginTop: 10, fontSize: 13, color: "#cbd5e1" }}>
              Course Code: <strong>{courseCodeQuery || "All Courses"}</strong> ? Mid Exam, Final Exam, and Assignment scores entered by each instructor for their own course code are displayed here and in Telegram.
            </div>
          </div>
        )}

        {selectedWebMenu === "profile_password" && (
          <div style={{ marginTop: 12, background: "#0b1f3a", border: "1px solid #1e3a5f", borderRadius: 12, padding: 16, maxWidth: 440 }}>
            <div style={{ fontWeight: 800, color: "#fde047", marginBottom: 10 }}>Profile Setting ? Change Password Only</div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPasswordStatusMsg("");
                try {
                  const res = await fetch(`${API_BASE}/students/change-password`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      institution_student_id: studentUser?.institution_student_id || "",
                      current_password: currentPasswordInput,
                      new_password: newPasswordInput,
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  setPasswordStatusMsg(data.message || data.error || (res.ok ? "Password updated" : "Failed to update password"));
                } catch {
                  setPasswordStatusMsg("Network error while changing password");
                }
              }}
              style={{ display: "grid", gap: 10 }}
            >
              <input
                type="password"
                placeholder="Current Password"
                value={currentPasswordInput}
                onChange={(e) => setCurrentPasswordInput(e.target.value)}
                style={glowInputStyle}
                required
              />
              <input
                type="password"
                placeholder="New Password"
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                style={glowInputStyle}
                required
              />
              <button
                type="submit"
                style={{ background: "#0284c7", color: "#fff", border: "none", borderRadius: 8, padding: "10px 14px", fontWeight: 700, cursor: "pointer" }}
              >
                Save New Password
              </button>
              {passwordStatusMsg && <div style={{ fontSize: 13, color: "#fde047" }}>{passwordStatusMsg}</div>}
            </form>
          </div>
        )}
      </div>
          <div style={{ maxWidth: 1160, margin: "16px auto 0", padding: "0 16px" }}>
            <section style={{ ...cardStyle, display: "flex", flexDirection: "column", gap: 14, background: "linear-gradient(135deg,rgba(6,95,70,0.92),rgba(4,120,87,0.85))", border: "1px solid rgba(110,231,183,0.35)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
              <img
                src="/injibara-logo.jpg"
                alt="Injibara University Logo"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fb) {
                    e.currentTarget.dataset.fb = "1";
                    e.currentTarget.src = "/injibara-logo.png.jpg";
                  }
                }}
                style={{ width: 88, height: 88, borderRadius: 16, objectFit: "contain", background: "#fff", padding: 5, flexShrink: 0 }}
              />
              <div style={{ flex: "1 1 250px", minWidth: 0 }}>
                <div style={{ fontSize: 24, fontWeight: 900, color: "#fff", lineHeight: 1.2 }}>INJIBARA UNIVERSITY</div>
                <div style={{ fontSize: 19, fontWeight: 800, color: "#fde047", marginTop: 4 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ? </div>
                <div style={{ color: "#ecfdf5", fontSize: 14, marginTop: 5 }}>Explore Your Creative Potentials! ? ???? ??? ??? ???? ????!</div>
              </div>
            </div>
            <p style={{ color: "#ecfdf5", lineHeight: 1.7, margin: 0, fontSize: 14 }}> ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? ( ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? Extension ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? ) ? Website AI Chatbot ?  ?  ?  ? Telegram Bot ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ?  ? Website ?  ? Online Exam ?  ?  ?  ?  ?  ?  ?  ?  ? </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <a
                href="http://t.me/ethio_uni_hub_1483_bot"
                target="_blank"
                rel="noreferrer"
                style={{ background: "#0284c7", color: "#fff", padding: "9px 14px", borderRadius: 8, fontWeight: 700, textDecoration: "none", fontSize: 13 }}
              >
                Telegram Bot: @ethio_uni_hub_1483_bot
              </a>
            </div>
          </section>
          </div>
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
    console.error("StudentDashboard render error:", err);
    const u = (props && (props.user || props.student || props.studentUser)) || {};
    return React.createElement(
      "div",
      {
        style: {
          padding: "24px",
          color: "#f8fafc",
          background: "#0b1f3a",
          borderRadius: "12px",
          border: "1px solid #1e3a5f",
          margin: "16px",
        },
      },
      React.createElement("h3", { style: { marginTop: 0, color: "#38bdf8" } }, "  (Student Dashboard)"),
      React.createElement("p", null, ": ", String(u.full_name || u.name || "")),
      React.createElement("p", null, " (ID): ", String(u.institution_student_id || u.student_id || "")),
      React.createElement(
        "p",
        { style: { color: "#fca5a5", fontSize: "13px", whiteSpace: "pre-wrap" } },
        " : ",
        String((err && (err.message || String(err))) || "Unknown error")
      )
    );
  }
}

class InuErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errText: "", stackText: "" };
  }
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errText: (error && (error.message || String(error))) || " Render  ",
      stackText: error && error.stack ? String(error.stack).slice(0, 900) : "",
    };
  }
  componentDidCatch(error, info) {
    console.error("INU ErrorBoundary caught:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return React.createElement(
        "div",
        {
          style: {
            padding: "24px",
            color: "#f8fafc",
            background: "#071929",
            minHeight: "100vh",
            fontFamily: "sans-serif",
          },
        },
        React.createElement("h2", { style: { marginTop: 0, color: "#38bdf8" } }, "  "),
        React.createElement("p", { style: { color: "#fca5a5", fontWeight: "bold" } }, this.state.errText),
        this.state.stackText
          ? React.createElement(
              "pre",
              {
                style: {
                  whiteSpace: "pre-wrap",
                  color: "#cbd5e1",
                  background: "#0b1f3a",
                  padding: "12px",
                  borderRadius: "8px",
                  fontSize: "12px",
                },
              },
              this.state.stackText
            )
          : null,
        React.createElement(
          "button",
          {
            type: "button",
            onClick: () => {
              try {
                localStorage.clear();
                sessionStorage.clear();
              } catch (e) {}
              window.location.href = "/";
            },
            style: {
              padding: "10px 18px",
              background: "#0284c7",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "bold",
              marginTop: "12px",
            },
          },
          "Storage   "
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
