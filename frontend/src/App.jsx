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
const API_BASE = ENV_ORIGIN • ENV_ORIGIN.endsWith("/api") • ENV_ORIGIN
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
    label: "STUDENT (????? ??????)",
    desc: "????? ?????? ????? ?????? • ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????",
    accent: "#0284c7",
  },
  teacher: {
    label: "TEACHER (????? ??????)",
    desc: "????? ?????? ????? ?????? • ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????",
    accent: "#16a34a",
  },
  head: {
    label: "DEPARTMENT HEAD (????? ?????? ????? ??????)",
    desc: "????? ?????? ????? ?????? ????? ?????? • ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????",
    accent: "#9333ea",
  },
  dean: {
    label: "DEAN (????? ?????? ????? ??????)",
    desc: "????? ?????? ????? ?????? ????? ?????? • ????? ??????/????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????",
    accent: "#d97706",
  },
  staff: {
    label: "STAFF / REGISTRAR (????? ?????? / ????? ??????)",
    desc: "????? ?????? ????? ?????? • ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????",
    accent: "#0d9488",
  },
  admin: {
    label: "ADMIN (????? ?????? ????? ??????)",
    desc: "????? ?????? ????? ?????? ????? ?????? • ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????",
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
    return parsed && typeof parsed === "object" • { ...parsed, role: "student" } : null;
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
    getInitialStudent() || getInitialStaff() • "dashboard" : "home"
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
  const [aiPromptInput, setAiPromptInput] = useState("");
  const [aiReplyText, setAiReplyText] = useState("");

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
        setCourses(Array.isArray(cRes.courses) • cRes.courses : Array.isArray(cRes) • cRes : []);
      }
      if (aRes) {
        setAccounts(Array.isArray(aRes.accounts) • aRes.accounts : Array.isArray(aRes) • aRes : []);
      }
      if (sRes) {
        setFreshmen(Array.isArray(sRes.students) • sRes.students : Array.isArray(sRes) • sRes : []);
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
      alert(data.message || data.error || (res.ok • "Saved" : "Failed"));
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
      alert(data.message || data.error || (res.ok • "Updated" : "Failed"));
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
      alert(data.message || data.error || (res.ok • "Deleted" : "Failed"));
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
      results_visible: nextVisible • 1 : 0,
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
  const activeRoleKey = studentUser • "student" : normalizedStaffRole || "staff";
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
            {displayCode • ` • ${displayCode}` : ""}
            {displayDept • ` • ${displayDept}` : ""}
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
          {!logoError • (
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
              Explore Your Potential! •  •   • !</div>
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

          {!studentUser && !staffUser • (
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
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <section
        style={{
          ...cardStyle,
          background: "linear-gradient(135deg, rgba(6,78,59,0.96), rgba(15,23,42,0.95))",
          border: "1px solid rgba(52,211,153,0.35)",
          borderRadius: 16,
          padding: "clamp(16px, 3vw, 26px)",
          boxShadow: "0 12px 28px rgba(2,6,23,0.42)",
        }}
      >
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
            style={{
              width: 82,
              height: 82,
              borderRadius: 14,
              objectFit: "contain",
              background: "#ffffff",
              padding: 5,
              flexShrink: 0,
            }}
          />
          <div style={{ flex: "1 1 240px", minWidth: 0 }}>
            <div style={{ fontSize: "clamp(20px, 2.8vw, 26px)", fontWeight: 900, color: "#ffffff", lineHeight: 1.2 }}>
              INJIBARA UNIVERSITY
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#fde047", marginTop: 4 }}>
              ????? ?????? ????? ??????
            </div>
            <div style={{ color: "#d1fae5", fontSize: 13.5, marginTop: 4, fontWeight: 600 }}>
              Explore Your Creative Potentials! • ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>
        </div>

        <p style={{ color: "#ecfdf5", lineHeight: 1.75, margin: "14px 0 0", fontSize: "clamp(13.5px, 1.8vw, 15px)" }}>
          ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? (Blocks)? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
        </p>
      </section>

      <section
        style={{
          ...cardStyle,
          background: "rgba(15,23,42,0.92)",
          border: "1px solid rgba(148,163,184,0.25)",
          borderRadius: 16,
          padding: "clamp(16px, 3vw, 24px)",
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 800, color: "#fde047", marginBottom: 14 }}>
          ????? ?????? ????? ?????? ????? ?????? ????? ??????
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 14 }}>
          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/311617502_408638004785495_1109849706797077543_n-1.jpg"
              alt="Injibara University Main Campus View"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/Student Life 2.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>

          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/download.jpg"
              alt="Injibara University Campus Plaza"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/maxresdefault.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>

          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/maxresdefault.jpg"
              alt="Injibara University Academic Blocks"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/photo_2.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>
        </div>
      </section>
    </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <section
        style={{
          ...cardStyle,
          background: "linear-gradient(135deg, rgba(6,78,59,0.96), rgba(15,23,42,0.95))",
          border: "1px solid rgba(52,211,153,0.35)",
          borderRadius: 16,
          padding: "clamp(16px, 3vw, 26px)",
          boxShadow: "0 12px 28px rgba(2,6,23,0.42)",
        }}
      >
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
            style={{
              width: 82,
              height: 82,
              borderRadius: 14,
              objectFit: "contain",
              background: "#ffffff",
              padding: 5,
              flexShrink: 0,
            }}
          />
          <div style={{ flex: "1 1 240px", minWidth: 0 }}>
            <div style={{ fontSize: "clamp(20px, 2.8vw, 26px)", fontWeight: 900, color: "#ffffff", lineHeight: 1.2 }}>
              INJIBARA UNIVERSITY
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#fde047", marginTop: 4 }}>
              ????? ?????? ????? ??????
            </div>
            <div style={{ color: "#d1fae5", fontSize: 13.5, marginTop: 4, fontWeight: 600 }}>
              Explore Your Creative Potentials! • ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>
        </div>

        <p style={{ color: "#ecfdf5", lineHeight: 1.75, margin: "14px 0 0", fontSize: "clamp(13.5px, 1.8vw, 15px)" }}>
          ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? (Blocks)? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
        </p>
      </section>

      <section
        style={{
          ...cardStyle,
          background: "rgba(15,23,42,0.92)",
          border: "1px solid rgba(148,163,184,0.25)",
          borderRadius: 16,
          padding: "clamp(16px, 3vw, 24px)",
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 800, color: "#fde047", marginBottom: 14 }}>
          ????? ?????? ????? ?????? ????? ?????? ????? ??????
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 14 }}>
          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/311617502_408638004785495_1109849706797077543_n-1.jpg"
              alt="Injibara University Main Campus View"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/Student Life 2.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>

          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/download.jpg"
              alt="Injibara University Campus Plaza"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/maxresdefault.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>

          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/maxresdefault.jpg"
              alt="Injibara University Academic Blocks"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/photo_2.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>
        </div>
      </section>
    </div>
        </div>
      )}

      {activePage === "about" && (
        <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 20px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <section
        style={{
          ...cardStyle,
          background: "linear-gradient(135deg, rgba(6,78,59,0.96), rgba(15,23,42,0.95))",
          border: "1px solid rgba(52,211,153,0.35)",
          borderRadius: 16,
          padding: "clamp(16px, 3vw, 26px)",
          boxShadow: "0 12px 28px rgba(2,6,23,0.42)",
        }}
      >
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
            style={{
              width: 82,
              height: 82,
              borderRadius: 14,
              objectFit: "contain",
              background: "#ffffff",
              padding: 5,
              flexShrink: 0,
            }}
          />
          <div style={{ flex: "1 1 240px", minWidth: 0 }}>
            <div style={{ fontSize: "clamp(20px, 2.8vw, 26px)", fontWeight: 900, color: "#ffffff", lineHeight: 1.2 }}>
              INJIBARA UNIVERSITY
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#fde047", marginTop: 4 }}>
              ????? ?????? ????? ??????
            </div>
            <div style={{ color: "#d1fae5", fontSize: 13.5, marginTop: 4, fontWeight: 600 }}>
              Explore Your Creative Potentials! • ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>
        </div>

        <p style={{ color: "#ecfdf5", lineHeight: 1.75, margin: "14px 0 0", fontSize: "clamp(13.5px, 1.8vw, 15px)" }}>
          ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? (Blocks)? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
        </p>
      </section>

      <section
        style={{
          ...cardStyle,
          background: "rgba(15,23,42,0.92)",
          border: "1px solid rgba(148,163,184,0.25)",
          borderRadius: 16,
          padding: "clamp(16px, 3vw, 24px)",
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 800, color: "#fde047", marginBottom: 14 }}>
          ????? ?????? ????? ?????? ????? ?????? ????? ??????
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 14 }}>
          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/311617502_408638004785495_1109849706797077543_n-1.jpg"
              alt="Injibara University Main Campus View"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/Student Life 2.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>

          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/download.jpg"
              alt="Injibara University Campus Plaza"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/maxresdefault.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>

          <div style={{ background: "rgba(6,78,59,0.35)", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(110,231,183,0.22)" }}>
            <img
              src="/maxresdefault.jpg"
              alt="Injibara University Academic Blocks"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src = "/photo_2.jpg";
                }
              }}
              style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: 12, color: "#ecfdf5", fontSize: 13.5, lineHeight: 1.6 }}>
              <strong>????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????</strong> ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ?????? ????? ??????
            </div>
          </div>
        </div>
      </section>
    </div>
          </div>
          {renderRoleDashboard()}
        </main>
      )}
    </div>
  );
}

function navBtnStyle(isActive, activeBg = "#1d4ed8") {
  return {
    background: isActive • activeBg : "transparent",
    color: isActive && activeBg === "#eab308" • "#051324" : "#fff",
    border: isActive • "none" : "1px solid #334155",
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
      stackText: error && error.stack • String(error.stack).slice(0, 900) : "",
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
        this.state.stackText • React.createElement(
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
