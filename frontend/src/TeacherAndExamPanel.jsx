import React, { useEffect, useMemo, useState } from "react";

const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function normalizeStr(val) {
  return String(val || "").trim().toLowerCase();
}

export function TeacherPortalPanel({
  token,
  teacherUser = null,
  students = [],
  courses = [],
  assignments = [],
  onRefresh,
}) {
  const myCode = normalizeStr(teacherUser?.staff_code || teacherUser?.teacher_code || "");
  const myName = normalizeStr(teacherUser?.full_name || teacherUser?.teacher_full_name || "");

  // Assigned courses & students (sent/assigned by Department Head, including batch info)
  const [assignedRecords, setAssignedRecords] = useState(
    Array.isArray(assignments) ? assignments : []
  );

  // 1. Upload Material (Handout, PDF, PPT - MID, FINAL, GENERAL)
  const [matCourseId, setMatCourseId] = useState("");
  const [matCourseCode, setMatCourseCode] = useState("");
  const [matCourseName, setMatCourseName] = useState("");
  const [matStage, setMatStage] = useState("MID");
  const [matDocCategory, setMatDocCategory] = useState("PDF");
  const [matTitle, setMatTitle] = useState("");
  const [matFileName, setMatFileName] = useState("");
  const [matFileBase64, setMatFileBase64] = useState("");
  const [materials, setMaterials] = useState([]);

  // 2. Prepare Course Questions with Course Code & Verification Number
  const [prepCourseId, setPrepCourseId] = useState("");
  const [prepCourseCode, setPrepCourseCode] = useState("");
  const [prepCourseName, setPrepCourseName] = useState("");
  const [verificationNumber, setVerificationNumber] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [prepStage, setPrepStage] = useState("MID");
  const [qPrompt, setQPrompt] = useState("");
  const [qOptA, setQOptA] = useState("");
  const [qOptB, setQOptB] = useState("");
  const [qOptC, setQOptC] = useState("");
  const [qOptD, setQOptD] = useState("");
  const [qCorrect, setQCorrect] = useState("A");
  const [draftQuestions, setDraftQuestions] = useState([]);

  // 3. Student Marks (Mid + Assignment + Final), Edit, Send to Head & Notify/Publish Results
  const [gradeRows, setGradeRows] = useState([]);
  const [editingGradeId, setEditingGradeId] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [midScore, setMidScore] = useState("");
  const [assignmentScore, setAssignmentScore] = useState("");
  const [finalScore, setFinalScore] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    if (Array.isArray(assignments) && assignments.length > 0) {
      setAssignedRecords(assignments);
    }
  }, [assignments]);

  // Filter strictly to courses assigned to this teacher
  const teacherCourses = useMemo(() => {
    const assignedCourseIds = new Set(
      assignedRecords.map((a) => Number(a.course_id)).filter(Boolean)
    );
    const assignedCourseCodes = new Set(
      assignedRecords.map((a) => normalizeStr(a.course_code)).filter(Boolean)
    );

    const matched = courses.filter((c) => {
      const idMatch = assignedCourseIds.has(Number(c.course_id));
      const codeMatch = assignedCourseCodes.has(normalizeStr(c.code));
      const directCodeMatch =
        myCode && normalizeStr(c.assigned_teacher_code) === myCode;
      const directNameMatch =
        myName && normalizeStr(c.assigned_teacher_name) === myName;
      return idMatch || codeMatch || directCodeMatch || directNameMatch;
    });

    if (matched.length > 0) return matched;
    if (assignedRecords.length > 0) {
      return Array.from(assignedCourseCodes).map((codeVal, idx) => {
        const rec = assignedRecords.find(
          (r) => normalizeStr(r.course_code) === codeVal
        );
        return {
          course_id: rec?.course_id || idx + 1,
          code: (rec?.course_code || codeVal).toUpperCase(),
          title: rec?.course_title || rec?.course_name || codeVal.toUpperCase(),
        };
      });
    }
    return courses;
  }, [courses, assignedRecords, myCode, myName]);

  // Filter strictly to students sent/assigned in a batch by Department Head
  const teacherStudents = useMemo(() => {
    const batchMap = new Map();
    for (const a of assignedRecords) {
      if (a.student_id) {
        batchMap.set(Number(a.student_id), a.batch_code || a.batch_label || "BATCH-1");
      }
    }

    const filtered = students.filter((s) => batchMap.has(Number(s.student_id)));
    const sourceList = filtered.length > 0 ? filtered : students;

    return sourceList.map((s) => ({
      ...s,
      batch_code:
        s.batch_code ||
        s.batch_label ||
        batchMap.get(Number(s.student_id)) ||
        "ASSIGNED-BATCH",
    }));
  }, [students, assignedRecords]);

  useEffect(() => {
    if (teacherCourses.length > 0) {
      const first = teacherCourses[0];
      if (!matCourseId) {
        setMatCourseId(first.course_id || "");
        setMatCourseCode(first.code || "");
        setMatCourseName(first.title || "");
      }
      if (!prepCourseId) {
        setPrepCourseId(first.course_id || "");
        setPrepCourseCode(first.code || "");
        setPrepCourseName(first.title || "");
      }
      if (!selectedCourseId) {
        setSelectedCourseId(first.course_id || "");
      }
    }
  }, [teacherCourses]);

  useEffect(() => {
    if (teacherStudents.length > 0 && !selectedStudentId) {
      setSelectedStudentId(teacherStudents[0].student_id);
    }
  }, [teacherStudents]);

  async function loadTeacherData() {
    try {
      const [mRes, gRes, aRes] = await Promise.all([
        fetch(`${API_BASE}/api/pdfs`, { headers }),
        fetch(`${API_BASE}/api/staff/grades`, { headers }),
        fetch(`${API_BASE}/api/teacher/assignments`, { headers }),
      ]);
      if (mRes.ok) setMaterials(await mRes.json());
      if (gRes.ok) setGradeRows(await gRes.json());
      if (aRes.ok) {
        const aData = await aRes.json();
        if (Array.isArray(aData)) setAssignedRecords(aData);
        else if (Array.isArray(aData?.assignments)) setAssignedRecords(aData.assignments);
      }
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
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".ppt") || lower.endsWith(".pptx")) {
      setMatDocCategory("PPT");
    } else if (lower.endsWith(".pdf")) {
      setMatDocCategory("PDF");
    }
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
        course_code: matCourseCode.trim().toUpperCase(),
        course_name: matCourseName.trim(),
        exam_stage: matStage,
        title: matTitle.trim(),
        doc_type: `${matDocCategory} (${matStage} Handout/Material)`,
        material_format: matDocCategory,
        file_name: matFileName,
        file_base64: matFileBase64,
      }),
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg(data.error || "Upload failed");
    setStatusMsg(data.message || "Material uploaded successfully!");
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
    const allQs = qPrompt.trim()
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
        course_id: prepCourseId || null,
        course_code: prepCourseCode.trim().toUpperCase(),
        course_name: prepCourseName.trim(),
        verification_code: verificationNumber.trim(),
        verification_number: verificationNumber.trim(),
        duration_minutes: Number(durationMinutes || 45),
        exam_stage: prepStage,
        questions: allQs,
      }),
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg(data.error || "Failed to prepare course questions");
    setStatusMsg(data.message || "Course questions & verification number saved!");
    setVerificationNumber("");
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
        student_id: selectedStudentId || teacherStudents[0]?.student_id,
        course_id: selectedCourseId || teacherCourses[0]?.course_id,
        mid_score: Number(midScore || 0),
        assignment_score: Number(assignmentScore || 0),
        final_score: Number(finalScore || 0),
      }),
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg(data.error || "Failed to save score");
    setStatusMsg(data.message || "Student score saved!");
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

  async function handleSendAllToHead() {
    setStatusMsg("");
    const res = await fetch(`${API_BASE}/api/teacher/grades/send-to-head`, {
      method: "POST",
      headers,
      body: JSON.stringify({ send_all: true }),
    });
    const data = await res.json();
    if (!res.ok) return setStatusMsg(data.error || "Failed to send grades to Head");
    setStatusMsg(data.message || "All student grades sent to Department Head!");
    loadTeacherData();
  }

  async function handleNotifyAndPublishResults() {
    setStatusMsg("");
    const res = await fetch(`${API_BASE}/api/teacher/grades/notify-results`, {
      method: "POST",
      headers,
      body: JSON.stringify({ publish: true, notify_students: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      return setStatusMsg(data.error || "Failed to publish/notify results");
    }
    setStatusMsg(data.message || "Results announced & published to students!");
    loadTeacherData();
  }

  const computedTotal =
    Number(midScore || 0) + Number(assignmentScore || 0) + Number(finalScore || 0);

  return (
    <div style={{ display: "grid", gap: 20, marginTop: 16 }}>
      {statusMsg && (
        <div
          style={{
            padding: 12,
            borderRadius: 8,
            background: "#eef6ff",
            border: "1px solid #90cdf4",
            color: "#0b2545",
            fontWeight: 600,
          }}
        >
          {statusMsg}
        </div>
      )}

      {/* Assigned Courses & Batch Students Sent by Department Head */}
      <div style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}>
        <h3>Assigned Courses & Head Batch Students</h3>
        <div style={{ marginBottom: 10 }}>
          <strong>Assigned Courses ({teacherCourses.length}):</strong>{" "}
          {teacherCourses.length > 0
            ? teacherCourses.map((c) => `${c.code} - ${c.title}`).join(" | ")
            : "No course assigned yet"}
        </div>
        <div style={{ fontSize: 13 }}>
          <strong>Students Sent by Head ({teacherStudents.length}):</strong>
          <ul style={{ marginTop: 6, marginBottom: 0 }}>
            {teacherStudents.map((s) => (
              <li key={s.student_id}>
                [{s.batch_code}] {s.institution_student_id} — {s.full_name} ({s.department})
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 1. Upload Handout, PDF & PPT (MID / FINAL / GENERAL) */}
      <form
        onSubmit={handleUploadMaterial}
        style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}
      >
        <h3>1. Upload Handout, PDF & PPT Materials (Mid & Final)</h3>
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <select value={matDocCategory} onChange={(e) => setMatDocCategory(e.target.value)}>
              <option value="HANDOUT">Handout</option>
              <option value="PDF">PDF Document</option>
              <option value="PPT">PPT Presentation</option>
            </select>
            <select value={matStage} onChange={(e) => setMatStage(e.target.value)}>
              <option value="MID">MID Material</option>
              <option value="FINAL">FINAL Material</option>
              <option value="GENERAL">General Material</option>
            </select>
          </div>

          <select
            value={matCourseId}
            onChange={(e) => {
              setMatCourseId(e.target.value);
              const found = teacherCourses.find(
                (c) => String(c.course_id) === String(e.target.value)
              );
              if (found) {
                setMatCourseCode(found.code || "");
                setMatCourseName(found.title || "");
              }
            }}
          >
            <option value="">-- Select Assigned Course --</option>
            {teacherCourses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 8 }}>
            <input
              placeholder="Course Code (e.g., IT3024)"
              value={matCourseCode}
              onChange={(e) => setMatCourseCode(e.target.value)}
              required
            />
            <input
              placeholder="Course Name (e.g., Distributed Systems)"
              value={matCourseName}
              onChange={(e) => setMatCourseName(e.target.value)}
              required
            />
          </div>

          <input
            placeholder="Material Title (e.g., Chapter 1-3 Handout / Slides)"
            value={matTitle}
            onChange={(e) => setMatTitle(e.target.value)}
            required
          />
          <input
            type="file"
            accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            onChange={handleFileChange}
          />
          <button type="submit">
            Upload {matDocCategory} ({matStage})
          </button>
        </div>

        <div style={{ marginTop: 10 }}>
          <strong>Uploaded Materials ({materials.length}):</strong>
          <ul>
            {materials.map((m) => (
              <li key={m.doc_id}>
                [{m.doc_type || "Material"} • {m.exam_stage || "MID"}] {m.title} —{" "}
                {m.course_code ? `${m.course_code} - ` : ""}
                {m.course_name} {m.file_path ? `(${m.file_path})` : ""}
              </li>
            ))}
          </ul>
        </div>
      </form>

      {/* 2. Prepare Questions per Course with Course Code & Verification Number */}
      <form
        onSubmit={handleSaveCourseWithQuestions}
        style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}
      >
        <h3>2. Prepare Exam Questions by Course Code & Verification Number</h3>
        <div style={{ display: "grid", gap: 10 }}>
          <select
            value={prepCourseId}
            onChange={(e) => {
              setPrepCourseId(e.target.value);
              const found = teacherCourses.find(
                (c) => String(c.course_id) === String(e.target.value)
              );
              if (found) {
                setPrepCourseCode(found.code || "");
                setPrepCourseName(found.title || "");
              }
            }}
          >
            <option value="">-- Select Assigned Course --</option>
            {teacherCourses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <input
              placeholder="Course Code (e.g., IT3024)"
              value={prepCourseCode}
              onChange={(e) => setPrepCourseCode(e.target.value)}
              required
            />
            <input
              placeholder="Course Name (e.g., Distributed Systems)"
              value={prepCourseName}
              onChange={(e) => setPrepCourseName(e.target.value)}
              required
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            <input
              placeholder="Verification Number / Code (e.g., 582910 or INU-MID-101)"
              value={verificationNumber}
              onChange={(e) => setVerificationNumber(e.target.value)}
              required
            />
            <input
              type="number"
              min="5"
              max="240"
              placeholder="Duration (Minutes)"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
            />
            <select value={prepStage} onChange={(e) => setPrepStage(e.target.value)}>
              <option value="MID">MID</option>
              <option value="FINAL">FINAL</option>
            </select>
          </div>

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

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={addQuestionToDraft}>
              + Add Question ({draftQuestions.length} added)
            </button>
            <button type="submit">
              Save Questions with Course Code & Verification Number
            </button>
          </div>
        </div>
      </form>

      {/* 3. Student Scores (Mid + Assignment + Final), Send All to Head & Notify/Publish Results */}
      <form
        onSubmit={handleSaveGrade}
        style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}
      >
        <h3>
          3. All Student Scores (Mid + Assignment + Final) • Send to Head • Announce Results
        </h3>
        <div style={{ display: "grid", gap: 10 }}>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            {teacherStudents.map((s) => (
              <option key={s.student_id} value={s.student_id}>
                [{s.batch_code}] {s.institution_student_id} — {s.full_name}
              </option>
            ))}
          </select>
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
          >
            {teacherCourses.map((c) => (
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
              {editingGradeId ? "Update Score (Edit)" : "Save Student Score"}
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
            <button type="button" onClick={handleSendAllToHead}>
              Send All Students&apos; Grades to Department Head
            </button>
            <button type="button" onClick={handleNotifyAndPublishResults}>
              Announce / Notify Results (ውጤት አሳውቅ)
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
                <td>
                  {r.institution_student_id} - {r.full_name}
                </td>
                <td>{r.code}</td>
                <td>{r.mid_score}</td>
                <td>{r.assignment_score}</td>
                <td>{r.final_score}</td>
                <td>
                  {r.score} ({r.grade})
                </td>
                <td>{r.workflow_status || (Number(r.released_to_student) === 1 ? "Announced" : "Draft")}</td>
                <td>
                  <button type="button" onClick={() => startEditRow(r)}>
                    Edit
                  </button>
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
  const [courseCode, setCourseCode] = useState("");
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
        verification_code: verificationCode.trim(),
        course_code: courseCode.trim().toUpperCase(),
        course_name: courseName.trim(),
        institution_student_id: studentId.trim(),
        full_name: fullName.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Verification failed");
    setVerifiedData(data);
    if (onVerified) onVerified(data);
  }

  return (
    <form
      onSubmit={handleVerify}
      style={{ border: "1px solid #ddd", borderRadius: 10, padding: 16 }}
    >
      <h3>Online Exam / Course Access Verification</h3>
      <p>
        Enter Verification Number/Code, Course Code, Course Name, Student ID, and Full Name.
      </p>
      {error && <div style={{ color: "crimson", marginBottom: 8 }}>{error}</div>}
      <div style={{ display: "grid", gap: 10 }}>
        <input
          placeholder="Verification Number / Code"
          value={verificationCode}
          onChange={(e) => setVerificationCode(e.target.value)}
          required
        />
        <input
          placeholder="Course Code (e.g., IT3024)"
          value={courseCode}
          onChange={(e) => setCourseCode(e.target.value)}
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
          <strong>
            Verified for {verifiedData.access_session.full_name} — {verifiedData.exam.title}
          </strong>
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
