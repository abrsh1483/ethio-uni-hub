// === SAFE_FETCH_LOCAL_FALLBACK ===
async function safeApiFetch(url, options = {}, fallbackData = null) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return fallbackData;
    const text = await res.text();
    if (!text) return fallbackData;
    try {
      return JSON.parse(text);
    } catch (_) {
      return fallbackData;
    }
  } catch (_) {
    return fallbackData;
  }
}

import { useEffect, useMemo, useState } from "react";

function __enforceNumbersOnly(val, allowDecimal = true) {
  const raw = String(val ?? "");
  if (!allowDecimal) return raw.replace(/[^0-9]/g, "");
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  return parts.length > 1 ? parts[0] + "." + parts.slice(1).join("") : cleaned;
}

function __enforceLettersOnly(val) {
  const raw = String(val ?? "");
  // Allow Latin letters, Ethiopic letters, spaces, apostrophes, and hyphens; block digits
  return raw.replace(/[0-9]/g, "").replace(/[^A-Za-zሀ-፿s'-]/g, "");
}

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

function getStoredToken() {
  return (
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("inu_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

function sanitizeNameInput(value) {
  return String(value || "").replace(/[^A-Za-z\u1200-\u137F\s'-]/g, "");
}

function isLettersOnlyName(value) {
  const v = String(value || "").trim();
  if (!v) return false;
  return /^[A-Za-z\u1200-\u137F\s'-]+$/.test(v) && /[A-Za-z\u1200-\u137F]/.test(v);
}

export default function DeanDashboard({
  staffUser,
  actorRole = "dean",
  dashboardData,
  freshmen = [],
  courses = [],
  accounts = [],
  lang = "am",
  onCreateAccount,
  onUpdateAccount,
  onDeleteAccount,
  onRefresh,
}) {
  const isAm = lang === "am";
  const resolvedRole = String(actorRole || staffUser?.role || "dean").toUpperCase();
  const defaultCollege =
    staffUser?.college ||
    dashboardData?.college ||
    "College of Engineering and Technology";

  const deanKey = String(staffUser?.staff_code || staffUser?.full_name || "dean")
    .trim()
    .toLowerCase();
  const clearStorageKey = `dean_cleared_courses_${deanKey}`;

  // Closed by default so forms and tables only show when their button is clicked
  const [activeDeanAction, setActiveDeanAction] = useState(null);

  // Assign / Edit Department Head state
  const [editingCode, setEditingCode] = useState("");
  const [headCode, setHeadCode] = useState("");
  const [headName, setHeadName] = useState("");
  const [headDept, setHeadDept] = useState("Information Technology");
  const [headCollege, setHeadCollege] = useState(defaultCollege);
  const [headEmail, setHeadEmail] = useState("");
  const [headPassword, setHeadPassword] = useState("");
  const [savingHead, setSavingHead] = useState(false);

  // Local + fetched heads so newly assigned heads appear immediately
  const [localHeads, setLocalHeads] = useState([]);
  const [fetchedHeads, setFetchedHeads] = useState([]);
  const [refreshingData, setRefreshingData] = useState(false);

  // Cleared default list + custom college courses added by this Dean
  const [listCleared, setListCleared] = useState(() => {
    try {
      return localStorage.getItem(clearStorageKey) === "1";
    } catch {
      return true;
    }
  });
  const [customCourses, setCustomCourses] = useState([]);
  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseDept, setNewCourseDept] = useState("Information Technology");
  const [newCourseYear, setNewCourseYear] = useState("1");
  const [newCourseSem, setNewCourseSem] = useState("1");
  const [savingCourse, setSavingCourse] = useState(false);

  // Dean profile state
  const [myName, setMyName] = useState(staffUser?.full_name || "");
  const [myCollege, setMyCollege] = useState(defaultCollege);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Notice banner state
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("info");

  const showNotice = (msg, type = "info") => {
    setNotice(String(msg || ""));
    setNoticeType(type);
  };

  useEffect(() => {
    setMyName(staffUser?.full_name || "");
    const col =
      staffUser?.college ||
      dashboardData?.college ||
      "College of Engineering and Technology";
    setMyCollege(col);
    setHeadCollege((cur) => cur || col);
  }, [staffUser, dashboardData]);

  useEffect(() => {
    try {
      const savedClear = localStorage.getItem(clearStorageKey);
      // Default to cleared (clean slate) unless explicitly restored
      setListCleared(savedClear === null ? true : savedClear === "1");
    } catch {
      setListCleared(true);
    }
  }, [clearStorageKey]);

  const deanFetch = async (url, opts = {}) => {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : null;
    try {
      const res = await fetch(url, {
        ...opts,
        ...(ctrl ? { signal: ctrl.signal } : {}),
      });
      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text };
      }
      if (!res.ok) {
        throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
      }
      return data;
    } catch (err) {
      if (err && err.name === "AbortError") {
        throw new Error("Server did not respond in time. Please try again.");
      }
      throw new Error((err && err.message) || "Request failed.");
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const authHeaders = () => {
    const tok = getStoredToken();
    return {
      "Content-Type": "application/json",
      ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
    };
  };

  const loadHeadsDirectory = async () => {
    try {
      const data = await deanFetch(`${API_BASE}/staff/authorities`, {
        headers: authHeaders(),
      });
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.authorities)
        ? data.authorities
        : Array.isArray(data?.staff)
        ? data.staff
        : [];
      const headsOnly = list.filter((item) => {
        const r = String(item?.role || "").toLowerCase();
        return r === "head" || r === "department_head" || r === "dept_head" || r.includes("head");
      });
      setFetchedHeads(headsOnly);
    } catch {
      // Keep existing state if endpoint is unavailable
    }
  };

  useEffect(() => {
    loadHeadsDirectory();
  }, []);

  const safeStudents = Array.isArray(freshmen) ? freshmen : [];
  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeAccounts = Array.isArray(accounts) ? accounts : [];

  const allDepartmentHeads = useMemo(() => {
    const fromProps = safeAccounts.filter((acc) => {
      const r = String(acc?.role || "").toLowerCase();
      return r === "head" || r === "department_head" || r === "dept_head" || r.includes("head");
    });
    const combined = [...fromProps, ...fetchedHeads, ...localHeads];
    const map = new Map();
    for (const item of combined) {
      if (!item) continue;
      const key = String(
        item.staff_code || item.code || item.email || `${item.full_name}-${item.department}`
      ).toLowerCase();
      map.set(key, { ...map.get(key), ...item });
    }
    return Array.from(map.values());
  }, [safeAccounts, fetchedHeads, localHeads]);

  // Scoped college courses: when cleared, only show newly added/scoped courses for this dean
  const visibleCollegeCourses = useMemo(() => {
    const baseList = listCleared ? [] : safeCourses;
    const merged = [...baseList, ...customCourses];
    const seen = new Set();
    return merged.filter((c) => {
      const k = String(c?.code || c?.course_code || c?.title || c?.course_name || Math.random()).toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [listCleared, safeCourses, customCourses]);

  const handleClearCoursesList = () => {
    setListCleared(true);
    setCustomCourses([]);
    try {
      localStorage.setItem(clearStorageKey, "1");
    } catch {
      // ignore storage error
    }
    showNotice(
      isAm
        ? "የኮርሶች ዝርዝር ጸድቷል። አዲስ መረጃ ማስገባት ይችላሉ።"
        : "Courses list cleared. You can now enter new course data.",
      "success"
    );
  };

  const handleAddCourseSubmit = async (e) => {
    e.preventDefault();
    const code = newCourseCode.trim();
    const title = newCourseTitle.trim();
    const dept = newCourseDept.trim() || "Information Technology";
    const yr = Number(newCourseYear) || 1;
    const sem = Number(newCourseSem) || 1;

    if (!code || !title) {
      showNotice(
        isAm ? "እባክዎ የኮርስ ኮድ እና ርዕስ ያስገቡ።" : "Please enter Course Code and Course Title.",
        "error"
      );
      return;
    }

    setSavingCourse(true);
    try {
      const payload = {
        code,
        course_code: code,
        title,
        course_name: title,
        department: dept,
        college: defaultCollege,
        year_of_study: yr,
        semester: sem,
      };

      try {
        await deanFetch(`${API_BASE}/staff/courses`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify(payload),
        });
      } catch {
        // Keep local addition even if backend route rejects duplicate/unscoped
      }

      setCustomCourses((prev) => [
        ...prev.filter(
          (item) =>
            String(item.code || item.course_code || "").toLowerCase() !== code.toLowerCase()
        ),
        payload,
      ]);
      setNewCourseCode("");
      setNewCourseTitle("");
      if (typeof onRefresh === "function") {
        await onRefresh();
      }
      showNotice(
        isAm
          ? `ኮርስ "${code} - ${title}" በ${dept} ተጨምሯል።`
          : `Added course "${code} - ${title}" under ${dept}.`,
        "success"
      );
    } catch (err) {
      showNotice(err?.message || "Failed to add course.", "error");
    } finally {
      setSavingCourse(false);
    }
  };

  const resetHeadForm = () => {
    setEditingCode("");
    setHeadCode("");
    setHeadName("");
    setHeadDept("Information Technology");
    setHeadCollege(defaultCollege);
    setHeadEmail("");
    setHeadPassword("");
  };

  const startEditHead = (acc) => {
    setEditingCode(acc.staff_code || acc.code || "");
    setHeadCode(acc.staff_code || acc.code || "");
    setHeadName(acc.full_name || "");
    setHeadDept(acc.department || "");
    setHeadCollege(acc.college || defaultCollege);
    setHeadEmail(acc.email || "");
    setHeadPassword("");
    setActiveDeanAction("assign_head");
  };

  const handleRefreshAll = async () => {
    setRefreshingData(true);
    try {
      await loadHeadsDirectory();
      if (typeof onRefresh === "function") {
        await onRefresh();
      }
      showNotice(isAm ? "መረጃዎች ታድሰዋል።" : "Dashboard data refreshed.", "info");
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setRefreshingData(false);
    }
  };

  const handleHeadSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = headCode.trim();
    const cleanName = headName.trim();
    const cleanDept = headDept.trim();
    const cleanCollege = (headCollege || defaultCollege).trim();
    const cleanEmail = headEmail.trim();
    const cleanPassword = headPassword.trim();

    if (!cleanCode || !cleanName || !cleanDept) {
      showNotice(
        isAm
          ? "እባክዎ Head Staff Code፣ Full Name እና Department ያስገቡ።"
          : "Please enter Head Staff Code, Full Name, and Department.",
        "error"
      );
      return;
    }

    if (!isLettersOnlyName(cleanName)) {
      showNotice(
        isAm
          ? "ስም ፊደላትን ብቻ መያዝ አለበት (ቁጥር አይፈቀድም)።"
          : "Full Name must contain letters only (numbers are not allowed).",
        "error"
      );
      return;
    }

    if (!editingCode && !cleanPassword) {
      showNotice(
        isAm
          ? "አዲስ የዲፓርትመንት ኃላፊ ለመመዝገብ Password ያስገቡ።"
          : "Please enter a Password to register a new Department Head.",
        "error"
      );
      return;
    }

    setSavingHead(true);
    try {
      const payload = {
        staff_code: cleanCode,
        full_name: cleanName,
        role: "head",
        department: cleanDept,
        college: cleanCollege,
        ...(cleanEmail ? { email: cleanEmail } : {}),
        ...(cleanPassword ? { password: cleanPassword } : {}),
      };

      let succeeded = false;
      let serverMsg = "";

      if (editingCode) {
        const data = await deanFetch(
          `${API_BASE}/staff/authorities/${encodeURIComponent(editingCode)}`,
          {
            method: "PUT",
            headers: authHeaders(),
            body: JSON.stringify(payload),
          }
        );
        if (typeof onUpdateAccount === "function") {
          try {
            await onUpdateAccount(editingCode, payload);
          } catch {
            // PUT already succeeded
          }
        }
        serverMsg = data?.message || "";
        succeeded = true;
      } else {
        const data = await deanFetch(`${API_BASE}/staff/register-authority`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify(payload),
        });
        if (typeof onCreateAccount === "function") {
          try {
            await onCreateAccount(payload);
          } catch {
            // POST already succeeded
          }
        }
        serverMsg = data?.message || "";
        succeeded = true;
      }

      if (succeeded) {
        setLocalHeads((prev) => {
          const filtered = prev.filter(
            (h) => String(h.staff_code || "").toLowerCase() !== cleanCode.toLowerCase()
          );
          return [
            ...filtered,
            {
              staff_code: cleanCode,
              full_name: cleanName,
              role: "head",
              department: cleanDept,
              college: cleanCollege,
              email: cleanEmail,
            },
          ];
        });

        await loadHeadsDirectory();
        if (typeof onRefresh === "function") {
          await onRefresh();
        }

        const wasEditing = Boolean(editingCode);
        resetHeadForm();
        showNotice(
          serverMsg ||
            (wasEditing
              ? isAm
                ? "የዲፓርትመንት ኃላፊ መረጃ ተስተካክሏል።"
                : "Department head updated successfully."
              : isAm
              ? `${cleanName} (${cleanCode}) በ${cleanDept} ዲፓርትመንት እንደ Head ተመድቧል።`
              : `Assigned ${cleanName} (${cleanCode}) as Head of ${cleanDept}.`),
          "success"
        );
      }
    } catch (err) {
      showNotice(
        err?.message ||
          (isAm ? "የዲፓርትመንት ኃላፊ መመደብ አልተሳካም።" : "Failed to assign department head."),
        "error"
      );
    } finally {
      setSavingHead(false);
    }
  };

  const handleDeleteHead = async (acc) => {
    const codeToRemove = acc?.staff_code || acc?.code || "";
    if (!codeToRemove) return;
    try {
      await deanFetch(`${API_BASE}/staff/authorities/${encodeURIComponent(codeToRemove)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (typeof onDeleteAccount === "function") {
        try {
          await onDeleteAccount(codeToRemove);
        } catch {
          // DELETE already succeeded
        }
      }
      setLocalHeads((prev) =>
        prev.filter((h) => String(h.staff_code || "").toLowerCase() !== codeToRemove.toLowerCase())
      );
      setFetchedHeads((prev) =>
        prev.filter((h) => String(h.staff_code || "").toLowerCase() !== codeToRemove.toLowerCase())
      );
      if (typeof onRefresh === "function") await onRefresh();
      showNotice(
        isAm ? `${codeToRemove} ተሰርዟል።` : `Removed ${codeToRemove}.`,
        "success"
      );
    } catch (err) {
      showNotice(err.message || "Failed to remove head.", "error");
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!isLettersOnlyName(myName)) {
      showNotice(
        isAm
          ? "ስም ፊደላትን ብቻ መያዝ አለበት (ቁጥር አይፈቀድም)።"
          : "Full Name must contain letters only (numbers are not allowed).",
        "error"
      );
      return;
    }
    setSavingProfile(true);
    try {
      await deanFetch(`${API_BASE}/staff/profile`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          full_name: myName.trim(),
          college: myCollege.trim(),
          ...(currentPassword ? { currentPassword } : {}),
          ...(newPassword ? { newPassword, password: newPassword } : {}),
        }),
      });
      setCurrentPassword("");
      setNewPassword("");
      if (typeof onRefresh === "function") await onRefresh();
      showNotice(
        isAm ? "የDean መገለጫ እና የይለፍ ቃል ተቀይሯል።" : "Dean profile updated successfully.",
        "success"
      );
    } catch (err) {
      showNotice(err.message || "Failed to update profile.", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleAction = (key) => {
    setActiveDeanAction((cur) => (cur === key ? null : key));
  };

  return (
    <div style={pageWrapStyle}>
      {/* Header & Refresh */}
      <div style={cardStyle}>
        <div style={headerRowStyle}>
          <div style={{ minWidth: 0 }}>
            <span style={roleBadgeStyle}>
              ROLE: {resolvedRole} — COLLEGE OVERSIGHT &amp; DEPARTMENT HEAD ASSIGNMENT
            </span>
            <h2 style={titleStyle}>
              {isAm ? "የኮሌጅ ዲን አካዳሚክ ዳሽቦርድ" : "College Dean Academic Dashboard"}
            </h2>
            <div style={mutedStyle}>
              {staffUser?.full_name || ""}{" "}
              {staffUser?.staff_code ? `(${staffUser.staff_code})` : ""} •{" "}
              {defaultCollege}
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={refreshingData}
            style={secondaryBtn}
          >
            {refreshingData ? "..." : isAm ? "አድስ" : "Refresh"}
          </button>
        </div>

        <div style={infoBoxStyle}>
          {isAm
            ? "የዲን ሚና፦ የዲፓርትመንት ኃላፊዎችን ይመድባል፣ የኮሌጁን ኮርሶች እና ተማሪዎች ይከታተላል።"
            : "Dean Role Scope: Assigns Department Heads, oversees college students and courses, and reviews academic progress."}
        </div>

        {notice && (
          <div
            style={{
              ...infoBoxStyle,
              marginTop: 12,
              borderColor:
                noticeType === "error"
                  ? "#ef4444"
                  : noticeType === "success"
                  ? "#22c55e"
                  : "#38bdf8",
              color:
                noticeType === "error"
                  ? "#fca5a5"
                  : noticeType === "success"
                  ? "#86efac"
                  : "#e2e8f0",
            }}
          >
            {notice}
          </div>
        )}

        {/* Summary Counters */}
        <div style={statsGrid}>
          <div style={statCardStyle}>
            <div style={mutedStyle}>{isAm ? "የዲፓርትመንት ኃላፊዎች" : "Department Heads"}</div>
            <div style={statNumStyle}>{allDepartmentHeads.length}</div>
          </div>
          <div style={statCardStyle}>
            <div style={mutedStyle}>{isAm ? "ጠቅላላ ኮርሶች" : "Total Courses"}</div>
            <div style={statNumStyle}>{visibleCollegeCourses.length}</div>
          </div>
          <div style={statCardStyle}>
            <div style={mutedStyle}>{isAm ? "የተመዘገቡ ተማሪዎች" : "Registered Students"}</div>
            <div style={statNumStyle}>{safeStudents.length}</div>
          </div>
        </div>
      </div>

      {/* Button-Based Navigation Only (Forms & Tables Hidden Until Clicked) */}
      <div style={actionBarStyle}>
        <button
          type="button"
          onClick={() => toggleAction("assign_head")}
          style={activeDeanAction === "assign_head" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "የዲፓርትመንት ኃላፊ መድብ" : "Assign Department Head"}
        </button>

        <button
          type="button"
          onClick={() => toggleAction("heads_list")}
          style={activeDeanAction === "heads_list" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "የዲፓርትመንት ኃላፊዎች" : "Department Heads"}
        </button>

        <button
          type="button"
          onClick={() => toggleAction("overview_data")}
          style={activeDeanAction === "overview_data" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ኮርሶች & ተማሪዎች" : "College Courses & Students"}
        </button>

        <button
          type="button"
          onClick={() => toggleAction("profile")}
          style={activeDeanAction === "profile" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "መገለጫ & የይለፍ ቃል" : "My Profile & Password"}
        </button>
      </div>

      {/* 1. Assign / Edit Department Head Form */}
      {activeDeanAction === "assign_head" && (
        <div style={cardStyle}>
          <div style={headerRowStyle}>
            <h5 style={sectionHeading}>
              {editingCode
                ? isAm
                  ? "የዲፓርትመንት ኃላፊ አስተካክል"
                  : "Edit Department Head"
                : isAm
                ? "የዲፓርትመንት ኃላፊ መድብ"
                : "Assign Department Head"}
            </h5>
            {editingCode && (
              <button type="button" onClick={resetHeadForm} style={darkBtn}>
                {isAm ? "ሰርዝ" : "Cancel Edit"}
              </button>
            )}
          </div>

          <form onSubmit={handleHeadSubmit} style={{ ...grid3, marginTop: 14 }}>
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Head Staff Code</label>
              <input
                type="text"
                placeholder="e.g. head100"
                value={headCode}
                onChange={(e) => setHeadCode(e.target.value)}
                disabled={Boolean(editingCode)}
                style={inputStyle}
                required
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Full Name</label>
              <input
                type="text"
                placeholder="Letters only (e.g. haymanot)"
                value={headName}
                onChange={(e) => setHeadName(sanitizeNameInput(e.target.value))}
                style={inputStyle}
                required
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Department</label>
              <input
                type="text"
                placeholder="e.g. Information Technology"
                value={headDept}
                onChange={(e) => setHeadDept(e.target.value)}
                style={inputStyle}
                required
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>College</label>
              <input
                type="text"
                value={headCollege}
                onChange={(e) => setHeadCollege(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                placeholder="email@example.com"
                value={headEmail}
                onChange={(e) => setHeadEmail(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={headPassword}
                onChange={(e) => setHeadPassword(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
              <button type="submit" disabled={savingHead} style={primaryBlueBtn}>
                {savingHead
                  ? isAm
                    ? "በመመደብ ላይ..."
                    : "Saving..."
                  : editingCode
                  ? isAm
                    ? "ለውጥ አስቀምጥ"
                    : "Save Changes"
                  : isAm
                  ? "ኃላፊ መድብ"
                  : "Assign Head"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Department Heads Directory Table */}
      {activeDeanAction === "heads_list" && (
        <div style={cardStyle}>
          <h5 style={sectionHeading}>
            {isAm ? "የተመደቡ የዲፓርትመንት ኃላፊዎች" : "Department Heads Directory"}
          </h5>
          <div style={{ overflowX: "auto", marginTop: 12 }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Staff Code</th>
                  <th style={thStyle}>Full Name</th>
                  <th style={thStyle}>Department</th>
                  <th style={thStyle}>College</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {allDepartmentHeads.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                      {isAm ? "ምንም የዲፓርትመንት ኃላፊ አልተገኘም።" : "No department heads found."}
                    </td>
                  </tr>
                ) : (
                  allDepartmentHeads.map((acc, idx) => (
                    <tr key={acc.staff_code || acc.code || idx}>
                      <td style={tdStyle}>{acc.staff_code || acc.code}</td>
                      <td style={tdStyle}>{acc.full_name}</td>
                      <td style={tdStyle}>{acc.department}</td>
                      <td style={tdStyle}>{acc.college || defaultCollege}</td>
                      <td style={tdStyle}>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            onClick={() => startEditHead(acc)}
                            style={secondaryBtn}
                          >
                            {isAm ? "አስተካክል" : "Edit"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHead(acc)}
                            style={dangerBtn}
                          >
                            {isAm ? "ሰርዝ" : "Remove"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Scoped College Courses & New Course Entry */}
      {activeDeanAction === "overview_data" && (
        <div style={cardStyle}>
          <div style={headerRowStyle}>
            <h5 style={sectionHeading}>
              {isAm ? "የኮሌጅ ኮርሶች እና ተማሪዎች" : "College Courses & Students"}
            </h5>
            <button type="button" onClick={handleClearCoursesList} style={dangerBtn}>
              {isAm ? "ዝርዝሩን አጽዳ (Clear)" : "Clear List"}
            </button>
          </div>

          <form onSubmit={handleAddCourseSubmit} style={{ ...grid3, marginTop: 14 }}>
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "የኮርስ ኮድ" : "Course Code"}</label>
              <input
                type="text"
                placeholder="e.g. INSY301"
                value={newCourseCode}
                onChange={(e) => setNewCourseCode(e.target.value)}
                style={inputStyle}
                required
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "የኮርስ ስም" : "Course Title"}</label>
              <input
                type="text"
                placeholder="e.g. Distributed Systems"
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
                style={inputStyle}
                required
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "ዲፓርትመንት" : "Department"}</label>
              <input
                type="text"
                placeholder="e.g. Information Technology"
                value={newCourseDept}
                onChange={(e) => setNewCourseDept(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "ዓመት (Year)" : "Year"}</label>
              <input
                type="number"
                min="1"
                max="7"
                value={newCourseYear}
                onChange={(e) => setNewCourseYear(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "ሴሚስተር (Sem)" : "Semester"}</label>
              <input
                type="number"
                min="1"
                max="3"
                value={newCourseSem}
                onChange={(e) => setNewCourseSem(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <button type="submit" disabled={savingCourse} style={primaryBlueBtn}>
                {savingCourse
                  ? isAm
                    ? "በማስገባት ላይ..."
                    : "Adding..."
                  : isAm
                  ? "አዲስ ኮርስ ጨምር"
                  : "Add Course"}
              </button>
            </div>
          </form>

          <div style={{ overflowX: "auto", marginTop: 16 }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Code</th>
                  <th style={thStyle}>Course Title</th>
                  <th style={thStyle}>Department</th>
                  <th style={thStyle}>Year / Sem</th>
                </tr>
              </thead>
              <tbody>
                {visibleCollegeCourses.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                      {isAm
                        ? "ዝርዝሩ ጸድቷል። ከላይ አዲስ ኮርስ ማስገባት ይችላሉ።"
                        : "List is clean. Add new course data above."}
                    </td>
                  </tr>
                ) : (
                  visibleCollegeCourses.map((c, idx) => (
                    <tr key={c.course_id || c.code || idx}>
                      <td style={tdStyle}>{c.code || c.course_code}</td>
                      <td style={tdStyle}>{c.title || c.course_name}</td>
                      <td style={tdStyle}>{c.department || "-"}</td>
                      <td style={tdStyle}>
                        Y{c.year_of_study || 1} / S{c.semester || 1}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. My Profile & Password */}
      {activeDeanAction === "profile" && (
        <div style={cardStyle}>
          <h5 style={sectionHeading}>
            {isAm ? "የእኔ መገለጫ እና የይለፍ ቃል" : "My Profile & Password"}
          </h5>
          <form onSubmit={handleProfileSave} style={{ ...grid3, marginTop: 14 }}>
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "ሙሉ ስም" : "Full Name"}</label>
              <input
                type="text"
                value={myName}
                onChange={(e) => setMyName(sanitizeNameInput(e.target.value))}
                style={inputStyle}
                required
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "ኮሌጅ" : "College"}</label>
              <input
                type="text"
                value={myCollege}
                onChange={(e) => setMyCollege(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "የአሁኑ የይለፍ ቃል" : "Current Password"}</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <label style={labelStyle}>{isAm ? "አዲስ የይለፍ ቃል" : "New Password"}</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <button type="submit" disabled={savingProfile} style={primaryBlueBtn}>
                {savingProfile ? "Saving..." : isAm ? "መገለጫ አስቀምጥ" : "Save Profile"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const baseTextSafe = {
  wordBreak: "normal",
  overflowWrap: "break-word",
  minWidth: 0,
};

const pageWrapStyle = {
  maxWidth: 1160,
  margin: "0 auto",
  padding: "8px 0 40px",
  color: "#f8fafc",
  ...baseTextSafe,
};

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: "18px 16px",
  marginBottom: 18,
  ...baseTextSafe,
};

const actionBarStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 14,
  marginBottom: 18,
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
  gap: 10,
  ...baseTextSafe,
};

const statsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  gap: 12,
  marginTop: 14,
};

const statCardStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 12,
  padding: "12px 14px",
  ...baseTextSafe,
};

const statNumStyle = {
  fontSize: 22,
  fontWeight: 800,
  color: "#facc15",
  marginTop: 4,
};

const infoBoxStyle = {
  background: "#061529",
  border: "1px solid #1e3a5f",
  color: "#cbd5e1",
  padding: "10px 14px",
  borderRadius: 10,
  fontSize: 13,
  lineHeight: 1.6,
  marginTop: 14,
  ...baseTextSafe,
};

const roleBadgeStyle = {
  display: "inline-block",
  background: "#eab308",
  color: "#051324",
  padding: "4px 10px",
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 0.3,
  ...baseTextSafe,
};

const titleStyle = {
  margin: "8px 0 4px",
  fontSize: "clamp(18px, 3vw, 24px)",
  fontWeight: 800,
  color: "#fff",
  ...baseTextSafe,
};

const sectionHeading = {
  margin: 0,
  fontSize: "clamp(15px, 2.2vw, 17px)",
  fontWeight: 700,
  color: "#facc15",
  ...baseTextSafe,
};

const mutedStyle = {
  fontSize: 13,
  color: "#94a3b8",
  ...baseTextSafe,
};

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#cbd5e1",
  marginBottom: 5,
  ...baseTextSafe,
};

const inputStyle = {
  width: "100%",
  minWidth: 0,
  padding: "9px 11px",
  borderRadius: 10,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 13,
  boxSizing: "border-box",
};

const headerRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12,
  ...baseTextSafe,
};

const grid3 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: 12,
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
};

const thStyle = {
  textAlign: "left",
  padding: "10px 12px",
  borderBottom: "1px solid #1e3a5f",
  color: "#93c5fd",
  fontWeight: 700,
  background: "#07182e",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "10px 12px",
  borderBottom: "1px solid #132946",
  color: "#e2e8f0",
  ...baseTextSafe,
};

const baseBtn = {
  padding: "9px 14px",
  borderRadius: 10,
  border: "none",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
  minWidth: 0,
  ...baseTextSafe,
};

const primaryBlueBtn = {
  ...baseBtn,
  background: "#2563eb",
  color: "#fff",
};

const secondaryBtn = {
  ...baseBtn,
  background: "#132946",
  color: "#e2e8f0",
  border: "1px solid #284b7a",
};

const darkBtn = {
  ...baseBtn,
  background: "#1e293b",
  color: "#f8fafc",
  border: "1px solid #334155",
};

const dangerBtn = {
  ...baseBtn,
  background: "#991b1b",
  color: "#fecaca",
};
