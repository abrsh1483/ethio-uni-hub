import { useEffect, useRef, useState } from "react";

const API_BASE = "http://localhost:5000";

export default function StudentExamPortal({
  exams = [],
  courses = [],
  student = null,
  isAm = false,
  onExitExamMode,
}) {
  const [verificationCode, setVerificationCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [studentIdInput, setStudentIdInput] = useState(
    student?.institution_student_id || ""
  );
  const [fullNameInput, setFullNameInput] = useState(student?.full_name || "");

  const [pastAttempts, setPastAttempts] = useState([]);
  const [activeExam, setActiveExam] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [exitCount, setExitCount] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusType, setStatusType] = useState("info");
  const [submitting, setSubmitting] = useState(false);
  const [finished, setFinished] = useState(false);

  const answersRef = useRef({});
  const exitCountRef = useRef(0);
  const submittedRef = useRef(false);

  const token =
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("token") ||
    "";

  useEffect(() => {
    setStudentIdInput(student?.institution_student_id || "");
    setFullNameInput(student?.full_name || "");
  }, [student]);

  async function loadPastAttempts() {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/api/student/exam-submissions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const rows = await res.json();
        setPastAttempts(Array.isArray(rows) ? rows : []);
      }
    } catch {
      // Ignore network error on initial load
    }
  }

  useEffect(() => {
    loadPastAttempts();
  }, [token]);

  const submitExamPayload = async (isAuto = false, latestExitCount = 0) => {
    if (!activeExam || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch(
        `${API_BASE}/api/student/exams/${activeExam.exam_id}/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            answers: answersRef.current,
            tab_exit_count: latestExitCount,
            auto_submitted: isAuto,
          }),
        }
      );
      const data = await res.json();
      setFinished(true);
      setActiveExam(null);
      setStatusType(isAuto ? "warning" : "success");
      setStatusMsg(
        data.message ||
          (isAuto
            ? "ከመፈተኛው ገጽ 3 ጊዜ ስለወጡ የሰሩት ብቻ ለመምህሩ ተልኳል!"
            : "ፈተናው ተጠናቆ ለመምህሩ ተልኳል!")
      );
      await loadPastAttempts();
    } catch {
      setStatusType("danger");
      setStatusMsg("ፈተናውን በመላክ ላይ የኔትወርክ ስህተት ተከስቷል።");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!activeExam || finished) return;

    const handleLeaveExam = () => {
      if (submittedRef.current) return;
      const nextCount = exitCountRef.current + 1;
      exitCountRef.current = nextCount;
      setExitCount(nextCount);

      if (nextCount >= 3) {
        submitExamPayload(true, nextCount);
      } else {
        setStatusType("danger");
        setStatusMsg(
          isAm
            ? `ማስጠንቀቂያ (${nextCount}/3): ከመፈተኛው ገጽ ወጥተዋል! 3 ጊዜ ከወጡ እስካሁን የሰሩት ብቻ በራስ-ሰር ለመምህሩ ይላካል።`
            : `Warning (${nextCount}/3): You left the exam screen! On the 3rd exit, your current answers will auto-submit to the teacher.`
        );
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) handleLeaveExam();
    };
    const onWindowBlur = () => {
      handleLeaveExam();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [activeExam, finished, isAm]);

  const findMatchingExam = () => {
    const codeNorm = verificationCode.trim().toLowerCase();
    const courseNorm = courseName.trim().toLowerCase();

    return exams.find((ex) => {
      const exCode = String(ex.verification_code || "").trim().toLowerCase();
      const linkedCourse = courses.find(
        (c) => Number(c.course_id) === Number(ex.course_id)
      );
      const exCourseTitle = String(
        linkedCourse?.title || ex.course_title || ""
      )
        .trim()
        .toLowerCase();
      const exCourseCode = String(
        linkedCourse?.code || ex.course_code || ""
      )
        .trim()
        .toLowerCase();

      const codeMatches = codeNorm && exCode === codeNorm;
      const courseMatches =
        !courseNorm ||
        exCourseTitle.includes(courseNorm) ||
        exCourseCode.includes(courseNorm);

      return codeMatches && courseMatches;
    });
  };

  const handleVerifyAndStart = async (e) => {
    e.preventDefault();
    setStatusMsg("");

    if (!verificationCode.trim() || !courseName.trim()) {
      setStatusType("warning");
      setStatusMsg(
        isAm
          ? "እባክዎ Verification Code እና Course Name ያስገቡ።"
          : "Please enter both Verification Code and Course Name."
      );
      return;
    }

    const matchedExam = findMatchingExam();
    if (!matchedExam) {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "Verification Code ወይም Course Name አልተገኘም ወይም ጊዜው አልፎበታል።"
          : "No matching exam found for the entered Verification Code and Course Name."
      );
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE}/api/student/exams/${matchedExam.exam_id}/start`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            verification_code: verificationCode.trim(),
            course_name: courseName.trim(),
            institution_student_id: studentIdInput.trim(),
            full_name: fullNameInput.trim(),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setStatusType("danger");
        setStatusMsg(data.error || "Verification failed.");
        return;
      }

      submittedRef.current = false;
      exitCountRef.current = 0;
      answersRef.current = {};
      setAnswers({});
      setExitCount(0);
      setCurrentIdx(0);
      setFinished(false);
      setActiveExam({
        ...data.exam,
        course_name: courseName.trim(),
      });
    } catch {
      setStatusType("danger");
      setStatusMsg("Network error starting exam.");
    }
  };

  const handleSelectAnswer = (qIdx, val) => {
    const updated = { ...answers, [qIdx]: val };
    setAnswers(updated);
    answersRef.current = updated;
  };

  const totalQ = activeExam?.questions?.length || 0;
  const currentQ = activeExam?.questions?.[currentIdx] || null;
  const allAnswered =
    totalQ > 0 &&
    activeExam.questions.every((_, idx) => String(answers[idx] || "").trim() !== "");

  // Exam-Only Full-Screen View (hides all other portal menus & sections)
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 overflow-auto d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: "#061529", color: "#ffffff", zIndex: 2000 }}
    >
      <div className="w-100" style={{ maxWidth: 760 }}>
        <div
          className="card border-0 rounded-4 p-4 shadow-lg"
          style={{ backgroundColor: "#0c2340", color: "#ffffff" }}
        >
          <div className="d-flex justify-content-between align-items-center border-bottom border-secondary pb-3 mb-3">
            <div>
              <span className="badge bg-info text-dark fw-bold mb-1">
                {isAm
                  ? "ኦንላይን ፈተና (Verification Code & Course Verification)"
                  : "ONLINE EXAM (Verification Code & Course Verification)"}
              </span>
              <h5 className="fw-bold mb-0">
                {isAm
                  ? "1. ፈተና ለመጀመር Verification Code እና Course Name ያረጋግጡ"
                  : "1. Verify Verification Code and Course Name to Start Exam"}
              </h5>
            </div>
            {!activeExam && onExitExamMode && (
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                onClick={onExitExamMode}
              >
                {isAm ? "← ወደ ዳሽቦርድ ተመለስ" : "← Back to Portal"}
              </button>
            )}
          </div>

          {statusMsg && (
            <div className={`alert alert-${statusType} fw-semibold small`} role="alert">
              {statusMsg}
            </div>
          )}

          {!activeExam ? (
            <>
              <form onSubmit={handleVerifyAndStart} className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label small text-warning fw-bold">
                    Verification Code *
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-white border-warning"
                    placeholder="e.g. INU-EXAM-2026"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-info fw-bold">
                    Course Name *
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-white border-info"
                    placeholder="e.g. Distributed Systems"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-light fw-semibold">
                    Student ID *
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-white border-secondary"
                    value={studentIdInput}
                    onChange={(e) => setStudentIdInput(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small text-light fw-semibold">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-white border-secondary"
                    value={fullNameInput}
                    onChange={(e) => setFullNameInput(e.target.value)}
                    required
                  />
                </div>
                <div className="col-12">
                  <button type="submit" className="btn btn-info fw-bold w-100">
                    {isAm
                      ? "አረጋግጥ እና ፈተና ጀምር (Verify & Start Exam)"
                      : "Verify & Start Exam"}
                  </button>
                </div>
              </form>

              {/* Past Attempts Table */}
              <div className="border-top border-secondary pt-3">
                <h6 className="fw-bold mb-2 text-info">
                  {isAm ? "ያለፉ ሙከራዎች" : "Past Attempts"}
                </h6>
                <div className="table-responsive">
                  <table className="table table-dark table-bordered table-sm align-middle small mb-0">
                    <thead>
                      <tr>
                        <th>Exam</th>
                        <th>Course</th>
                        <th>Score (%)</th>
                        <th>Submitted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pastAttempts.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-center text-muted py-2">
                            {isAm
                              ? "እስካሁን የተፈተኑ ያለፉ ሙከራዎች የሉም።"
                              : "No past exam attempts found."}
                          </td>
                        </tr>
                      ) : (
                        pastAttempts.map((item) => {
                          const pct =
                            item.total_questions > 0
                              ? Math.round(
                                  (Number(item.score || 0) /
                                    Number(item.total_questions)) *
                                    100
                                )
                              : 0;
                          return (
                            <tr key={item.submission_id}>
                              <td>{item.exam_title || `Exam #${item.exam_id}`}</td>
                              <td>{item.course_title || item.course_code || "-"}</td>
                              <td>
                                {pct}% ({item.score}/{item.total_questions})
                              </td>
                              <td>
                                {item.submitted_at
                                  ? new Date(item.submitted_at).toLocaleString()
                                  : "-"}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3 small">
                <span className="badge bg-primary">
                  {activeExam.title} • {activeExam.course_name} • Question{" "}
                  {currentIdx + 1} of {totalQ}
                </span>
                <span className="badge bg-danger">
                  {isAm ? `ከገጽ መውጫ: ${exitCount}/3` : `Tab Exits: ${exitCount}/3`}
                </span>
              </div>

              {currentQ && (
                <div className="p-3 rounded-3 mb-4" style={{ backgroundColor: "#112f55" }}>
                  <p className="fw-bold fs-6 mb-3">
                    {currentIdx + 1}. {currentQ.prompt}
                  </p>

                  {currentQ.type === "tf" && (
                    <div className="d-grid gap-2">
                      {[
                        { key: "A", label: currentQ.option_a || "True" },
                        { key: "B", label: currentQ.option_b || "False" },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          className={`btn text-start ${
                            answers[currentIdx] === opt.key
                              ? "btn-info text-dark fw-bold"
                              : "btn-outline-light"
                          }`}
                          onClick={() => handleSelectAnswer(currentIdx, opt.key)}
                        >
                          {opt.key}. {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {currentQ.type === "choice" && (
                    <div className="d-grid gap-2">
                      {[
                        { key: "A", label: currentQ.option_a },
                        { key: "B", label: currentQ.option_b },
                        { key: "C", label: currentQ.option_c },
                        { key: "D", label: currentQ.option_d },
                      ]
                        .filter((o) => o.label)
                        .map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            className={`btn text-start ${
                              answers[currentIdx] === opt.key
                                ? "btn-info text-dark fw-bold"
                                : "btn-outline-light"
                            }`}
                            onClick={() => handleSelectAnswer(currentIdx, opt.key)}
                          >
                            {opt.key}. {opt.label}
                          </button>
                        ))}
                    </div>
                  )}

                  {currentQ.type === "blank" && (
                    <input
                      type="text"
                      className="form-control bg-dark text-white border-info"
                      placeholder={
                        isAm ? "መልስዎን እዚህ ይጻፉ..." : "Type your blankspace answer..."
                      }
                      value={answers[currentIdx] || ""}
                      onChange={(e) => handleSelectAnswer(currentIdx, e.target.value)}
                    />
                  )}
                </div>
              )}

              <div className="d-flex justify-content-between align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline-warning fw-bold"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  {isAm ? "← Back (ወደ ኋላ ተመልሰህ ቼክ አድርግ)" : "← Back (Review)"}
                </button>

                {currentIdx < totalQ - 1 ? (
                  <button
                    type="button"
                    className="btn btn-info fw-bold"
                    disabled={!String(answers[currentIdx] || "").trim()}
                    onClick={() => setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))}
                  >
                    {isAm ? "Next (ቀጣይ ጥያቄ) →" : "Next Question →"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-success fw-bold"
                    disabled={submitting || !allAnswered}
                    onClick={() => submitExamPayload(false, exitCount)}
                  >
                    {submitting
                      ? "Submitting..."
                      : isAm
                      ? "ሁሉንም ጨርሻለሁ — Submit Exam"
                      : "Finish & Submit All"}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}