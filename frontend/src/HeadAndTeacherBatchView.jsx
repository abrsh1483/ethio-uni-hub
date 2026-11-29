import React, { useEffect, useState } from "react";

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN || "";

export function HeadAssignStudentsPanel({ token, students = [], courses = [], authorities = [] }) {
  const teachers = authorities.filter((a) => String(a.role).toLowerCase() === "teacher");
  const [teacherFullName, setTeacherFullName] = useState(teachers[0]?.full_name || "");
  const [teacherCode, setTeacherCode] = useState(teachers[0]?.staff_code || "");
  const [batchCode, setBatchCode] = useState("BATCH-1");
  const [courseId, setCourseId] = useState(courses[0]?.course_id || "");
  const [selectedIds, setSelectedIds] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [msg, setMsg] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  async function loadAssignments() {
    const res = await fetch(`${API_BASE}/api/head/teacher-assignments`, { headers });
    if (res.ok) setAssignments(await res.json());
  }

  useEffect(() => {
    if (token) loadAssignments();
  }, [token]);

  useEffect(() => {
    if (!teacherFullName && teachers.length > 0) {
      setTeacherFullName(teachers[0].full_name);
      setTeacherCode(teachers[0].staff_code);
    }
  }, [teachers, teacherFullName]);

  function toggleStudent(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSendToTeacher(e) {
    e.preventDefault();
    setMsg("");
    const res = await fetch(`${API_BASE}/api/head/assign-students-to-teacher`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        teacher_full_name: teacherFullName,
        teacher_code: teacherCode,
        batch_code: batchCode,
        course_id: courseId || null,
        student_ids: selectedIds,
      }),
    });
    const data = await res.json();
    if (!res.ok) return setMsg(data.error || "Failed to send student list");
    setMsg(data.message);
    setSelectedIds([]);
    loadAssignments();
  }

  return (
    <form onSubmit={handleSendToTeacher} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16, marginTop: 16 }}>
      <h3>Department Head: Send Student List to Teacher (By Full Name & Batch)</h3>
      {msg && <div style={{ marginBottom: 10, padding: 10, background: "#eef6ff", borderRadius: 6 }}>{msg}</div>}
      <div style={{ display: "grid", gap: 10 }}>
        {teachers.length > 0 ? (
          <select
            value={teacherFullName}
            onChange={(e) => {
              const name = e.target.value;
              setTeacherFullName(name);
              const found = teachers.find((t) => t.full_name === name);
              setTeacherCode(found?.staff_code || "");
            }}
          >
            {teachers.map((t) => (
              <option key={t.staff_id} value={t.full_name}>
                {t.full_name} ({t.staff_code})
              </option>
            ))}
          </select>
        ) : (
          <input
            placeholder="Teacher Full Name"
            value={teacherFullName}
            onChange={(e) => setTeacherFullName(e.target.value)}
            required
          />
        )}

        <input
          placeholder="Batch Name / Code (e.g., BATCH-1, BATCH-A)"
          value={batchCode}
          onChange={(e) => setBatchCode(e.target.value)}
          required
        />

        <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          <option value="">-- Optional Course --</option>
          {courses.map((c) => (
            <option key={c.course_id} value={c.course_id}>
              {c.code} — {c.title}
            </option>
          ))}
        </select>

        <div style={{ maxHeight: 180, overflowY: "auto", border: "1px solid #eee", padding: 8, borderRadius: 6 }}>
          <div style={{ marginBottom: 6 }}>
            <strong>Select Students ({selectedIds.length} selected; leave empty to send all department students):</strong>
          </div>
          {students.map((s) => (
            <label key={s.student_id} style={{ display: "block", marginBottom: 4 }}>
              <input
                type="checkbox"
                checked={selectedIds.includes(s.student_id)}
                onChange={() => toggleStudent(s.student_id)}
              />{" "}
              {s.institution_student_id} — {s.full_name}
            </label>
          ))}
        </div>

        <button type="submit">Send Student List to Teacher</button>
      </div>

      <div style={{ marginTop: 14 }}>
        <strong>Sent Assignments ({assignments.length}):</strong>
        <ul>
          {assignments.map((a) => (
            <li key={a.assignment_id}>
              Teacher: <strong>{a.teacher_full_name}</strong> | Batch: <strong>{a.batch_code}</strong> | Student: {a.institution_student_id} - {a.student_full_name}
            </li>
          ))}
        </ul>
      </div>
    </form>
  );
}

export function TeacherAssignedBatchesView({ token }) {
  const [batches, setBatches] = useState({});
  const [activeBatch, setActiveBatch] = useState("ALL");

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE}/api/teacher/assigned-students`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : { batches: {} }))
      .then((data) => {
        setBatches(data.batches || {});
      })
      .catch(console.error);
  }, [token]);

  const batchNames = Object.keys(batches);
  const visibleEntries =
    activeBatch === "ALL"
      ? batchNames.map((b) => [b, batches[b]])
      : batchNames.filter((b) => b === activeBatch).map((b) => [b, batches[b]]);

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16, marginTop: 16 }}>
      <h3>My Assigned Students (Per Batch Only)</h3>
      <p>You can only see students sent to you by the Department Head, separated by batch.</p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <button type="button" onClick={() => setActiveBatch("ALL")}>
          All My Batches ({batchNames.length})
        </button>
        {batchNames.map((b) => (
          <button key={b} type="button" onClick={() => setActiveBatch(b)}>
            Batch: {b} ({batches[b].length})
          </button>
        ))}
      </div>

      {visibleEntries.length === 0 ? (
        <div>No student list has been sent to your account yet.</div>
      ) : (
        visibleEntries.map(([bName, list]) => (
          <div key={bName} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12, marginBottom: 12 }}>
            <h4>Batch: {bName} ({list.length} students)</h4>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th align="left">Student ID</th>
                  <th align="left">Full Name</th>
                  <th align="left">Department</th>
                  <th align="left">Sent By</th>
                </tr>
              </thead>
              <tbody>
                {list.map((st) => (
                  <tr key={st.assignment_id}>
                    <td>{st.institution_student_id}</td>
                    <td>{st.full_name}</td>
                    <td>{st.department}</td>
                    <td>{st.assigned_by_head}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
}
