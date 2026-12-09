import React, { useEffect, useMemo, useState } from "react";

function safeReadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function DeanDashboard({ user, onLogout }) {
  const deanName =
    (user && (user.full_name || user.fullName || user.name || user.username)) ||
    "Academic Dean";

  const [activeTab, setActiveTab] = useState("overview");
  const [departments, setDepartments] = useState([]);
  const [deptCode, setDeptCode] = useState("");
  const [deptName, setDeptName] = useState("");

  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [exams, setExams] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");

  function syncDeanData() {
    const sentStudents = safeReadJson("ethio_uni_hub_sent_students_v1", []);
    const publishedExams = safeReadJson("ethio_uni_hub_published_exams_v1", []);

    const collectedGrades = [];
    try {
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        if (k.startsWith("ethio_uni_hub_teacher_grades_")) {
          const arr = safeReadJson(k, []);
          if (Array.isArray(arr)) collectedGrades.push(...arr);
        }
      }
    } catch {}

    setStudents(Array.isArray(sentStudents) ? sentStudents : []);
    setGrades(collectedGrades);
    setExams(Array.isArray(publishedExams) ? publishedExams : []);
  }

  useEffect(() => {
    syncDeanData();
    const onStorage = () => syncDeanData();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function handleAddDepartment(e) {
    e.preventDefault();
    if (!deptCode.trim() || !deptName.trim()) {
      setStatusMsg("እባክዎ Department Code እና Department Name ያስገቡ።");
      return;
    }
    setDepartments((prev) => [
      ...prev,
      { code: deptCode.trim().toUpperCase(), name: deptName.trim() },
    ]);
    setDeptCode("");
    setDeptName("");
    setStatusMsg("የትምህርት ክፍል ተመዝግቧል።");
  }

  function handleClearDeanEmpty() {
    try {
      window.localStorage.clear();
      window.sessionStorage.clear();
    } catch {}
    setDepartments([]);
    setStudents([]);
    setGrades([]);
    setExams([]);
    setStatusMsg("ጸድቷል — በውስጡ ምንም የለም።");
  }

  const uniqueBatchesCount = useMemo(() => {
    const s = new Set();
    for (const st of students) {
      if (st && st.batch) s.add(st.batch);
    }
    return s.size;
  }, [students]);

  return (
    <div style={{ maxWidth: "1180px", margin: "20px auto", padding: "16px", color: "#f8fafc" }}>
      <div style={{ padding: "18px 22px", borderRadius: "14px", background: "linear-gradient(135deg, #1d4ed8 0%, #0f172a 65%, #1e293b 100%)", border: "1px solid #3b82f6", marginBottom: "14px" }}>
        <div style={{ fontSize: "1.35rem", fontWeight: "800", color: "#ffffff" }}>እንኳን ወደ እንጅባራ ዩኒቨርሲቲ በደህና መጡ</div>
        <div style={{ fontSize: "0.92rem", color: "#dbeafe", marginTop: "4px" }}>የዲን ዳሽቦርድ (Dean Dashboard) • {deanName}</div>
      </div>

      <div style={{ padding: "18px 20px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "14px" }}>
        <div>
          <h2 style={{ margin: 0 }}>Dean Dashboard</h2>
          <div style={{ fontSize: "0.88rem", color: "#cbd5e1", marginTop: "4px" }}>
            Departments: {departments.length} • Batches: {uniqueBatchesCount} • Students: {students.length} • Grades: {grades.length} • Exams: {exams.length}
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button type="button" onClick={() => { syncDeanData(); setStatusMsg("ታድሷል።"); }} style={{ padding: "9px 14px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>አድስ</button>
          <button type="button" onClick={handleClearDeanEmpty} style={{ padding: "9px 14px", borderRadius: "8px", background: "#d97706", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>ባዶ አድርግ</button>
          {typeof onLogout === "function" && (
            <button type="button" onClick={onLogout} style={{ padding: "9px 14px", borderRadius: "8px", background: "#dc2626", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}>ውጣ</button>
          )}
        </div>
      </div>

      {statusMsg && <div style={{ marginBottom: "12px", padding: "10px 14px", borderRadius: "8px", background: "rgba(37,99,235,0.2)", border: "1px solid #3b82f6", color: "#dbeafe", fontWeight: "600" }}>{statusMsg}</div>}

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
        <button type="button" onClick={() => setActiveTab("overview")} style={{ padding: "9px 14px", borderRadius: "8px", background: activeTab === "overview" ? "#2563eb" : "#1e293b", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>ጠቅላላ እይታ</button>
        <button type="button" onClick={() => setActiveTab("departments")} style={{ padding: "9px 14px", borderRadius: "8px", background: activeTab === "departments" ? "#2563eb" : "#1e293b", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Departments</button>
        <button type="button" onClick={() => setActiveTab("records")} style={{ padding: "9px 14px", borderRadius: "8px", background: activeTab === "records" ? "#2563eb" : "#1e293b", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>መዝገቦች</button>
      </div>

      {activeTab === "overview" && (
        <div style={{ padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          {departments.length === 0 && students.length === 0 && grades.length === 0 && exams.length === 0
            ? <div style={{ opacity: 0.75 }}>በውስጡ ምንም ነገር የለም።</div>
            : <div>Departments: {departments.length} • Students: {students.length} • Grades: {grades.length} • Exams: {exams.length}</div>}
        </div>
      )}

      {activeTab === "departments" && (
        <div style={{ padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <form onSubmit={handleAddDepartment} style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "12px" }}>
            <input type="text" value={deptCode} onChange={(e) => setDeptCode(e.target.value)} placeholder="Code" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" value={deptName} onChange={(e) => setDeptName(e.target.value)} placeholder="Department Name" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <button type="submit" style={{ padding: "8px 16px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>መዝግብ</button>
          </form>
          {departments.length === 0 ? <div style={{ opacity: 0.75 }}>በውስጡ ምንም ነገር የለም።</div> : <ul>{departments.map((d, i) => <li key={i}>{d.code} — {d.name}</li>)}</ul>}
        </div>
      )}

      {activeTab === "records" && (
        <div style={{ padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          {students.length === 0 && grades.length === 0 && exams.length === 0
            ? <div style={{ opacity: 0.75 }}>በውስጡ ምንም ነገር የለም።</div>
            : <div>Students: {students.length} • Grades: {grades.length} • Exams: {exams.length}</div>}
        </div>
      )}
    </div>
  );
}
