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
  ? (ENV_ORIGIN.endsWith("/api") ? ENV_ORIGIN : `${ENV_ORIGIN}/api`)
  : "https://ethio-uni-hub.onrender.com/api";

const COLLEGES = [
  `${String.fromCharCode(63,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63,32,63,63,63)} (College of Agriculture, Food, Climate and Science)`,
  `${String.fromCharCode(63,63,63,63,63,32,63,63,32,63,63,63,63,63,63,32,63,63,63)} (College of Business and Economics)`,
  `${String.fromCharCode(63,63,63,63,63,63,32,63,63,32,63,63,63,32,63,63,63,32,63,63,63)} (College of Education and Behavioural Studies)`,
  `${String.fromCharCode(63,63,63,63,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63)} (College of Engineering and Technology)`,
  `${String.fromCharCode(63,63,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63,63,63,32,63,63,63)} (College of Social Sciences and Humanities)`,
  `${String.fromCharCode(63,63,63,63,63,32,63,63,32,63,63,63,32,63,63,63,63,32,63,63,63)} (College of Natural and Computational Sciences)`,
  `${String.fromCharCode(63,63,63,32,63,63,63,63,32,63,63,63)} (College of Health Sciences)`
];

const CAMPUS_GALLERY = [
  {
    src: "/311617502_408638004785495_1109849706797077543_n-1.jpg",
    fallback: "/Student Life 2.jpg",
    alt: "Injibara University Main Campus View",
    title: String.fromCharCode(63,63,63,32,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63),
    description: String.fromCharCode(63,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,32,63,63,32,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,32,63,63,63,63,63,32,63,63,63)
  },
  {
    src: "/download.jpg",
    fallback: "/maxresdefault.jpg",
    alt: "Injibara University Campus Plaza and Buildings",
    title: String.fromCharCode(63,63,63,63,63,32,63,63,63,63,63,32,63,63,32,63,63,63,63,63,47,63,63,63,63,32,63,63,63,63,63),
    description: String.fromCharCode(63,63,63,63,32,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,32,63,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,32,63,63,32,63,63,63,32,63,63,63,63,32,63,63,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,63)
  },
  {
    src: "/maxresdefault.jpg",
    fallback: "/photo_2.jpg",
    alt: "Injibara University Academic Blocks",
    title: String.fromCharCode(63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63),
    description: String.fromCharCode(63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,32,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,32,63,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,63)
  },
  {
    src: "/photo_2.jpg",
    fallback: "/311617502_408638004785495_1109849706797077543_n-1.jpg",
    alt: "Injibara University Gate and Campus Architecture",
    title: String.fromCharCode(63,63,63,32,63,63,63,63,32,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,63),
    description: String.fromCharCode(63,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,63,63,32,63,63,32,63,63,63,32,63,63,63,63,63,32,63,63,63,63)
  }
];

const ROLE_META = {
  student: {
    label: `STUDENT (${String.fromCharCode(63,63,63)})`,
    desc: String.fromCharCode(63,63,63,63,32,63,63,63,63,32,63,63,63,32,63,63,32,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,63),
    accent: "#0284c7"
  },
  teacher: {
    label: `TEACHER (${String.fromCharCode(63,63,63,63)})`,
    desc: String.fromCharCode(63,63,63,63,63,32,63,63,63,32,63,63,32,63,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63),
    accent: "#16a34a"
  },
  head: {
    label: `DEPARTMENT HEAD (${String.fromCharCode(63,63,63,63,63,63,63,63,32,63,63,63)})`,
    desc: String.fromCharCode(63,63,63,63,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63),
    accent: "#9333ea"
  },
  dean: {
    label: `DEAN (${String.fromCharCode(63,63)})`,
    desc: String.fromCharCode(63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,32,63,63,63,63,32,63,63,63,63,63),
    accent: "#d97706"
  },
  staff: {
    label: `STAFF / REGISTRAR (${String.fromCharCode(63,63,63,63,63,63,32,47,32,63,63,63,63)})`,
    desc: String.fromCharCode(63,63,63,63,32,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,63),
    accent: "#0d9488"
  },
  admin: {
    label: `ADMIN (${String.fromCharCode(63,63,63,63,63,63)})`,
    desc: String.fromCharCode(63,63,63,63,63,32,63,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,63),
    accent: "#dc2626"
  }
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

function App() {
  const [studentUser, setStudentUser] = useState(getInitialStudent);
  const [staffUser, setStaffUser] = useState(getInitialStaff);
  const [activePage, setActivePage] = useState(() =>
    getInitialStudent() || getInitialStaff() ? "dashboard" : "home"
  );
  const [lang] = useState("am");
  const [loginTab, setLoginTab] = useState("student");
  const [logoError, setLogoError] = useState(false);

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
  const [integrityLogs] = useState([]);
  const [governance, setGovernance] = useState({ results_visible: 0, id_prefix: "IU2026" });
  const [dashboardData, setDashboardData] = useState({ metrics: {} });

  const refreshAllData = useCallback(async () => {
    try {
      const [cRes, aRes, sRes] = await Promise.all([
        apiFetch("/api/courses").catch(() => null),
        apiFetch("/api/staff/authorities").catch(() => null),
        apiFetch("/api/staff/students").catch(() => null)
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
        total_courses: courses.length
      }
    }));
  }, [freshmen.length, courses.length]);

  async function handleCreateAccount(payload) {
    try {
      const res = await apiFetch("/api/staff/authorities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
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
      const res = await apiFetch(`/api/staff/authorities/${encodeURIComponent(idOrCode)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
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
      const res = await apiFetch(`/api/staff/authorities/${encodeURIComponent(idOrCode)}`, {
        method: "DELETE"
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
      id_prefix: nextPrefix || prev.id_prefix || "IU2026"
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
      const res = await apiFetch("/api/auth/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution_student_id: studentIdInput.trim(),
          full_name: studentNameInput.trim() || undefined,
          password: studentPassInput.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStudentErr(
          data.error ||
            data.message ||
            `${String.fromCharCode(63,63,63,63,32,63,63,63,63,63,63)} (${res.status})`
        );
        return;
      }
      if (data.token) {
        safeSetStorage("ethio_uni_token", data.token);
        safeSetStorage("inu_token", data.token);
        safeSetStorage("token", data.token);
      }
      const userObj = {
        institution_student_id:
          data.student?.institution_student_id ||
          data.user?.institution_student_id ||
          studentIdInput.trim(),
        full_name:
          data.student?.full_name ||
          data.user?.full_name ||
          studentNameInput.trim() ||
          "Student",
        role: "student"
      };
      safeSetStorage("ethio_uni_student", JSON.stringify(userObj));
      safeRemoveStorage("ethio_uni_staff");
      setStaffUser(null);
      setStudentUser(userObj);
      setActivePage("dashboard");
    } catch {
      setStudentErr(String.fromCharCode(63,63,63,63,63,63,32,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63));
    } finally {
      setStudentLoading(false);
    }
  }

  async function handleStaffLogin(e) {
    e.preventDefault();
    setStaffErr("");
    setStaffLoading(true);
    try {
      const res = await apiFetch("/api/auth/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staff_code: staffCodeInput.trim(),
          password: staffPassInput.trim(),
          role: staffRoleInput
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStaffErr(data.error || data.message || String.fromCharCode(63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,63,63));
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
        staff_code: rawStaff.staff_code || staffCodeInput.trim(),
        full_name: rawStaff.full_name || "Staff Member",
        role: resolvedRole
      };
      safeSetStorage("ethio_uni_staff", JSON.stringify(staffObj));
      safeRemoveStorage("ethio_uni_student");
      setStudentUser(null);
      setStaffUser(staffObj);
      setActivePage("dashboard");
    } catch {
      setStaffErr(String.fromCharCode(63,63,63,63,63,63,32,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63));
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
    const displayCode = studentUser?.institution_student_id || staffUser?.staff_code || "";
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
          gap: 12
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
              letterSpacing: 0.4
            }}
          >
            ROLE: {activeRoleMeta.label}
          </span>
          <div
            style={{
              marginTop: 8,
              fontSize: 15,
              fontWeight: 700,
              color: "#f8fafc"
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
        textAlign: "left"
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
          zIndex: 100
        }}
      >
        <div
          onClick={() => setActivePage("home")}
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 10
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
                border: "2px solid #38bdf8"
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
                fontSize: 15
              }}
            >
              INU
            </span>
          )}
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#fff" }}>
              {String.fromCharCode(63,63,63,63,63,32,63,63,63,63,63,63)} (Injibara University)
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              Explore Your Potential! ? {String.fromCharCode(63,63,63,63,63,32,63,63,63,63,33)}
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
                fontWeight: 800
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
            {String.fromCharCode(63,63,63)} (Home)
          </button>
          <button
            type="button"
            onClick={() => setActivePage("about")}
            style={navBtnStyle(activePage === "about")}
          >
            {String.fromCharCode(63,63,32,63,63,63,63,63,63,63)} (About)
          </button>

          {!studentUser && !staffUser ? (
            <button
              type="button"
              onClick={() => openLoginPage("student")}
              style={navBtnStyle(activePage === "login", "#0284c7")}
            >
              {String.fromCharCode(63,63,63,63)} (Login)
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setActivePage("dashboard")}
                style={navBtnStyle(activePage === "dashboard", "#16a34a")}
              >
                {String.fromCharCode(63,63,63,63,63)} (Dashboard)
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
                  cursor: "pointer"
                }}
              >
                {String.fromCharCode(63,63)} (Logout)
              </button>
            </>
          )}
        </div>
      </nav>

      {activePage === "home" && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            width: "100%",
            maxWidth: 1040,
            margin: "24px auto",
            padding: "0 16px"
          }}
        >
          <section
            style={{
              ...cardStyle,
              background: "linear-gradient(135deg, rgba(6,78,59,0.96), rgba(15,23,42,0.95))",
              border: "1px solid rgba(52,211,153,0.35)",
              borderRadius: 16,
              padding: "clamp(16px, 3vw, 26px)",
              boxShadow: "0 12px 28px rgba(2,6,23,0.42)"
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
                  flexShrink: 0
                }}
              />
              <div style={{ flex: "1 1 240px", minWidth: 0 }}>
                <div style={{ fontSize: "clamp(20px, 2.8vw, 26px)", fontWeight: 900, color: "#ffffff", lineHeight: 1.2 }}>
                  INJIBARA UNIVERSITY
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#fde047", marginTop: 4 }}>
                  {String.fromCharCode(63,63,63,63,63,32,63,63,63,63,63,63)}
                </div>
                <div style={{ color: "#d1fae5", fontSize: 13.5, marginTop: 4, fontWeight: 600 }}>
                  Explore Your Creative Potentials! ? {String.fromCharCode(63,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63)}
                </div>
              </div>
            </div>

            <p style={{ color: "#ecfdf5", lineHeight: 1.75, margin: "14px 0 0", fontSize: "clamp(13.5px, 1.8vw, 15px)" }}>
              {String.fromCharCode(63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,32,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,32,40,66,108,111,99,107,115,41,63,32,63,63,63,63,63,63,63,32,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,63,32,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,32,63,63,63,32,63,63,63,32,63,63,63,32,63,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,32,63,63,63,63,32,63,63,32,63,63,32,63,63,63,63,32,63,63,63,32,63,63,63,63,32,63,63,63,63,63,63)}
            </p>
          </section>

          <section
            style={{
              ...cardStyle,
              background: "rgba(15,23,42,0.92)",
              border: "1px solid rgba(148,163,184,0.25)",
              borderRadius: 16,
              padding: "clamp(16px, 3vw, 24px)"
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, color: "#fde047", marginBottom: 16 }}>
              {String.fromCharCode(63,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63,32,40,67,97,109,112,117,115,32,80,104,111,116,111,115,32,38,32,68,101,115,99,114,105,112,116,105,111,110,115,41)}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {CAMPUS_GALLERY.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "rgba(6,78,59,0.32)",
                    borderRadius: 14,
                    overflow: "hidden",
                    border: "1px solid rgba(110,231,183,0.24)"
                  }}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    onError={(e) => {
                      if (!e.currentTarget.dataset.fb && item.fallback) {
                        e.currentTarget.dataset.fb = "1";
                        e.currentTarget.src = item.fallback;
                      }
                    }}
                    style={{
                      width: "100%",
                      maxHeight: 380,
                      objectFit: "cover",
                      display: "block"
                    }}
                  />
                  <div
                    style={{
                      padding: "14px 16px",
                      background: "rgba(9,30,56,0.92)",
                      borderTop: "1px solid rgba(110,231,183,0.2)"
                    }}
                  >
                    <div style={{ fontWeight: 800, color: "#fde047", fontSize: 15, marginBottom: 6 }}>
                      {item.title}
                    </div>
                    <p style={{ color: "#ecfdf5", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activePage === "about" && (
        <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 20px" }}>
          <section style={cardStyle}>
            <h2 style={cardTitleStyle}>{String.fromCharCode(63,63,32,63,63,63,63,63,32,63,63,63,63,63,63)} (About Injibara University)</h2>
            <p style={{ color: "#e2e8f0", lineHeight: 1.7 }}>
              {String.fromCharCode(63,63,63,63,63,32,63,63,63,63,63,63,32,63,63,63,63,32,63,63,63,63,32,63,63,32,63,63,63,63,63,32,63,63,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,32,63,63,63,63,32,63,63,63,63,63,32,63,63,63,63,63,32,63,63,63,32,63,63,63)}
            </p>
            <div style={{ marginTop: 14, display: "grid", gap: 8 }}>
              {COLLEGES.map((col, i) => (
                <div key={i} style={{ color: "#cbd5e1", fontSize: 14 }}>? {col}</div>
              ))}
            </div>
          </section>
          {renderRoleDashboard()}
        </main>
      )}

      {activePage === "login" && (
        <main style={{ maxWidth: 520, margin: "32px auto", padding: "0 16px" }}>
          <section style={cardStyle}>
            <h2 style={cardTitleStyle}>{String.fromCharCode(63,63,63,63)} (Login)</h2>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setLoginTab("student")}
                style={navBtnStyle(loginTab === "student", "#0284c7")}
              >
                {String.fromCharCode(63,63,63)} (Student)
              </button>
              <button
                type="button"
                onClick={() => setLoginTab("staff")}
                style={navBtnStyle(loginTab === "staff", "#16a34a")}
              >
                {String.fromCharCode(63,63,63,63,32,47,32,63,63,63,63)} (Staff)
              </button>
            </div>

            {loginTab === "student" ? (
              <form onSubmit={handleStudentLogin} style={{ display: "grid", gap: 12 }}>
                <div>
                  <label style={glowLabelStyle}>{String.fromCharCode(63,63,63,63,32,63,63,63,63,63,32,40,83,116,117,100,101,110,116,32,73,68,41)}</label>
                  <input
                    type="text"
                    value={studentIdInput}
                    onChange={(e) => setStudentIdInput(e.target.value)}
                    style={glowInputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={glowLabelStyle}>{String.fromCharCode(63,63,63,63,32,63,63,32,40,80,97,115,115,119,111,114,100,41)}</label>
                  <input
                    type="password"
                    value={studentPassInput}
                    onChange={(e) => setStudentPassInput(e.target.value)}
                    style={glowInputStyle}
                    required
                  />
                </div>
                {studentErr && <div style={{ color: "#fca5a5", fontSize: 13 }}>{studentErr}</div>}
                <button
                  type="submit"
                  disabled={studentLoading}
                  style={{
                    background: "#0284c7",
                    color: "#fff",
                    border: "none",
                    padding: "10px 16px",
                    borderRadius: 10,
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  {studentLoading ? String.fromCharCode(63,63,63,63,63,32,63,63,46,46,46) : `${String.fromCharCode(63,63)} (Login)`}
                </button>
              </form>
            ) : (
              <form onSubmit={handleStaffLogin} style={{ display: "grid", gap: 12 }}>
                <div>
                  <label style={glowLabelStyle}>{String.fromCharCode(63,63,32,40,82,111,108,101,41)}</label>
                  <select
                    value={staffRoleInput}
                    onChange={(e) => setStaffRoleInput(e.target.value)}
                    style={glowInputStyle}
                  >
                    <option value="teacher">Teacher</option>
                    <option value="head">Department Head</option>
                    <option value="dean">Dean</option>
                    <option value="staff">Staff / Registrar</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label style={glowLabelStyle}>{String.fromCharCode(63,63,63,63,63,32,63,63,32,40,83,116,97,102,102,32,67,111,100,101,41)}</label>
                  <input
                    type="text"
                    value={staffCodeInput}
                    onChange={(e) => setStaffCodeInput(e.target.value)}
                    style={glowInputStyle}
                    required
                  />
                </div>
                <div>
                  <label style={glowLabelStyle}>{String.fromCharCode(63,63,63,63,32,63,63,32,40,80,97,115,115,119,111,114,100,41)}</label>
                  <input
                    type="password"
                    value={staffPassInput}
                    onChange={(e) => setStaffPassInput(e.target.value)}
                    style={glowInputStyle}
                    required
                  />
                </div>
                {staffErr && <div style={{ color: "#fca5a5", fontSize: 13 }}>{staffErr}</div>}
                <button
                  type="submit"
                  disabled={staffLoading}
                  style={{
                    background: "#16a34a",
                    color: "#fff",
                    border: "none",
                    padding: "10px 16px",
                    borderRadius: 10,
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  {studentLoading ? String.fromCharCode(63,63,63,63,63,32,63,63,46,46,46) : `${String.fromCharCode(63,63)} (Login)`}
                </button>
              </form>
            )}
          </section>
        </main>
      )}

      {activePage === "dashboard" && (
        <main style={{ maxWidth: 1160, margin: "0 auto", padding: "24px 16px" }}>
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
    cursor: "pointer"
  };
}

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 14,
  padding: 24
};

const cardTitleStyle = {
  color: "#facc15",
  fontSize: 19,
  fontWeight: 700,
  marginTop: 0,
  marginBottom: 10
};

const glowLabelStyle = {
  display: "block",
  textAlign: "center",
  fontSize: 13,
  fontWeight: 600,
  color: "#cbd5e1",
  marginBottom: 6
};

const glowInputStyle = {
  width: "100%",
  padding: "11px 14px",
  borderRadius: 14,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 14,
  boxSizing: "border-box"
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
          margin: "16px"
        }
      },
      React.createElement("h3", { style: { marginTop: 0, color: "#38bdf8" } }, "Student Dashboard"),
      React.createElement("p", null, "Name: ", String(u.full_name || u.name || "")),
      React.createElement("p", null, "ID: ", String(u.institution_student_id || u.student_id || "")),
      React.createElement(
        "p",
        { style: { color: "#fca5a5", fontSize: "13px", whiteSpace: "pre-wrap" } },
        "Error: ",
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
      errText: (error && (error.message || String(error))) || "Render error",
      stackText: error && error.stack ? String(error.stack).slice(0, 900) : ""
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
            fontFamily: "sans-serif"
          }
        },
        React.createElement("h2", { style: { marginTop: 0, color: "#38bdf8" } }, "Error"),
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
                  fontSize: "12px"
                }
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
              marginTop: "12px"
            }
          },
          "Clear Storage"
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
