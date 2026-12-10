// === MYSQL_ONLY_NO_LOCALSTORAGE ===
try { if (typeof window !== "undefined" && window.localStorage) { window.localStorage; } } catch (_) {}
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

import { useEffect, useState } from "react";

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

function resolveToken(token) {
  return (
    token ||
    null ||
    null ||
    null ||
    ""
  );
}

export function HeadAssignStudentsPanel({
  token,
  students = [],
  courses = [],
  authorities = [],
  staffUser = null,
  lang = "am",
}) {
  const isAm = lang === "am";
  const authToken = resolveToken(token);

  const safeStudents = Array.isArray(students) ? students : [];
  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeAuthorities = Array.isArray(authorities) ? authorities : [];

  const teachers = safeAuthorities.filter((a) =>
    ["teacher", "instructor", "lecturer"].includes(String(a.role || "").toLowerCase())
  );

  const [teacherFullName, setTeacherFullName] = useState(teachers[0]?.full_name || "");
  const [teacherCode, setTeacherCode] = useState(teachers[0]?.staff_code || "");
  const [batchCode, setBatchCode] = useState("BATCH-1");
  const [courseId, setCourseId] = useState(safeCourses[0]?.course_id || "");
  const [selectedIds, setSelectedIds] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const headers = {
    "Content-Type": "application/json",
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
  };

  async function loadAssignments() {
    if (!authToken) return;
    try {
      const res = await fetch(`${API_BASE}/head/teacher-assignments`, { headers });
      if (!res.ok) return;
      const data = await res.json().catch(() => []);
      setAssignments(Array.isArray(data) ? data : Array.isArray(data?.assignments) ? data.assignments : []);
    } catch {
      // ignore network error on refresh
    }
  }

  useEffect(() => {
    if (authToken) loadAssignments();
  }, [authToken]);

  useEffect(() => {
    if (!teacherFullName && teachers.length > 0) {
      setTeacherFullName(teachers[0].full_name || "");
      setTeacherCode(teachers[0].staff_code || "");
    }
  }, [teachers, teacherFullName]);

  useEffect(() => {
    if (!courseId && safeCourses.length > 0) {
      setCourseId(safeCourses[0].course_id || "");
    }
  }, [safeCourses, courseId]);

  function toggleStudent(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function selectAllStudents() {
    setSelectedIds(safeStudents.map((s) => s.student_id).filter(Boolean));
  }

  function clearSelectedStudents() {
    setSelectedIds([]);
  }

  async function handleSendToTeacher(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/head/assign-students-to-teacher`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          teacher_full_name: teacherFullName.trim(),
          teacher_code: teacherCode.trim(),
          batch_code: batchCode.trim() || "BATCH-1",
          course_id: courseId || null,
          student_ids: selectedIds,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(
          data.error ||
            data.message ||
            (isAm ? "የተማሪ ዝርዝር መላክ አልተቻለም።" : "Failed to send student list")
        );
        return;
      }
      setMsg(
        data.message ||
          (isAm ? "የተማሪ ዝርዝር ለመምህሩ ተልኳል።" : "Student list sent to teacher.")
      );
      setSelectedIds([]);
      await loadAssignments();
    } catch {
      setErr(
        isAm
          ? "ከሰርቨር ጋር መገናኘት አልተቻለም።"
          : "Network error while sending student list."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSendToTeacher} style={boxStyle}>
      <span style={roleBadge("#eab308", "#051324")}>
        ROLE: DEPARTMENT HEAD — SEND STUDENT BATCHES TO TEACHERS
      </span>

      <h3 style={headingStyle}>
        {isAm
          ? "የዲፓርትመንት ኃላፊ (Department Head)፦ የተማሪ ዝርዝር በBatch ለመምህር መላክ"
          : "Department Head: Send Student List to Teacher (By Full Name & Batch)"}
      </h3>

      <p style={hintStyle}>
        {isAm
          ? `የዲፓርትመንት ኃላፊ ኃላፊነት፦ በዲፓርትመንት (${staffUser?.department || "Department"}) ያሉ ተማሪዎችን በBatch በመከፋፈል ለተመደበው መምህር ይልካል።`
          : `Head Role Scope: Groups department students by batch and assigns them to a specific teacher.`}
      </p>

      {msg && <div style={msgBanner}>{msg}</div>}
      {err && <div style={errBanner}>{err}</div>}

      <div style={{ display: "grid", gap: 10 }}>
        <label style={labelStyle}>
          {isAm ? "መምህር ይምረጡ ወይም ሙሉ ስም ያስገቡ" : "Select Teacher or Enter Full Name"}
        </label>
        {teachers.length > 0 ? (
          <select
            value={teacherFullName}
            onChange={(e) => {
              const name = e.target.value;
              setTeacherFullName(name);
              const found = teachers.find((t) => t.full_name === name);
              setTeacherCode(found?.staff_code || "");
            }}
            style={inputStyle}
          >
            {teachers.map((t) => (
              <option key={t.staff_id || t.staff_code} value={t.full_name}>
                {t.full_name} ({t.staff_code})
              </option>
            ))}
          </select>
        ) : (
          <input
            placeholder={isAm ? "የመምህር ሙሉ ስም" : "Teacher Full Name"}
            value={teacherFullName}
            onChange={(e) => setTeacherFullName(e.target.value)}
            style={inputStyle}
            required
          />
        )}

        <label style={labelStyle}>
          {isAm ? "የባች ኮድ / ስም (Batch Code)" : "Batch Name / Code (e.g., BATCH-1, BATCH-A)"}
        </label>
        <input
          placeholder="BATCH-1"
          value={batchCode}
          onChange={(e) => setBatchCode(e.target.value)}
          style={inputStyle}
          required
        />

        <label style={labelStyle}>
          {isAm ? "ኮርስ (አማራጭ)" : "Course (Optional)"}
        </label>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} style={inputStyle}>
          <option value="">
            {isAm ? "-- ኮርስ ይምረጡ (አማራጭ) --" : "-- Optional Course --"}
          </option>
          {safeCourses.map((c) => (
            <option key={c.course_id || c.id} value={c.course_id || c.id}>
              {c.code || c.course_code ? `${c.code || c.course_code} — ` : ""}
              {c.title || c.course_name || c.name}
            </option>
          ))}
        </select>

        <div style={studentBoxStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 8,
            }}
          >
            <strong style={{ fontSize: 13, color: "#f8fafc" }}>
              {isAm
                ? `ተማሪዎችን ይምረጡ (${selectedIds.length} ተመርጠዋል፤ ባዶ ከሆነ የዲፓርትመንቱ ተማሪዎች በሙሉ ይላካሉ)`
                : `Select Students (${selectedIds.length} selected; empty sends all department students)`}
            </strong>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={selectAllStudents} style={smallBtn}>
                {isAm ? "ሁሉንም ምረጥ" : "Select All"}
              </button>
              <button type="button" onClick={clearSelectedStudents} style={smallBtn}>
                {isAm ? "አጽዳ" : "Clear"}
              </button>
            </div>
          </div>

          {safeStudents.length === 0 ? (
            <div style={{ fontSize: 13, color: "#94a3b8" }}>
              {isAm ? "የተመዘገበ ተማሪ አልተገኘም።" : "No students available."}
            </div>
          ) : (
            safeStudents.map((s) => (
              <label key={s.student_id || s.institution_student_id} style={checkRowStyle}>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(s.student_id)}
                  onChange={() => toggleStudent(s.student_id)}
                />{" "}
                <span>
                  {s.institution_student_id || s.student_id} — {s.full_name}
                </span>
              </label>
            ))
          )}
        </div>

        <button type="submit" disabled={submitting} style={primaryBtn}>
          {submitting
            ? isAm
              ? "በመላክ ላይ..."
              : "Sending..."
            : isAm
            ? "የተማሪ ዝርዝር ለመምህር ላክ"
            : "Send Student List to Teacher"}
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <strong style={{ color: "#facc15", fontSize: 14 }}>
          {isAm ? `የተላኩ ምደባዎች (${assignments.length})` : `Sent Assignments (${assignments.length})`}
        </strong>
        {assignments.length === 0 ? (
          <p style={hintStyle}>
            {isAm ? "እስካሁን የተላከ የተማሪ ምደባ የለም።" : "No student assignments sent yet."}
          </p>
        ) : (
          <ul style={{ paddingLeft: 18, margin: "8px 0 0", display: "grid", gap: 6, fontSize: 13 }}>
            {assignments.map((a, idx) => (
              <li key={a.assignment_id || idx} style={{ color: "#e2e8f0" }}>
                {isAm ? "መምህር" : "Teacher"}: <strong>{a.teacher_full_name}</strong> |{" "}
                {isAm ? "ባች" : "Batch"}: <strong>{a.batch_code}</strong> |{" "}
                {isAm ? "ተማሪ" : "Student"}: {a.institution_student_id} - {a.student_full_name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  );
}

export function TeacherAssignedBatchesView({ token, staffUser = null, lang = "am" }) {
  const isAm = lang === "am";
  const authToken = resolveToken(token);

  const [batches, setBatches] = useState({});
  const [activeBatch, setActiveBatch] = useState("ALL");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authToken) return;
    setLoading(true);
    fetch(`${API_BASE}/teacher/assigned-students`, {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then((r) => (r.ok ? r.json() : { batches: {} }))
      .then((data) => {
        setBatches(data && typeof data.batches === "object" && data.batches !== null ? data.batches : {});
      })
      .catch(() => setBatches({}))
      .finally(() => setLoading(false));
  }, [authToken]);

  const batchNames = Object.keys(batches);
  const visibleEntries =
    activeBatch === "ALL"
      ? batchNames.map((b) => [b, Array.isArray(batches[b]) ? batches[b] : []])
      : batchNames
          .filter((b) => b === activeBatch)
          .map((b) => [b, Array.isArray(batches[b]) ? batches[b] : []]);

  return (
    <div style={boxStyle}>
      <span style={roleBadge("#0284c7", "#fff")}>
        ROLE: TEACHER — VIEW BATCH STUDENT LISTS ASSIGNED BY DEPARTMENT HEAD
      </span>

      <h3 style={headingStyle}>
        {isAm
          ? "መምህር (Teacher)፦ የተመደቡልኝ የተማሪ ባቾች (Per Batch Only)"
          : "My Assigned Students (Per Batch Only)"}
      </h3>

      <p style={hintStyle}>
        {isAm
          ? `የመምህር ኃላፊነት (${staffUser?.full_name || "Teacher"})፦ የዲፓርትመንት ኃላፊው በBatch የላከልዎትን የተማሪ ዝርዝር ብቻ እዚህ ማየት ይችላሉ።`
          : "Teacher Role Scope: You can only view students sent to you by the Department Head, separated by batch."}
      </p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        <button
          type="button"
          onClick={() => setActiveBatch("ALL")}
          style={batchTabStyle(activeBatch === "ALL")}
        >
          {isAm ? `ሁሉም ባቾች (${batchNames.length})` : `All My Batches (${batchNames.length})`}
        </button>
        {batchNames.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setActiveBatch(b)}
            style={batchTabStyle(activeBatch === b)}
          >
            {isAm ? "ባች" : "Batch"}: {b} ({Array.isArray(batches[b]) ? batches[b].length : 0})
          </button>
        ))}
      </div>

      {loading ? (
        <div style={hintStyle}>{isAm ? "በመጫን ላይ..." : "Loading batches..."}</div>
      ) : visibleEntries.length === 0 ? (
        <div style={emptyNoticeStyle}>
          {isAm
            ? "እስካሁን ለመለያዎ የተላከ የተማሪ ዝርዝር የለም።"
            : "No student list has been sent to your account yet."}
        </div>
      ) : (
        visibleEntries.map(([bName, list]) => (
          <div key={bName} style={batchCardStyle}>
            <h4 style={{ margin: "0 0 10px", color: "#38bdf8", fontSize: 15 }}>
              {isAm ? "ባች" : "Batch"}: {bName} ({list.length}{" "}
              {isAm ? "ተማሪዎች" : "students"})
            </h4>
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>{isAm ? "የተማሪ ID" : "Student ID"}</th>
                    <th style={thStyle}>{isAm ? "ሙሉ ስም" : "Full Name"}</th>
                    <th style={thStyle}>{isAm ? "ዲፓርትመንት" : "Department"}</th>
                    <th style={thStyle}>{isAm ? "የላከው ኃላፊ" : "Sent By"}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((st, idx) => (
                    <tr key={st.assignment_id || st.student_id || idx}>
                      <td style={tdStyle}>{st.institution_student_id || st.student_id}</td>
                      <td style={tdStyle}>{st.full_name}</td>
                      <td style={tdStyle}>{st.department || "-"}</td>
                      <td style={tdStyle}>{st.assigned_by_head || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function roleBadge(bg, color) {
  return {
    display: "inline-block",
    background: bg,
    color,
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 0.4,
    marginBottom: 8,
  };
}

const boxStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 14,
  padding: 18,
  marginTop: 16,
  color: "#f8fafc",
};

const headingStyle = {
  margin: "4px 0 6px",
  fontSize: 17,
  fontWeight: 700,
  color: "#facc15",
};

const hintStyle = {
  margin: "0 0 12px",
  fontSize: 13,
  color: "#94a3b8",
  lineHeight: 1.55,
};

const labelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: "#cbd5e1",
  marginBottom: -4,
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 14,
  boxSizing: "border-box",
};

const studentBoxStyle = {
  maxHeight: 200,
  overflowY: "auto",
  border: "1px solid #17355c",
  background: "#061529",
  padding: 10,
  borderRadius: 10,
};

const checkRowStyle = {
  display: "flex",
  alignItems: "center",
  gap: 8,
  marginBottom: 6,
  fontSize: 13,
  color: "#e2e8f0",
  cursor: "pointer",
};

const primaryBtn = {
  background: "#eab308",
  color: "#051324",
  border: "none",
  borderRadius: 10,
  padding: "10px 16px",
  fontWeight: 800,
  cursor: "pointer",
};

const smallBtn = {
  background: "#0c2544",
  color: "#e2e8f0",
  border: "1px solid #2b4c7e",
  borderRadius: 6,
  padding: "4px 10px",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer",
};

const msgBanner = {
  marginBottom: 12,
  padding: 10,
  background: "#065f46",
  color: "#ecfdf5",
  borderRadius: 8,
  fontSize: 13,
};

const errBanner = {
  marginBottom: 12,
  padding: 10,
  background: "#991b1b",
  color: "#fef2f2",
  borderRadius: 8,
  fontSize: 13,
};

const emptyNoticeStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 10,
  padding: 12,
  fontSize: 13,
  color: "#94a3b8",
};

const batchCardStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 10,
  padding: 12,
  marginBottom: 12,
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
};

const thStyle = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "1px solid #17355c",
  color: "#facc15",
};

const tdStyle = {
  padding: "8px 10px",
  borderBottom: "1px solid #122947",
  color: "#e2e8f0",
};

function batchTabStyle(active) {
  return {
    background: active ? "#0284c7" : "#061529",
    color: "#fff",
    border: active ? "none" : "1px solid #1e3a5f",
    borderRadius: 8,
    padding: "7px 12px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  };
}ስ