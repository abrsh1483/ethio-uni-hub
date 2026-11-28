import React, { useEffect, useState } from "react";

const API_BASE = "http://localhost:5000";

export function TeacherPortalPanel({ token, students = [], courses = [], onRefresh }) {
  // 1. Upload Material (MID or FINAL separately anytime)
  const [matCourseId, setMatCourseId] = useState(courses[0]?.course_id || "");
  const [matCourseName, setMatCourseName] = useState(courses[0]?.title || "");
  const [matStage, setMatStage] = useState("MID");
  const [matTitle, setMatTitle] = useState("");
  const [matFileName, setMatFileName] = useState("");
  const [matFileBase64, setMatFileBase64] = useState("");
  const [materials, setMaterials] = useState([]);

  // 2. Prepare Course with Questions & Verification Code
  const [prepCourseName, setPrepCourseName] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [prepStage, setPrepStage] = useState("MID");
  const [qPrompt, setQPrompt] = useState("");
  const [qOptA, setQOptA] = useState("");
  const [qOptB, setQOptB] = useState("");
  const [qOptC, setQOptC] = useState("");
  const [qOptD, setQOptD] = useState("");
  const [qCorrect, setQCorrect] = useState("A");
  const [draftQuestions, setDraftQuestions] = useState([]);

  // 3. Student Marks (Mid + Assignment + Final), Edit & Send ONLY to Head
  const [gradeRows, setGradeRows] = useState([]);
  const [editingGradeId, setEditingGradeId] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.student_id || "");
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.course_id || "");
  const [midScore, setMidScore] = useState("");
  const [assignmentScore, setAssignmentScore] = useState("");
  const [finalScore, setFinalScore] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  async function loadTeacherData() {
    try {
      const [mRes, gRes] = await Promise.all([
        fetch(`${API_BASE}/api/pdfs`, { headers }),
        fetch(`${API_BASE}/api/staff/grades`, { headers }),
      ]);
      if (mRes.ok) setMaterials(await mRes.json());
      if (gRes.ok) setGradeRows(await gRes.json());
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    if (token) loadTeacherData();
  }, [token]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMatFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setMatFileBase64(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function handleUploadMaterial(e) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch(`${API_BASE}/api/teacher/materials`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        course_id: matCourseId || null,
        course_name: matCourseName,
        exam_stage: matStage,
        title: matTitle,
        doc_type: `${matStage} Course Material`,
        file_name: matFileName,
        file_base64: matFileBase64,
      }),
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg(data.error || "Upload failed");
    setStatusMsg(data.message);
    setMatTitle("");
    setMatFileName("");
    setMatFileBase64("");
    loadTeacherData();
  }

  function addQuestionToDraft() {
    if (!qPrompt.trim()) return;
    setDraftQuestions((prev) => [
      ...prev,
      {
        prompt: qPrompt.trim(),
        option_a: qOptA.trim() || "A",
        option_b: qOptB.trim() || "B",
        option_c: qOptC.trim() || "C",
        option_d: qOptD.trim() || "D",
        correct_option: qCorrect,
      },
    ]);
    setQPrompt("");
    setQOptA("");
    setQOptB("");
    setQOptC("");
    setQOptD("");
  }

  async function handleSaveCourseWithQuestions(e) {
    e.preventDefault();
    setStatusMsg("");
    const allQs =
      qPrompt.trim()
        ? [
            ...draftQuestions,
            {
              prompt: qPrompt.trim(),
              option_a: qOptA.trim() || "A",
              option_b: qOptB.trim() || "B",
              option_c: qOptC.trim() || "C",
              option_d: qOptD.trim() || "D",
              correct_option: qCorrect,
            },
          ]
        : draftQuestions;

    const res = await fetch(`${API_BASE}/api/teacher/courses-with-questions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        course_name: prepCourseName,
        verification_code: verificationCode,
        exam_stage: prepStage,
        questions: allQs,
      }),
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg(data.error || "Failed to prepare course");
    setStatusMsg(data.message);
    setPrepCourseName("");
    setVerificationCode("");
    setDraftQuestions([]);
    setQPrompt("");
    setQOptA("");
    setQOptB("");
    setQOptC("");
    setQOptD("");
    if (onRefresh) onRefresh();
  }

  async function handleSaveGrade(e) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch(`${API_BASE}/api/teacher/grades/save`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        grade_id: editingGradeId,
        student_id: selectedStudentId || students[0]?.student_id,
        course_id: selectedCourseId || courses[0]?.course_id,
        mid_score: Number(midScore || 0),
        assignment_score: Number(assignmentScore || 0),
        final_score: Number(finalScore || 0),
      }),
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg(data.error || "Failed to save score");
    setStatusMsg(data.message);
    setEditingGradeId(null);
    setMidScore("");
    setAssignmentScore("");
    setFinalScore("");
    loadTeacherData();
  }

  function startEditRow(row) {
    setEditingGradeId(row.grade_id);
    setSelectedStudentId(row.student_id);
    setSelectedCourseId(row.course_id);
    setMidScore(row.mid_score ?? 0);
    setAssignmentScore(row.assignment_score ?? 0);
    setFinalScore(row.final_score ?? 0);
  }

  async function handleSendOnlyToHead() {
    setStatusMsg("");
    const res = await fetch(`${API_BASE}/api/teacher/grades/send-to-head`, {
      method: "POST",
      headers,
      body: JSON.stringify({}),
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg(data.error || "Failed to send to Head");
    setStatusMsg(data.message);
    loadTeacherData();
  }

  const computedTotal =
    Number(midScore || 0) + Number(assignmentScore || 0) + Number(finalScore || 0);

  return (
    <div style={{ display: "grid", gap: 20, marginTop: 16 }}>
      {statusMsg && (
        <div style={{ padding: 12, borderRadius: 8, background: "#eef6ff", border: "1px solid #90cdf4" }}>
          {statusMsg}
        </div>
      )}

      {/* A. Upload Material (MID & FINAL separately anytime) */}
      <form onSubmit={handleUploadMaterial} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
        <h3>1. Upload Course Material (Mid & Final Separately Anytime)</h3>
        <div style={{ display: "grid", gap: 10 }}>
          <select value={matStage} onChange={(e) => setMatStage(e.target.value)}>
            <option value="MID">MID Exam Material</option>
            <option value="FINAL">FINAL Exam Material</option>
            <option value="GENERAL">General Lecture Material</option>
          </select>
          <select
            value={matCourseId}
            onChange={(e) => {
              setMatCourseId(e.target.value);
              const found = courses.find((c) => String(c.course_id) === String(e.target.value));
              if (found) setMatCourseName(`${found.code} - ${found.title}`);
            }}
          >
            <option value="">-- Select Course or Type Below --</option>
            {courses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>
          <input
            placeholder="Course Name (e.g., Distributed Systems)"
            value={matCourseName}
            onChange={(e) => setMatCourseName(e.target.value)}
            required
          />
          <input
            placeholder="Material Title (e.g., Mid Chapter 1-3 Slides)"
            value={matTitle}
            onChange={(e) => setMatTitle(e.target.value)}
            required
          />
          <input type="file" onChange={handleFileChange} />
          <button type="submit">Upload {matStage} Material</button>
        </div>
        <div style={{ marginTop: 10 }}>
          <strong>Uploaded Materials ({materials.length}):</strong>
          <ul>
            {materials.map((m) => (
              <li key={m.doc_id}>
                [{m.exam_stage || "MID"}] {m.title} — {m.course_name} {m.file_path ? `(${m.file_path})` : ""}
              </li>
            ))}
          </ul>
        </div>
      </form>

      {/* B. Prepare Course with Questions & Verification Code */}
      <form onSubmit={handleSaveCourseWithQuestions} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
        <h3>2. Prepare Course with Questions & Verification Code</h3>
        <div style={{ display: "grid", gap: 10 }}>
          <input
            placeholder="Course Name (e.g., Mobile Software Engineering)"
            value={prepCourseName}
            onChange={(e) => setPrepCourseName(e.target.value)}
            required
          />
          <input
            placeholder="Verification Code (e.g., INU-MID-302)"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            required
          />
          <select value={prepStage} onChange={(e) => setPrepStage(e.target.value)}>
            <option value="MID">MID</option>
            <option value="FINAL">FINAL</option>
          </select>
          <input
            placeholder="Question Prompt"
            value={qPrompt}
            onChange={(e) => setQPrompt(e.target.value)}
          />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <input placeholder="Option A" value={qOptA} onChange={(e) => setQOptA(e.target.value)} />
            <input placeholder="Option B" value={qOptB} onChange={(e) => setQOptB(e.target.value)} />
            <input placeholder="Option C" value={qOptC} onChange={(e) => setQOptC(e.target.value)} />
            <input placeholder="Option D" value={qOptD} onChange={(e) => setQOptD(e.target.value)} />
          </div>
          <select value={qCorrect} onChange={(e) => setQCorrect(e.target.value)}>
            <option value="A">Correct Option: A</option>
            <option value="B">Correct Option: B</option>
            <option value="C">Correct Option: C</option>
            <option value="D">Correct Option: D</option>
          </select>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" onClick={addQuestionToDraft}>
              + Add Question ({draftQuestions.length} added)
            </button>
            <button type="submit">Save Course, Questions & Verification Code</button>
          </div>
        </div>
      </form>

      {/* C. Student Scores (Mid + Assignment + Final), Edit & Send ONLY to Head */}
      <form onSubmit={handleSaveGrade} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
        <h3>3. Student Scores (Mid + Assignment + Final) • Edit • Send ONLY to Head</h3>
        <div style={{ display: "grid", gap: 10 }}>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            {students.map((s) => (
              <option key={s.student_id} value={s.student_id}>
                {s.institution_student_id} — {s.full_name}
              </option>
            ))}
          </select>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
          >
            {courses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            <input
              type="number"
              step="0.5"
              placeholder="Mid Score"
              value={midScore}
              onChange={(e) => setMidScore(e.target.value)}
            />
            <input
              type="number"
              step="0.5"
              placeholder="Assignment Score"
              value={assignmentScore}
              onChange={(e) => setAssignmentScore(e.target.value)}
            />
            <input
              type="number"
              step="0.5"
              placeholder="Final Score"
              value={finalScore}
              onChange={(e) => setFinalScore(e.target.value)}
            />
          </div>
          <div>
            <strong>Total Score: {computedTotal}</strong>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="submit">
              {editingGradeId ? "Update Score (Edit)" : "Save Score"}
            </button>
            {editingGradeId && (
              <button
                type="button"
                onClick={() => {
                  setEditingGradeId(null);
                  setMidScore("");
                  setAssignmentScore("");
                  setFinalScore("");
                }}
              >
                Cancel Edit
              </button>
            )}
            <button type="button" onClick={handleSendOnlyToHead}>
              Send Grades ONLY to Department Head
            </button>
          </div>
        </div>

        <table style={{ width: "100%", marginTop: 14, borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th align="left">Student</th>
              <th align="left">Course</th>
              <th align="left">Mid</th>
              <th align="left">Assignment</th>
              <th align="left">Final</th>
              <th align="left">Total</th>
              <th align="left">Status</th>
              <th align="left">Action</th>
            </tr>
          </thead>
          <tbody>
            {gradeRows.map((r) => (
              <tr key={r.grade_id}>
                <td>{r.institution_student_id} - {r.full_name}</td>
                <td>{r.code}</td>
                <td>{r.mid_score}</td>
                <td>{r.assignment_score}</td>
                <td>{r.final_score}</td>
                <td>{r.score} ({r.grade})</td>
                <td>{r.workflow_status}</td>
                <td>
                  {Number(r.sent_to_head) === 0 ? (
                    <button type="button" onClick={() => startEditRow(r)}>
                      Edit
                    </button>
                  ) : (
                    <span>Sent to Head</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </form>
    </div>
  );
}

export function StudentExamVerificationBox({ token, onVerified }) {
  const [verificationCode, setVerificationCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [verifiedData, setVerifiedData] = useState(null);

  async function handleVerify(e) {
    e.preventDefault();
    setError("");
    const res = await fetch(`${API_BASE}/api/exams/verify-access`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        verification_code: verificationCode,
        course_name: courseName,
        institution_student_id: studentId,
        full_name: fullName,
      }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Verification failed");
    setVerifiedData(data);
    if (onVerified) onVerified(data);
  }

  return (
    <form onSubmit={handleVerify} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
      <h3>Online Exam / Course Access Verification</h3>
      <p>Enter Verification Code, Course Name, Student ID, and Full Name to open questions.</p>
      {error && <div style={{ color: "crimson", marginBottom: 8 }}>{error}</div>}
      <div style={{ display: "grid", gap: 10 }}>
        <input
          placeholder="Verification Code"
          value={verificationCode}
          onChange={(e) => setVerificationCode(e.target.value)}
          required
        />
        <input
          placeholder="Course Name"
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
          required
        />
        <input
          placeholder="Student ID (e.g., INU1600702)"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          required
        />
        <input
          placeholder="Full Name (e.g., ABRHAM MINALE BELETE)"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <button type="submit">Verify & Open Questions</button>
      </div>
      {verifiedData && (
        <div style={{ marginTop: 12 }}>
          <strong>Verified for {verifiedData.access_session.full_name} — {verifiedData.exam.title}</strong>
          <ol>
            {verifiedData.questions.map((q) => (
              <li key={q.question_id}>
                {q.prompt} — A: {q.option_a} | B: {q.option_b} | C: {q.option_c} | D: {q.option_d}
              </li>
            ))}
          </ol>
        </div>
      )}
    </form>
  );
}