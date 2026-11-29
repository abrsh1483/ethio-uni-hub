import { useEffect, useState } from "react";

const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function getStoredToken() {
  return (
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

function parseBulkQuestionsText(rawText) {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed = [];
  for (const line of lines) {
    // Format: TYPE | Question | OptA | OptB | OptC | OptD | Answer
    // Example: TF | HTTP is stateless. | True | False | | | A
    // Example: CHOICE | What is 2+2? | 3 | 4 | 5 | 6 | B
    // Example: BLANK | Capital of Ethiopia is ____. | Addis Ababa | | | | Addis Ababa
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

  const [myAssignments, setMyAssignments] = useState([]);

  // Strictly scoped courses and students sent to this Teacher by Head
  const allowedCourseIds = new Set(
    myAssignments.map((a) => Number(a.course_id)).filter(Boolean)
  );
  const allowedStudentIds = new Set(
    myAssignments.map((a) => Number(a.student_id)).filter(Boolean)
  );

  const assignedCourses =
    myAssignments.length > 0
      ? courses.filter((c) => allowedCourseIds.has(Number(c.course_id)))
      : [];
  const assignedStudents =
    myAssignments.length > 0
      ? students.filter((s) => allowedStudentIds.has(Number(s.student_id)))
      : [];

  // Grade entry state (only for assigned students & courses)
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [midScore, setMidScore] = useState("");
  const [assignmentScore, setAssignmentScore] = useState("");
  const [finalScore, setFinalScore] = useState("");
  const [savingGrade, setSavingGrade] = useState(false);

  // Material state
  const [matTitle, setMatTitle] = useState("");
  const [matType, setMatType] = useState("Handout");
  const [matUrl, setMatUrl] = useState("");
  const [savingMat, setSavingMat] = useState(false);

  // Exam creation state (T/F, Choice, Blankspace + Bulk Upload)
  const [examTitle, setExamTitle] = useState("");
  const [examCourseId, setExamCourseId] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("45");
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
      const firstId = String(assignedCourses[0].course_id);
      if (!selectedCourseId) setSelectedCourseId(firstId);
      if (!examCourseId) setExamCourseId(firstId);
    } else {
      setSelectedCourseId("");
      setExamCourseId("");
    }
  }, [assignedCourses.length]);

  async function loadTeacherAssignments() {
    const activeToken = getStoredToken();
    if (!activeToken) return;
    try {
      const res = await fetch(`${API_BASE}/api/head/teacher-assignments`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.ok) {
        const list = await res.json();
        setMyAssignments(Array.isArray(list) ? list : []);
      }
    } catch {
      // Ignore
    }
  }

  useEffect(() => {
    loadTeacherAssignments();
  }, [token, staffUser]);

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
      setNotice("No valid questions found in bulk input. Use TYPE | Question | A | B | C | D | Answer.");
      return;
    }
    setDraftQuestions((prev) => [...prev, ...parsed]);
    setBulkText("");
    setNotice(`Imported ${parsed.length} question(s) at once!`);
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
        setNotice("Grade saved and sent to Department Head!");
      }
    } finally {
      setSavingGrade(false);
    }
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    if (!matTitle.trim()) return;
    setSavingMat(true);
    setNotice("");
    try {
      const ok = await onAddPdf({
        title: matTitle.trim(),
        doc_type: matType,
        file_path: matUrl.trim() || "/uploads/lecture-note.pdf",
      });
      if (ok) {
        setMatTitle("");
        setMatUrl("");
        setNotice("Course material published!");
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
      const ok = await onCreateExam({
        course_id: Number(examCourseId),
        title: examTitle.trim(),
        duration_minutes: Number(durationMinutes || 45),
        verification_code: verificationCode.trim() || "INU-EXAM-2026",
        questions: draftQuestions,
      });
      if (ok) {
        setExamTitle("");
        setDraftQuestions([]);
        setNotice("Exam and questions published!");
      }
    } finally {
      setSavingExam(false);
    }
  };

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
              await loadTeacherAssignments();
              if (onRefresh) await onRefresh();
            }}
          >
            {isAm ? "አድስ" : "Refresh"}
          </button>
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
            ? "ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር (Strict Scope)"
            : "Assigned Courses & Student Batches Sent by Department Head"}
        </h5>
        <div className="table-responsive" style={{ maxHeight: 220, overflowY: "auto" }}>
          <table className="table table-bordered table-sm align-middle small mb-0">
            <thead>
              <tr>
                <th>Batch Code</th>
                <th>Course</th>
                <th>Student</th>
                <th>Department</th>
              </tr>
            </thead>
            <tbody>
              {myAssignments.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-muted py-2">
                    No courses or students sent to you yet. You cannot teach outside assigned records.
                  </td>
                </tr>
              ) : (
                myAssignments.map((a) => (
                  <tr key={a.assignment_id}>
                    <td>
                      <span className="badge bg-dark">{a.batch_code}</span>
                    </td>
                    <td>{a.course_code_join || a.course_code || a.course_id || "General"}</td>
                    <td>
                      {a.student_full_name
                        ? `${a.student_full_name} (${a.institution_student_id || a.student_id})`
                        : a.student_id}
                    </td>
                    <td>{a.department || teacherDept}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grade Entry (Assigned Students & Courses Only) + Materials */}
      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h5 className="fw-bold mb-3">
              {isAm ? "ውጤት መሙላት (ለተላኩ ተማሪዎች ብቻ)" : "Enter Grades (Assigned Students Only)"}
            </h5>
            <form onSubmit={handleSaveGrade} className="row g-2">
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
                      {s.full_name} ({s.institution_student_id})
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
                <label className="form-label small fw-semibold mb-1">Mid Exam</label>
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
                <label className="form-label small fw-semibold mb-1">Final Exam</label>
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
                  disabled={savingGrade || assignedStudents.length === 0 || assignedCourses.length === 0}
                >
                  {savingGrade ? "Saving..." : isAm ? "ውጤት አስቀምጥ እና ላክ" : "Save & Send Grade"}
                </button>
              </div>
            </form>
            <div className="small text-muted mt-2">Recorded grades: {grades.length}</div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h5 className="fw-bold mb-3">
              {isAm ? "የትምህርት ቁሳቁስ አጋራ" : "Share Course Material / Handout"}
            </h5>
            <form onSubmit={handleSaveMaterial} className="row g-2 mb-3">
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Material Title"
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <select
                  className="form-select form-select-sm"
                  value={matType}
                  onChange={(e) => setMatType(e.target.value)}
                >
                  <option value="Handout">Handout</option>
                  <option value="Lecture Note">Lecture Note</option>
                  <option value="Assignment">Assignment</option>
                </select>
              </div>
              <div className="col-12">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="File path or link (optional)"
                  value={matUrl}
                  onChange={(e) => setMatUrl(e.target.value)}
                />
              </div>
              <div className="col-12">
                <button
                  type="submit"
                  className="btn btn-sm btn-dark fw-bold w-100"
                  disabled={savingMat || assignedCourses.length === 0}
                >
                  {savingMat ? "Publishing..." : isAm ? "ቁሳቁስ አጋራ" : "Publish Material"}
                </button>
              </div>
            </form>
            <div className="small text-muted">Available materials: {pdfs.length}</div>
          </div>
        </div>
      </div>

      {/* Exam Preparation: T/F, Choice, Blankspace & Bulk Upload All Questions at Once */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <h5 className="fw-bold mb-3">
          {isAm
            ? "ፈተና ማዘጋጀት (True/False, Choice, Blankspace & Bulk Upload)"
            : "Prepare Exam (True/False, Multiple Choice, Blankspace & Bulk Upload)"}
        </h5>

        <div className="row g-2 mb-3">
          <div className="col-md-4">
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
              onChange={(e) => setExamCourseId(e.target.value)}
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
            <label className="form-label small fw-semibold mb-1">Duration (min)</label>
            <input
              type="number"
              className="form-control form-control-sm"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Verification Code</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
            />
          </div>
        </div>

        {/* Single Question Builder: Choice / T-F / Blankspace */}
        <form onSubmit={handleAddSingleQuestion} className="row g-2 p-3 bg-light rounded-3 mb-3">
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Question Type</label>
            <select
              className="form-select form-select-sm"
              value={qType}
              onChange={(e) => setQType(e.target.value)}
            >
              <option value="choice">Multiple Choice</option>
              <option value="tf">True / False (T/F)</option>
              <option value="blank">Blankspace (Fill in Blank)</option>
            </select>
          </div>
          <div className="col-md-9">
            <label className="form-label small fw-semibold mb-1">Question Prompt *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder={
                qType === "blank"
                  ? "e.g. A distributed system coordinates nodes over a ____."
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
                  <option value="A">Answer: A</option>
                  <option value="B">Answer: B</option>
                  <option value="C">Answer: C</option>
                  <option value="D">Answer: D</option>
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
                <option value="A">Correct Answer: True (A)</option>
                <option value="B">Correct Answer: False (B)</option>
              </select>
            </div>
          )}

          {qType === "blank" && (
            <div className="col-md-6">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Expected Blankspace Answer *"
                value={blankAnswer}
                onChange={(e) => setBlankAnswer(e.target.value)}
                required
              />
            </div>
          )}

          <div className="col-12">
            <button type="submit" className="btn btn-sm btn-outline-primary fw-bold">
              + Add Question ({draftQuestions.length} in draft)
            </button>
          </div>
        </form>

        {/* Bulk Upload All Questions at Once */}
        <div className="p-3 bg-light rounded-3 border mb-3">
          <label className="form-label small fw-bold mb-1">
            Bulk Upload All Questions at Once (One per line: TYPE | Question | A | B | C | D | Answer)
          </label>
          <textarea
            rows={4}
            className="form-control form-control-sm mb-2"
            placeholder={`CHOICE | Which protocol is connection-oriented? | TCP | UDP | ICMP | ARP | A\nTF | RPC stands for Remote Procedure Call. | True | False | | | A\nBLANK | Default HTTP port is ____. | 80 | | | | 80`}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm btn-secondary fw-bold"
            onClick={handleBulkImportQuestions}
          >
            Import All Bulk Questions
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
          {savingExam ? "Publishing..." : isAm ? "ፈተና አትም (Publish Exam)" : "Publish Exam"}
        </button>
        <div className="small text-muted mt-2">Published exams: {exams.length}</div>
      </div>
    </div>
  );
}
