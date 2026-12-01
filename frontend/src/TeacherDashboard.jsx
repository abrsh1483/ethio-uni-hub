import { useEffect, useMemo, useState } from "react";

const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function getStoredToken() {
  return (
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("inu_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

function normalizeStr(val) {
  return String(val || "").trim().toLowerCase();
}

function parseBulkQuestionsText(rawText) {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed = [];
  for (const line of lines) {
    // Format: TYPE | Question | OptA | OptB | OptC | OptD | Answer
    const parts = line.split("|").map((p) => p.trim());
    if (parts.length < 2) continue;

    const rawType = String(parts[0] || "choice").toLowerCase();
    let qType = "choice";
    if (rawType === "tf" || rawType === "true_false" || rawType === "t/f") {
      qType = "tf";
    } else if (rawType === "blank" || rawType === "blankspace" || rawType === "fill") {
      qType = "blank";
    }

    const prompt = parts[1];
    if (!prompt) continue;

    if (qType === "tf") {
      parsed.push({
        type: "tf",
        prompt,
        option_a: parts[2] || "True",
        option_b: parts[3] || "False",
        option_c: "",
        option_d: "",
        correct_option: (parts[6] || parts[2] || "A").toUpperCase(),
      });
    } else if (qType === "blank") {
      parsed.push({
        type: "blank",
        prompt,
        option_a: "",
        option_b: "",
        option_c: "",
        option_d: "",
        correct_answer: parts[6] || parts[2] || "",
      });
    } else {
      parsed.push({
        type: "choice",
        prompt,
        option_a: parts[2] || "Option A",
        option_b: parts[3] || "Option B",
        option_c: parts[4] || "Option C",
        option_d: parts[5] || "Option D",
        correct_option: (parts[6] || "A").toUpperCase(),
      });
    }
  }
  return parsed;
}

function isExamTimeReached(exam) {
  if (!exam?.start_at) return true;
  const startMs = new Date(exam.start_at).getTime();
  if (Number.isNaN(startMs)) return true;
  return Date.now() >= startMs;
}

export default function TeacherDashboard({
  staffUser,
  courses = [],
  students = [],
  grades = [],
  pdfs = [],
  exams = [],
  lang,
  onSubmitGrade,
  onAddPdf,
  onCreateExam,
  onRefresh,
}) {
  const isAm = lang === "am";
  const token = getStoredToken();
  const teacherDept = String(staffUser?.department || "").trim();
  const myCode = normalizeStr(staffUser?.staff_code || staffUser?.teacher_code || "");
  const myName = normalizeStr(staffUser?.full_name || staffUser?.teacher_full_name || "");

  const [myAssignments, setMyAssignments] = useState([]);
  const [gradeRows, setGradeRows] = useState(Array.isArray(grades) ? grades : []);

  useEffect(() => {
    if (Array.isArray(grades)) setGradeRows(grades);
  }, [grades]);

  // Strictly scoped courses & students sent by Head to this Teacher
  const assignedCourses = useMemo(() => {
    const allowedIds = new Set(
      myAssignments.map((a) => Number(a.course_id)).filter(Boolean)
    );
    const allowedCodes = new Set(
      myAssignments.map((a) => normalizeStr(a.course_code || a.code)).filter(Boolean)
    );

    const matched = courses.filter((c) => {
      const idMatch = allowedIds.has(Number(c.course_id));
      const codeMatch = allowedCodes.has(normalizeStr(c.code));
      const directCode = myCode && normalizeStr(c.assigned_teacher_code) === myCode;
      const directName = myName && normalizeStr(c.assigned_teacher_name) === myName;
      return idMatch || codeMatch || directCode || directName;
    });

    if (matched.length > 0) return matched;
    if (myAssignments.length > 0) {
      return Array.from(allowedCodes).map((codeVal, idx) => {
        const rec = myAssignments.find(
          (r) => normalizeStr(r.course_code || r.code) === codeVal
        );
        return {
          course_id: rec?.course_id || idx + 1,
          code: (rec?.course_code || codeVal).toUpperCase(),
          title: rec?.course_title || rec?.course_name || codeVal.toUpperCase(),
          credit_hours: 3,
        };
      });
    }
    return [];
  }, [courses, myAssignments, myCode, myName]);

  const assignedStudents = useMemo(() => {
    const batchByStudentId = new Map();
    for (const a of myAssignments) {
      if (a.student_id) {
        batchByStudentId.set(
          Number(a.student_id),
          a.batch_code || a.batch_label || "BATCH-1"
        );
      }
    }
    if (batchByStudentId.size === 0) return [];
    return students
      .filter((s) => batchByStudentId.has(Number(s.student_id)))
      .map((s) => ({
        ...s,
        batch_code: s.batch_code || batchByStudentId.get(Number(s.student_id)),
      }));
  }, [students, myAssignments]);

  // Grade entry state (Mid + Assignment + Final -> notify/announce & send grade to Head)
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [midScore, setMidScore] = useState("");
  const [assignmentScore, setAssignmentScore] = useState("");
  const [finalScore, setFinalScore] = useState("");
  const [savingGrade, setSavingGrade] = useState(false);

  // Material upload state (PPT, PDF, Assignment, Handout)
  const [matTitle, setMatTitle] = useState("");
  const [matType, setMatType] = useState("PPT");
  const [matCourseId, setMatCourseId] = useState("");
  const [matFileName, setMatFileName] = useState("");
  const [matFileBase64, setMatFileBase64] = useState("");
  const [savingMat, setSavingMat] = useState(false);

  // Exam preparation state (T/F, Choice, Blankspace + Course Code + Verification + Exam Time)
  const [examTitle, setExamTitle] = useState("");
  const [examCourseId, setExamCourseId] = useState("");
  const [examCourseCode, setExamCourseCode] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("45");
  const [examStartAt, setExamStartAt] = useState("");
  const [verificationCode, setVerificationCode] = useState("INU-EXAM-2026");

  const [qType, setQType] = useState("choice"); // "choice" | "tf" | "blank"
  const [qPrompt, setQPrompt] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctOpt, setCorrectOpt] = useState("A");
  const [blankAnswer, setBlankAnswer] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [draftQuestions, setDraftQuestions] = useState([]);
  const [savingExam, setSavingExam] = useState(false);

  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (assignedCourses.length > 0) {
      const first = assignedCourses[0];
      const firstId = String(first.course_id);
      if (!selectedCourseId) setSelectedCourseId(firstId);
      if (!matCourseId) setMatCourseId(firstId);
      if (!examCourseId) {
        setExamCourseId(firstId);
        setExamCourseCode(first.code || "");
      }
    }
  }, [assignedCourses]);

  useEffect(() => {
    if (assignedStudents.length > 0 && !selectedStudentId) {
      setSelectedStudentId(String(assignedStudents[0].student_id));
    }
  }, [assignedStudents]);

  async function loadTeacherExtras() {
    const activeToken = getStoredToken();
    if (!activeToken) return;
    const headers = { Authorization: `Bearer ${activeToken}` };
    try {
      const [asRes, grRes] = await Promise.all([
        fetch(`${API_BASE}/api/head/teacher-assignments`, { headers }),
        fetch(`${API_BASE}/api/staff/grades`, { headers }),
      ]);
      if (asRes.ok) {
        const list = await asRes.json();
        setMyAssignments(Array.isArray(list) ? list : []);
      }
      if (grRes.ok) {
        const gList = await grRes.json();
        if (Array.isArray(gList)) setGradeRows(gList);
      }
    } catch {
      // Ignore transient error
    }
  }

  useEffect(() => {
    loadTeacherExtras();
  }, [token, staffUser]);

  function handleMaterialFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMatFileName(file.name);
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".ppt") || lower.endsWith(".pptx")) setMatType("PPT");
    else if (lower.endsWith(".pdf")) setMatType("PDF");
    const reader = new FileReader();
    reader.onload = () => setMatFileBase64(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  const handleAddSingleQuestion = (e) => {
    e.preventDefault();
    if (!qPrompt.trim()) return;

    if (qType === "tf") {
      setDraftQuestions((prev) => [
        ...prev,
        {
          type: "tf",
          prompt: qPrompt.trim(),
          option_a: "True",
          option_b: "False",
          option_c: "",
          option_d: "",
          correct_option: correctOpt,
        },
      ]);
    } else if (qType === "blank") {
      if (!blankAnswer.trim()) return;
      setDraftQuestions((prev) => [
        ...prev,
        {
          type: "blank",
          prompt: qPrompt.trim(),
          option_a: "",
          option_b: "",
          option_c: "",
          option_d: "",
          correct_answer: blankAnswer.trim(),
        },
      ]);
    } else {
      if (!optA.trim() || !optB.trim()) return;
      setDraftQuestions((prev) => [
        ...prev,
        {
          type: "choice",
          prompt: qPrompt.trim(),
          option_a: optA.trim(),
          option_b: optB.trim(),
          option_c: optC.trim() || "N/A",
          option_d: optD.trim() || "N/A",
          correct_option: correctOpt,
        },
      ]);
    }

    setQPrompt("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setBlankAnswer("");
  };

  const handleBulkImportQuestions = () => {
    const parsed = parseBulkQuestionsText(bulkText);
    if (parsed.length === 0) {
      setNotice("Use TYPE | Question | A | B | C | D | Answer.");
      return;
    }
    setDraftQuestions((prev) => [...prev, ...parsed]);
    setBulkText("");
    setNotice(`Imported ${parsed.length} question(s)!`);
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) return;
    setSavingGrade(true);
    setNotice("");
    try {
      const ok = await onSubmitGrade({
        student_id: Number(selectedStudentId),
        course_id: Number(selectedCourseId),
        mid_score: Number(midScore || 0),
        assignment_score: Number(assignmentScore || 0),
        final_score: Number(finalScore || 0),
        forward_to_head: true,
      });
      if (ok) {
        setMidScore("");
        setAssignmentScore("");
        setFinalScore("");
        setNotice(
          isAm
            ? "የተማሪ Mid፣ Assignment እና Final ውጤት ተቀምጦ ለ Department Head ተልኳል።"
            : "Mid, Assignment, and Final scores saved and sent to Department Head!"
        );
        await loadTeacherExtras();
      }
    } finally {
      setSavingGrade(false);
    }
  };

  async function handleAnnounceAllMidAssignmentFinal() {
    if (!token) return;
    setNotice("");
    const res = await fetch(`${API_BASE}/api/teacher/grades/notify-results`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        publish: true,
        notify_students: true,
        forward_to_head: true,
      }),
    });
    const data = await res.json();
    setNotice(
      data.message ||
        data.error ||
        (isAm
          ? "የሁሉም ተማሪዎች Mid፣ Assignment እና Final ውጤት ተሳውቋል እንዲሁም Grade ለ Head ተልኳል።"
          : "All students' Mid, Assignment & Final scores announced and grades sent to Head!")
    );
    await loadTeacherExtras();
  }

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    if (!matTitle.trim() || !matCourseId) return;
    setSavingMat(true);
    setNotice("");
    try {
      const chosenCourse = assignedCourses.find(
        (c) => String(c.course_id) === String(matCourseId)
      );
      const ok = await onAddPdf({
        course_id: Number(matCourseId),
        course_code: chosenCourse?.code || "",
        title: matTitle.trim(),
        doc_type: matType,
        file_name: matFileName,
        file_base64: matFileBase64,
        file_path: matFileName ? `/uploads/${matFileName}` : "/uploads/lecture-material.pdf",
      });
      if (ok) {
        setMatTitle("");
        setMatFileName("");
        setMatFileBase64("");
        setNotice(`${matType} material uploaded for ${chosenCourse?.code || "course"}!`);
      }
    } finally {
      setSavingMat(false);
    }
  };

  const handlePublishExam = async (e) => {
    e.preventDefault();
    if (!examTitle.trim() || !examCourseId || draftQuestions.length === 0) return;
    setSavingExam(true);
    setNotice("");
    try {
      const chosenCourse = assignedCourses.find(
        (c) => String(c.course_id) === String(examCourseId)
      );
      const ok = await onCreateExam({
        course_id: Number(examCourseId),
        course_code: (examCourseCode || chosenCourse?.code || "").trim().toUpperCase(),
        title: examTitle.trim(),
        duration_minutes: Number(durationMinutes || 45),
        start_at: examStartAt || null,
        verification_code: verificationCode.trim() || "INU-EXAM-2026",
        questions: draftQuestions,
      });
      if (ok) {
        setExamTitle("");
        setDraftQuestions([]);
        setNotice(
          isAm
            ? "ፈተና ከ Course Code፣ Verification ቁጥር እና የፈተና ሰዓት ጋር ተዘጋጅቷል።"
            : "Exam prepared with Course Code, Verification Number & Exam Schedule!"
        );
      }
    } finally {
      setSavingExam(false);
    }
  };

  const visibleExamsForTime = exams.filter((ex) => isExamTimeReached(ex));

  return (
    <div className="container py-4">
      <div className="card border-0 shadow-sm rounded-4 mb-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-info text-dark mb-1">TEACHER</span>
            <h3 className="fw-bold mb-0">
              {isAm ? "የመምህር ዳሽቦርድ (Teacher Dashboard)" : "Teacher Dashboard"}
            </h3>
            <small className="text-muted">
              {staffUser?.full_name} ({staffUser?.staff_code})
              {teacherDept ? ` • ${teacherDept}` : ""} • Assigned Courses:{" "}
              {assignedCourses.length} • Assigned Students: {assignedStudents.length}
            </small>
          </div>
          <button
            type="button"
            className="btn btn-outline-dark btn-sm rounded-pill"
            onClick={async () => {
              await loadTeacherExtras();
              if (onRefresh) await onRefresh();
            }}
          >
            {isAm ? "አድስ" : "Refresh"}
          </button>
        </div>

        <div className="alert alert-secondary mt-3 mb-0 py-2 small">
          {isAm
            ? "የትላከላቸውን ተማሪ እና ኮርስ ብቻ ያያሉ/ያስተምራሉ። ፈተና የፈተና ሰዓት ሲደርስ ብቻ ይታያል።"
            : "You only view and teach students and courses sent to you. Exams appear once the scheduled exam time arrives."}
        </div>

        {notice && (
          <div className="alert alert-info mt-3 mb-0 py-2 small" role="alert">
            {notice}
          </div>
        )}
      </div>

      {/* Assigned Courses & Student Batches from Head */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <h5 className="fw-bold mb-3">
          {isAm
            ? "ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር"
            : "Courses & Students Sent by Department Head"}
        </h5>
        <div className="table-responsive" style={{ maxHeight: 220, overflowY: "auto" }}>
          <table className="table table-bordered table-sm align-middle small mb-0">
            <thead>
              <tr>
                <th>Batch</th>
                <th>Course</th>
                <th>Student</th>
              </tr>
            </thead>
            <tbody>
              {myAssignments.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center text-muted py-2">
                    No courses or students sent to you yet.
                  </td>
                </tr>
              ) : (
                myAssignments.map((a) => (
                  <tr key={a.assignment_id}>
                    <td>
                      <span className="badge bg-dark">{a.batch_code}</span>
                    </td>
                    <td>{a.course_code_join || a.course_code || a.course_id || "Assigned"}</td>
                    <td>
                      {a.student_full_name
                        ? `${a.student_full_name} (${a.institution_student_id || a.student_id})`
                        : a.student_id}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scores (Mid + Assignment + Final -> Announce & Send to Head) + PPT/PDF/Assignment Upload */}
      <div className="row g-4 mb-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
              <h5 className="fw-bold mb-0">
                {isAm
                  ? "Mid፣ Assignment እና Final ውጤት • አሳውቅ & ለ Head ላክ"
                  : "Mid, Assignment & Final Scores • Announce & Send Grade to Head"}
              </h5>
              <button
                type="button"
                className="btn btn-sm btn-success fw-bold"
                onClick={handleAnnounceAllMidAssignmentFinal}
              >
                {isAm
                  ? "የሁሉንም ውጤት አሳውቅ & ለ Head ላክ"
                  : "Announce All & Send Grade to Head"}
              </button>
            </div>

            <form onSubmit={handleSaveGrade} className="row g-2 mb-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold mb-1">Assigned Student</label>
                <select
                  className="form-select form-select-sm"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  required
                >
                  <option value="">-- Select Assigned Student --</option>
                  {assignedStudents.map((s) => (
                    <option key={s.student_id} value={s.student_id}>
                      [{s.batch_code}] {s.full_name} ({s.institution_student_id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold mb-1">Assigned Course</label>
                <select
                  className="form-select form-select-sm"
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  required
                >
                  <option value="">-- Select Assigned Course --</option>
                  {assignedCourses.map((c) => (
                    <option key={c.course_id} value={c.course_id}>
                      {c.code} - {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold mb-1">Mid</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control form-control-sm"
                  value={midScore}
                  onChange={(e) => setMidScore(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold mb-1">Assignment</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control form-control-sm"
                  value={assignmentScore}
                  onChange={(e) => setAssignmentScore(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold mb-1">Final</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control form-control-sm"
                  value={finalScore}
                  onChange={(e) => setFinalScore(e.target.value)}
                  required
                />
              </div>
              <div className="col-12 mt-2">
                <button
                  type="submit"
                  className="btn btn-sm btn-primary fw-bold w-100"
                  disabled={
                    savingGrade ||
                    assignedStudents.length === 0 ||
                    assignedCourses.length === 0
                  }
                >
                  {savingGrade
                    ? "Saving..."
                    : isAm
                    ? "ውጤት አስቀምጥ እና ለ Head ላክ"
                    : "Save Score & Send to Head"}
                </button>
              </div>
            </form>

            <div className="table-responsive" style={{ maxHeight: 190, overflowY: "auto" }}>
              <table className="table table-bordered table-sm align-middle small mb-0">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Mid / Asg / Final</th>
                    <th>Total & Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {gradeRows.map((g) => (
                    <tr key={g.grade_id}>
                      <td>{g.full_name}</td>
                      <td>{g.code}</td>
                      <td>
                        {g.mid_score ?? 0} / {g.assignment_score ?? 0} / {g.final_score ?? 0}
                      </td>
                      <td>
                        <strong>{g.score}</strong> ({g.grade})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h5 className="fw-bold mb-3">
              {isAm
                ? "PPT፣ PDF እና Assignment ጫን"
                : "Upload PPT, PDF & Assignment"}
            </h5>
            <form onSubmit={handleSaveMaterial} className="row g-2 mb-3">
              <div className="col-md-7">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Title (e.g. Ch. 2 Slides / Assignment 1)"
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-5">
                <select
                  className="form-select form-select-sm"
                  value={matType}
                  onChange={(e) => setMatType(e.target.value)}
                >
                  <option value="PPT">PPT</option>
                  <option value="PDF">PDF</option>
                  <option value="Assignment">Assignment</option>
                  <option value="Handout">Handout</option>
                </select>
              </div>
              <div className="col-12">
                <select
                  className="form-select form-select-sm"
                  value={matCourseId}
                  onChange={(e) => setMatCourseId(e.target.value)}
                  required
                >
                  <option value="">-- Select Assigned Course --</option>
                  {assignedCourses.map((c) => (
                    <option key={c.course_id} value={c.course_id}>
                      {c.code} - {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <input
                  type="file"
                  accept=".ppt,.pptx,.pdf,.doc,.docx,.zip"
                  className="form-control form-control-sm"
                  onChange={handleMaterialFile}
                />
              </div>
              <div className="col-12">
                <button
                  type="submit"
                  className="btn btn-sm btn-dark fw-bold w-100"
                  disabled={savingMat || assignedCourses.length === 0}
                >
                  {savingMat ? "Uploading..." : isAm ? "ፋይል ጫን" : "Upload Material"}
                </button>
              </div>
            </form>
            <div className="small text-muted">Uploaded materials: {pdfs.length}</div>
          </div>
        </div>
      </div>

      {/* Prepare Exam (T/F, Choice, Blankspace + Course Code + Verification + Exam Time) */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <h5 className="fw-bold mb-3">
          {isAm
            ? "ፈተና ማዘጋጀት (T/F, Choice, Blankspace + Course Code + Verification + ሰዓት)"
            : "Prepare Exam (T/F, Choice, Blankspace + Course Code, Verification & Exam Time)"}
        </h5>

        <div className="row g-2 mb-3">
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Exam Title *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Midterm Exam"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Assigned Course *</label>
            <select
              className="form-select form-select-sm"
              value={examCourseId}
              onChange={(e) => {
                setExamCourseId(e.target.value);
                const found = assignedCourses.find(
                  (c) => String(c.course_id) === String(e.target.value)
                );
                if (found) setExamCourseCode(found.code || "");
              }}
            >
              <option value="">-- Select Assigned Course --</option>
              {assignedCourses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Course Code *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={examCourseCode}
              onChange={(e) => setExamCourseCode(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Verification No. *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Exam Time & Min</label>
            <div className="d-flex gap-1">
              <input
                type="datetime-local"
                className="form-control form-control-sm"
                value={examStartAt}
                onChange={(e) => setExamStartAt(e.target.value)}
              />
              <input
                type="number"
                className="form-control form-control-sm"
                style={{ width: 68 }}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleAddSingleQuestion} className="row g-2 p-3 bg-light rounded-3 mb-3">
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Question Type</label>
            <select
              className="form-select form-select-sm"
              value={qType}
              onChange={(e) => setQType(e.target.value)}
            >
              <option value="choice">Choice (Multiple Choice)</option>
              <option value="tf">T/F (True / False)</option>
              <option value="blank">Blankspace</option>
            </select>
          </div>
          <div className="col-md-9">
            <label className="form-label small fw-semibold mb-1">Question *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder={
                qType === "blank"
                  ? "e.g. TCP provides ____ delivery."
                  : "Enter question..."
              }
              value={qPrompt}
              onChange={(e) => setQPrompt(e.target.value)}
              required
            />
          </div>

          {qType === "choice" && (
            <>
              <div className="col-md-3">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Option A"
                  value={optA}
                  onChange={(e) => setOptA(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-3">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Option B"
                  value={optB}
                  onChange={(e) => setOptB(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Option C"
                  value={optC}
                  onChange={(e) => setOptC(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Option D"
                  value={optD}
                  onChange={(e) => setOptD(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <select
                  className="form-select form-select-sm"
                  value={correctOpt}
                  onChange={(e) => setCorrectOpt(e.target.value)}
                >
                  <option value="A">Ans: A</option>
                  <option value="B">Ans: B</option>
                  <option value="C">Ans: C</option>
                  <option value="D">Ans: D</option>
                </select>
              </div>
            </>
          )}

          {qType === "tf" && (
            <div className="col-md-4">
              <select
                className="form-select form-select-sm"
                value={correctOpt}
                onChange={(e) => setCorrectOpt(e.target.value)}
              >
                <option value="A">True (A)</option>
                <option value="B">False (B)</option>
              </select>
            </div>
          )}

          {qType === "blank" && (
            <div className="col-md-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Blankspace Answer *"
                value={blankAnswer}
                onChange={(e) => setBlankAnswer(e.target.value)}
                required
              />
            </div>
          )}

          <div className="col-12">
            <button type="submit" className="btn btn-sm btn-outline-primary fw-bold">
              + Add Question ({draftQuestions.length})
            </button>
          </div>
        </form>

        <div className="p-3 bg-light rounded-3 border mb-3">
          <label className="form-label small fw-bold mb-1">
            Bulk Questions (TYPE | Question | A | B | C | D | Answer)
          </label>
          <textarea
            rows={3}
            className="form-control form-control-sm mb-2"
            placeholder={`CHOICE | 2 + 2 = ? | 3 | 4 | 5 | 6 | B\nTF | HTTP is stateless. | True | False | | | A\nBLANK | Default HTTPS port is ____. | 443 | | | | 443`}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm btn-secondary fw-bold"
            onClick={handleBulkImportQuestions}
          >
            Import Questions
          </button>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-success fw-bold"
          disabled={
            savingExam ||
            !examTitle.trim() ||
            !examCourseId ||
            draftQuestions.length === 0
          }
          onClick={handlePublishExam}
        >
          {savingExam ? "Publishing..." : isAm ? "ፈተና አዘጋጅ (Save Exam)" : "Save & Schedule Exam"}
        </button>

        <div className="small text-muted mt-2">
          Active exams visible at scheduled time: {visibleExamsForTime.length} / {exams.length}
        </div>
      </div>
    </div>
  );
}
