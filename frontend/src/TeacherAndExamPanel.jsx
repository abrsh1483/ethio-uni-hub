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

import React, { useEffect, useMemo, useState } from "react";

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

function getStoredToken(propToken) {
  return (
    propToken ||
    null ||
    null ||
    null ||
    ""
  );
}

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
  const activeToken = getStoredToken(token);
  const myCode = normalizeStr(
    teacherUser?.staff_code || teacherUser?.teacher_code || ""
  );
  const myName = normalizeStr(
    teacherUser?.full_name || teacherUser?.teacher_full_name || ""
  );

  const safeStudents = Array.isArray(students) ? students : [];
  const safeCourses = Array.isArray(courses) ? courses : [];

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
    ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
  };

  useEffect(() => {
    if (Array.isArray(assignments)) {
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

    const matched = safeCourses.filter((c) => {
      const idMatch = assignedCourseIds.has(Number(c.course_id));
      const codeMatch = assignedCourseCodes.has(normalizeStr(c.code));
      const directCodeMatch =
        myCode && normalizeStr(c.assigned_teacher_code) === myCode;
      const directNameMatch =
        myName && normalizeStr(c.assigned_teacher_name) === myName;
      return idMatch || codeMatch || directCodeMatch || directNameMatch;
    });

    if (matched.length > 0) return matched;

    if (assignedRecords.length > 0 && assignedCourseCodes.size > 0) {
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

    if (assignedRecords.length > 0) return [];
    return safeCourses;
  }, [safeCourses, assignedRecords, myCode, myName]);

  // Filter strictly to students sent/assigned in a batch by Department Head
  const teacherStudents = useMemo(() => {
    const batchMap = new Map();
    for (const a of assignedRecords) {
      if (a.student_id) {
        batchMap.set(
          Number(a.student_id),
          a.batch_code || a.batch_label || "BATCH-1"
        );
      }
    }

    if (batchMap.size > 0) {
      return safeStudents
        .filter((s) => batchMap.has(Number(s.student_id)))
        .map((s) => ({
          ...s,
          batch_code:
            s.batch_code ||
            s.batch_label ||
            batchMap.get(Number(s.student_id)) ||
            "BATCH-1",
        }));
    }

    return safeStudents.map((s) => ({
      ...s,
      batch_code: s.batch_code || s.batch_label || "ASSIGNED-BATCH",
    }));
  }, [safeStudents, assignedRecords]);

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
  }, [teacherCourses, matCourseId, prepCourseId, selectedCourseId]);

  useEffect(() => {
    if (teacherStudents.length > 0 && !selectedStudentId) {
      setSelectedStudentId(teacherStudents[0].student_id);
    }
  }, [teacherStudents, selectedStudentId]);

  async function loadTeacherData() {
    if (!activeToken) return;
    try {
      const [mRes, gRes, aRes] = await Promise.all([
        fetch(`${API_BASE}/pdfs`, { headers }),
        fetch(`${API_BASE}/staff/grades`, { headers }),
        fetch(`${API_BASE}/teacher/assignments`, { headers }),
      ]);
      if (mRes.ok) {
        const mData = await mRes.json().catch(() => []);
        setMaterials(Array.isArray(mData) ? mData : []);
      }
      if (gRes.ok) {
        const gData = await gRes.json().catch(() => []);
        setGradeRows(Array.isArray(gData) ? gData : []);
      }
      if (aRes.ok) {
        const aData = await aRes.json().catch(() => []);
        if (Array.isArray(aData)) setAssignedRecords(aData);
        else if (Array.isArray(aData?.assignments)) {
          setAssignedRecords(aData.assignments);
        }
      }
    } catch {
      // Ignore transient load error
    }
  }

  useEffect(() => {
    if (activeToken) loadTeacherData();
  }, [activeToken]);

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
    try {
      const res = await fetch(`${API_BASE}/teacher/materials`, {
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setStatusMsg(data.error || "Upload failed");
      setStatusMsg(data.message || "Material uploaded successfully!");
      setMatTitle("");
      setMatFileName("");
      setMatFileBase64("");
      loadTeacherData();
    } catch {
      setStatusMsg("Network error while uploading material.");
    }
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

    try {
      const res = await fetch(`${API_BASE}/teacher/courses-with-questions`, {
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return setStatusMsg(data.error || "Failed to prepare course questions");
      }
      setStatusMsg(
        data.message || "Course questions & verification number saved!"
      );
      setVerificationNumber("");
      setDraftQuestions([]);
      setQPrompt("");
      setQOptA("");
      setQOptB("");
      setQOptC("");
      setQOptD("");
      if (onRefresh) onRefresh();
    } catch {
      setStatusMsg("Network error while saving course questions.");
    }
  }

  async function handleSaveGrade(e) {
    e.preventDefault();
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/teacher/grades/save`, {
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setStatusMsg(data.error || "Failed to save score");
      setStatusMsg(data.message || "Student score saved!");
      setEditingGradeId(null);
      setMidScore("");
      setAssignmentScore("");
      setFinalScore("");
      loadTeacherData();
    } catch {
      setStatusMsg("Network error while saving student score.");
    }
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
    try {
      const res = await fetch(`${API_BASE}/teacher/grades/send-to-head`, {
        method: "POST",
        headers,
        body: JSON.stringify({ send_all: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return setStatusMsg(data.error || "Failed to send grades to Head");
      }
      setStatusMsg(data.message || "All student grades sent to Department Head!");
      loadTeacherData();
    } catch {
      setStatusMsg("Network error while sending grades to Head.");
    }
  }

  async function handleNotifyAndPublishResults() {
    setStatusMsg("");
    try {
      const res = await fetch(`${API_BASE}/teacher/grades/notify-results`, {
        method: "POST",
        headers,
        body: JSON.stringify({ publish: true, notify_students: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return setStatusMsg(data.error || "Failed to publish/notify results");
      }
      setStatusMsg(data.message || "Results announced & published to students!");
      loadTeacherData();
    } catch {
      setStatusMsg("Network error while announcing results.");
    }
  }

  const computedTotal =
    Number(midScore || 0) +
    Number(assignmentScore || 0) +
    Number(finalScore || 0);

  return (
    <div style={wrapStyle}>
      <div style={roleHeaderBanner}>
        <span style={roleBadgeStyle}>ROLE: TEACHER</span>
        <span style={{ fontSize: 13, color: "#cbd5e1" }}>
          {teacherUser?.full_name || "Instructor"}{" "}
          {teacherUser?.staff_code ? `(${teacherUser.staff_code})` : ""} — Scoped to
          assigned courses &amp; Head student batches.
        </span>
      </div>

      {statusMsg && <div style={statusBannerStyle}>{statusMsg}</div>}

      {/* Assigned Courses & Batch Students Sent by Department Head */}
      <div style={cardStyle}>
        <h3 style={sectionTitleStyle}>
          Assigned Courses &amp; Head Batch Students
        </h3>
        <div style={{ marginBottom: 10, fontSize: 14 }}>
          <strong style={{ color: "#38bdf8" }}>
            Assigned Courses ({teacherCourses.length}):
          </strong>{" "}
          {teacherCourses.length > 0
            ? teacherCourses.map((c) => `${c.code} - ${c.title}`).join(" | ")
            : "No course assigned yet"}
        </div>
        <div style={{ fontSize: 13 }}>
          <strong style={{ color: "#38bdf8" }}>
            Students Sent by Head ({teacherStudents.length}):
          </strong>
          {teacherStudents.length === 0 ? (
            <div style={{ color: "#94a3b8", marginTop: 6 }}>
              No students assigned in batch yet.
            </div>
          ) : (
            <ul style={{ marginTop: 6, marginBottom: 0, paddingLeft: 20 }}>
              {teacherStudents.map((s) => (
                <li key={s.student_id} style={{ marginBottom: 4 }}>
                  [{s.batch_code}] {s.institution_student_id} — {s.full_name} (
                  {s.department})
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 1. Upload Handout, PDF & PPT (MID / FINAL / GENERAL) */}
      <form onSubmit={handleUploadMaterial} style={cardStyle}>
        <h3 style={sectionTitleStyle}>
          1. Upload Handout, PDF &amp; PPT Materials (Mid &amp; Final)
        </h3>
        <div style={{ display: "grid", gap: 10 }}>
          <div style={grid2}>
            <select
              value={matDocCategory}
              onChange={(e) => setMatDocCategory(e.target.value)}
              style={inputStyle}
            >
              <option value="HANDOUT">Handout</option>
              <option value="PDF">PDF Document</option>
              <option value="PPT">PPT Presentation</option>
            </select>
            <select
              value={matStage}
              onChange={(e) => setMatStage(e.target.value)}
              style={inputStyle}
            >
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
            style={inputStyle}
          >
            <option value="">-- Select Assigned Course --</option>
            {teacherCourses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>

          <div style={gridCodeName}>
            <input
              placeholder="Course Code (e.g., IT3024)"
              value={matCourseCode}
              onChange={(e) => setMatCourseCode(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              placeholder="Course Name (e.g., Distributed Systems)"
              value={matCourseName}
              onChange={(e) => setMatCourseName(e.target.value)}
              style={inputStyle}
              required
            />
          </div>

          <input
            placeholder="Material Title (e.g., Chapter 1-3 Handout / Slides)"
            value={matTitle}
            onChange={(e) => setMatTitle(e.target.value)}
            style={inputStyle}
            required
          />
          <input
            type="file"
            accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            onChange={handleFileChange}
            style={inputStyle}
          />
          <div>
            <button type="submit" style={primaryBtn}>
              Upload {matDocCategory} ({matStage})
            </button>
          </div>
        </div>

        <div style={{ marginTop: 12, fontSize: 13 }}>
          <strong style={{ color: "#38bdf8" }}>
            Uploaded Materials ({materials.length}):
          </strong>
          <ul style={{ marginTop: 6, marginBottom: 0, paddingLeft: 20 }}>
            {materials.map((m) => (
              <li key={m.doc_id} style={{ marginBottom: 4 }}>
                [{m.doc_type || "Material"} • {m.exam_stage || "MID"}] {m.title} —{" "}
                {m.course_code ? `${m.course_code} - ` : ""}
                {m.course_name} {m.file_path ? `(${m.file_path})` : ""}
              </li>
            ))}
          </ul>
        </div>
      </form>

      {/* 2. Prepare Questions per Course with Course Code & Verification Number */}
      <form onSubmit={handleSaveCourseWithQuestions} style={cardStyle}>
        <h3 style={sectionTitleStyle}>
          2. Prepare Exam Questions by Course Code &amp; Verification Number
        </h3>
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
            style={inputStyle}
          >
            <option value="">-- Select Assigned Course --</option>
            {teacherCourses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>

          <div style={grid2}>
            <input
              placeholder="Course Code (e.g., IT3024)"
              value={prepCourseCode}
              onChange={(e) => setPrepCourseCode(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              placeholder="Course Name (e.g., Distributed Systems)"
              value={prepCourseName}
              onChange={(e) => setPrepCourseName(e.target.value)}
              style={inputStyle}
              required
            />
          </div>

          <div style={grid3}>
            <input
              placeholder="Verification Number / Code (e.g., 582910 or INU-MID-101)"
              value={verificationNumber}
              onChange={(e) => setVerificationNumber(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="number"
              min="5"
              max="240"
              placeholder="Duration (Minutes)"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              style={inputStyle}
            />
            <select
              value={prepStage}
              onChange={(e) => setPrepStage(e.target.value)}
              style={inputStyle}
            >
              <option value="MID">MID</option>
              <option value="FINAL">FINAL</option>
            </select>
          </div>

          <input
            placeholder="Question Prompt"
            value={qPrompt}
            onChange={(e) => setQPrompt(e.target.value)}
            style={inputStyle}
          />
          <div style={grid2}>
            <input
              placeholder="Option A"
              value={qOptA}
              onChange={(e) => setQOptA(e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Option B"
              value={qOptB}
              onChange={(e) => setQOptB(e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Option C"
              value={qOptC}
              onChange={(e) => setQOptC(e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Option D"
              value={qOptD}
              onChange={(e) => setQOptD(e.target.value)}
              style={inputStyle}
            />
          </div>
          <select
            value={qCorrect}
            onChange={(e) => setQCorrect(e.target.value)}
            style={inputStyle}
          >
            <option value="A">Correct Option: A</option>
            <option value="B">Correct Option: B</option>
            <option value="C">Correct Option: C</option>
            <option value="D">Correct Option: D</option>
          </select>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={addQuestionToDraft} style={secondaryBtn}>
              + Add Question ({draftQuestions.length} added)
            </button>
            <button type="submit" style={primaryBtn}>
              Save Questions with Course Code &amp; Verification Number
            </button>
          </div>
        </div>
      </form>

      {/* 3. Student Scores (Mid + Assignment + Final), Send All to Head & Notify/Publish Results */}
      <form onSubmit={handleSaveGrade} style={cardStyle}>
        <h3 style={sectionTitleStyle}>
          3. All Student Scores (Mid + Assignment + Final) • Send to Head • Announce
          Results
        </h3>
        <div style={{ display: "grid", gap: 10 }}>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            style={inputStyle}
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
            style={inputStyle}
          >
            {teacherCourses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.code} — {c.title}
              </option>
            ))}
          </select>
          <div style={grid3}>
            <input
              type="number"
              step="0.5"
              placeholder="Mid Score"
              value={midScore}
              onChange={(e) => setMidScore(e.target.value)}
              style={inputStyle}
            />
            <input
              type="number"
              step="0.5"
              placeholder="Assignment Score"
              value={assignmentScore}
              onChange={(e) => setAssignmentScore(e.target.value)}
              style={inputStyle}
            />
            <input
              type="number"
              step="0.5"
              placeholder="Final Score"
              value={finalScore}
              onChange={(e) => setFinalScore(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ fontSize: 14 }}>
            <strong style={{ color: "#facc15" }}>
              Total Score: {computedTotal}
            </strong>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="submit" style={primaryBtn}>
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
                style={secondaryBtn}
              >
                Cancel Edit
              </button>
            )}
            <button type="button" onClick={handleSendAllToHead} style={goldBtn}>
              Send All Students&apos; Grades to Department Head
            </button>
            <button
              type="button"
              onClick={handleNotifyAndPublishResults}
              style={greenBtn}
            >
              Announce / Notify Results (ውጤት አሳውቅ)
            </button>
          </div>
        </div>

        <div style={{ overflowX: "auto", marginTop: 14 }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Student</th>
                <th style={thStyle}>Course</th>
                <th style={thStyle}>Mid</th>
                <th style={thStyle}>Assignment</th>
                <th style={thStyle}>Final</th>
                <th style={thStyle}>Total</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Action</th>
              </tr>
            </thead>
            <tbody>
              {gradeRows.map((r) => (
                <tr key={r.grade_id}>
                  <td style={tdStyle}>
                    {r.institution_student_id} - {r.full_name}
                  </td>
                  <td style={tdStyle}>{r.code}</td>
                  <td style={tdStyle}>{r.mid_score}</td>
                  <td style={tdStyle}>{r.assignment_score}</td>
                  <td style={tdStyle}>{r.final_score}</td>
                  <td style={tdStyle}>
                    {r.score} ({r.grade})
                  </td>
                  <td style={tdStyle}>
                    {r.workflow_status ||
                      (Number(r.released_to_student) === 1
                        ? "Announced"
                        : "Draft")}
                  </td>
                  <td style={tdStyle}>
                    <button
                      type="button"
                      onClick={() => startEditRow(r)}
                      style={secondaryBtn}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  );
}

export function StudentExamVerificationBox({ token, onVerified }) {
  const activeToken = getStoredToken(token);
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
    try {
      const res = await fetch(`${API_BASE}/exams/verify-access`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
        },
        body: JSON.stringify({
          verification_code: verificationCode.trim(),
          course_code: courseCode.trim().toUpperCase(),
          course_name: courseName.trim(),
          institution_student_id: studentId.trim(),
          full_name: fullName.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setError(data.error || "Verification failed");
      setVerifiedData(data);
      if (onVerified) onVerified(data);
    } catch {
      setError("Network error while verifying exam access.");
    }
  }

  return (
    <form onSubmit={handleVerify} style={cardStyle}>
      <span style={roleBadgeStyle}>ROLE: STUDENT — EXAM VERIFICATION</span>
      <h3 style={{ ...sectionTitleStyle, marginTop: 8 }}>
        Online Exam / Course Access Verification
      </h3>
      <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 0 }}>
        Enter Verification Number/Code, Course Code, Course Name, Student ID, and
        Full Name.
      </p>
      {error && <div style={errorBannerStyle}>{error}</div>}
      <div style={{ display: "grid", gap: 10 }}>
        <input
          placeholder="Verification Number / Code"
          value={verificationCode}
          onChange={(e) => setVerificationCode(e.target.value)}
          style={inputStyle}
          required
        />
        <input
          placeholder="Course Code (e.g., IT3024)"
          value={courseCode}
          onChange={(e) => setCourseCode(e.target.value)}
          style={inputStyle}
          required
        />
        <input
          placeholder="Course Name"
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
          style={inputStyle}
          required
        />
        <input
          placeholder="Student ID (e.g., INU1600702)"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          style={inputStyle}
          required
        />
        <input
          placeholder="Full Name (e.g., ABRHAM MINALE BELETE)"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          style={inputStyle}
          required
        />
        <div>
          <button type="submit" style={primaryBtn}>
            Verify &amp; Open Questions
          </button>
        </div>
      </div>
      {verifiedData && (
        <div style={verifiedBoxStyle}>
          <strong>
            Verified for {verifiedData.access_session?.full_name} —{" "}
            {verifiedData.exam?.title}
          </strong>
          <ol style={{ marginTop: 8, marginBottom: 0, paddingLeft: 20 }}>
            {(verifiedData.questions || []).map((q) => (
              <li key={q.question_id} style={{ marginBottom: 6 }}>
                {q.prompt} — A: {q.option_a} | B: {q.option_b} | C: {q.option_c} |
                D: {q.option_d}
              </li>
            ))}
          </ol>
        </div>
      )}
    </form>
  );
}

const wrapStyle = {
  display: "grid",
  gap: 18,
  marginTop: 12,
  color: "#f8fafc",
};

const roleHeaderBanner = {
  background: "#061529",
  border: "1px solid #1e3a5f",
  borderRadius: 12,
  padding: "10px 14px",
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 10,
};

const roleBadgeStyle = {
  display: "inline-block",
  background: "#0284c7",
  color: "#fff",
  padding: "3px 10px",
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 0.4,
};

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 20,
  color: "#f8fafc",
};

const sectionTitleStyle = {
  margin: "0 0 12px",
  fontSize: 17,
  fontWeight: 700,
  color: "#facc15",
};

const grid2 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: 8,
};

const grid3 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  gap: 8,
};

const gridCodeName = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 8,
};

const inputStyle = {
  width: "100%",
  padding: "9px 11px",
  borderRadius: 10,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 13,
  boxSizing: "border-box",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
};

const thStyle = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "1px solid #1e3a5f",
  background: "#061529",
  color: "#facc15",
};

const tdStyle = {
  padding: "8px 10px",
  borderBottom: "1px solid #122947",
  color: "#e2e8f0",
};

const statusBannerStyle = {
  padding: 12,
  borderRadius: 10,
  background: "#0c2544",
  border: "1px solid #38bdf8",
  color: "#e0f2fe",
  fontWeight: 600,
  fontSize: 13,
};

const errorBannerStyle = {
  padding: 10,
  borderRadius: 10,
  background: "#991b1b",
  color: "#fef2f2",
  marginBottom: 10,
  fontSize: 13,
  fontWeight: 600,
};

const verifiedBoxStyle = {
  marginTop: 14,
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 12,
  padding: 14,
  fontSize: 13,
  color: "#e2e8f0",
};

const primaryBtn = {
  background: "#0284c7",
  color: "#fff",
  border: "none",
  borderRadius: 9,
  padding: "9px 14px",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

const greenBtn = {
  background: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: 9,
  padding: "9px 14px",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

const goldBtn = {
  background: "#eab308",
  color: "#051324",
  border: "none",
  borderRadius: 9,
  padding: "9px 14px",
  fontWeight: 800,
  fontSize: 13,
  cursor: "pointer",
};

const secondaryBtn = {
  background: "#061529",
  color: "#f8fafc",
  border: "1px solid #2b4c7e",
  borderRadius: 9,
  padding: "8px 12px",
  fontWeight: 600,
  fontSize: 12,
  cursor: "pointer",
};
