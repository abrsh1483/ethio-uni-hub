import { useEffect, useRef, useState } from "react";

const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const FIVE_MINUTES_MS = 5 * 60 * 1000;

function isExamScheduleReached(exam) {
  if (!exam?.start_at) return true;
  const startMs = new Date(exam.start_at).getTime();
  if (Number.isNaN(startMs)) return true;
  return Date.now() >= startMs;
}

function isVerificationExpired(exam) {
  if (!exam) return false;
  const now = Date.now();
  const rawExpiry =
    exam.code_expires_at || exam.verification_expires_at || exam.expires_at;
  if (rawExpiry) {
    const expTime = new Date(rawExpiry).getTime();
    if (!Number.isNaN(expTime) && now > expTime) {
      return true;
    }
  }
  const createdRaw = exam.code_generated_at || exam.updated_at || exam.created_at;
  if (createdRaw && !rawExpiry) {
    const createdTime = new Date(createdRaw).getTime();
    if (!Number.isNaN(createdTime) && now - createdTime > FIVE_MINUTES_MS) {
      return true;
    }
  }
  return false;
}

function formatSeconds(sec) {
  const safe = Math.max(0, Number(sec || 0));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export default function StudentExamPortal({
  exams = [],
  courses = [],
  student = null,
  isAm = false,
  onExitExamMode,
}) {
  const [verificationCode, setVerificationCode] = useState("");
  const [courseCodeInput, setCourseCodeInput] = useState("");
  const [studentIdInput, setStudentIdInput] = useState(
    student?.institution_student_id || ""
  );
  const [fullNameInput, setFullNameInput] = useState(student?.full_name || "");

  const [activeExam, setActiveExam] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [exitCount, setExitCount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusType, setStatusType] = useState("info");
  const [submitting, setSubmitting] = useState(false);
  const [finished, setFinished] = useState(false);

  const answersRef = useRef({});
  const exitCountRef = useRef(0);
  const submittedRef = useRef(false);
  const activeLockKeyRef = useRef("");

  const token =
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("inu_token") ||
    localStorage.getItem("token") ||
    "";

  const effectiveStudentId = String(
    student?.institution_student_id || studentIdInput || ""
  ).trim();

  useEffect(() => {
    setStudentIdInput(student?.institution_student_id || "");
    setFullNameInput(student?.full_name || "");
  }, [student]);

  const releaseExamLock = () => {
    if (activeLockKeyRef.current) {
      localStorage.removeItem(activeLockKeyRef.current);
      activeLockKeyRef.current = "";
    }
  };

  useEffect(() => {
    return () => {
      releaseExamLock();
    };
  }, []);

  const submitExamPayload = async (
    isAuto = false,
    latestExitCount = 0,
    reasonText = ""
  ) => {
    if (!activeExam || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      await fetch(`${API_BASE}/api/student/exams/${activeExam.exam_id}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          answers: answersRef.current,
          tab_exit_count: latestExitCount,
          auto_submitted: isAuto,
          hide_result: true,
        }),
      });
      releaseExamLock();
      setFinished(true);
      setActiveExam(null);
      setStatusType(isAuto ? "warning" : "success");
      setStatusMsg(
        reasonText ||
          (isAuto
            ? isAm
              ? "ፈተናው በራስ-ሰር ተልኳል። (ውጤት በዚህ ገጽ አይታይም)"
              : "Exam auto-submitted. (Results are not displayed on this page)"
            : isAm
            ? "ፈተናው ተጠናቆ ተልኳል። (ውጤት በዚህ ገጽ አይታይም)"
            : "Exam submitted successfully. (Results are not displayed on this page)")
      );
    } catch {
      releaseExamLock();
      setFinished(true);
      setActiveExam(null);
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "ፈተናውን በመላክ ላይ የኔትወርክ ስህተት ተከስቷል።"
          : "Network error while submitting exam."
      );
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!activeExam || finished) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExamPayload(
            true,
            exitCountRef.current,
            isAm
              ? "የፈተና ሰዓት ስለጨረሰ የሰሩት በራስ-ሰር ተልኳል። (ውጤት በዚህ ገጽ አይታይም)"
              : "Exam time expired; your answers have been auto-submitted."
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, finished, isAm]);

  useEffect(() => {
    if (!activeExam || finished) return;

    const handleLeaveExam = () => {
      if (submittedRef.current) return;
      const nextCount = exitCountRef.current + 1;
      exitCountRef.current = nextCount;
      setExitCount(nextCount);

      if (nextCount >= 3) {
        submitExamPayload(
          true,
          nextCount,
          isAm
            ? "ከመፈተኛው ገጽ 3 ጊዜ ስለወጡ ሲስተሙ በራስ-ሰር አስረክቧል። (ውጤት በዚህ ገጽ አይታይም)"
            : "You left the exam screen 3 times; the system has auto-submitted your exam."
        );
      } else {
        setStatusType("danger");
        setStatusMsg(
          isAm
            ? `ማስጠንቀቂያ (${nextCount}/3): ከመፈተኛው ገጽ ወጥተዋል! 3 ጊዜ ከወጡ ሲስተሙ በራስ-ሰር ያስረክባል።`
            : `Warning (${nextCount}/3): You left the exam screen! On the 3rd exit, the system auto-submits.`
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
    const courseCodeNorm = courseCodeInput.trim().toLowerCase();

    return exams.find((ex) => {
      const exVerCode = String(ex.verification_code || "").trim().toLowerCase();
      const linkedCourse = courses.find(
        (c) => Number(c.course_id) === Number(ex.course_id)
      );
      const exCourseCode = String(linkedCourse?.code || ex.course_code || "")
        .trim()
        .toLowerCase();
      const exCourseTitle = String(linkedCourse?.title || ex.course_title || "")
        .trim()
        .toLowerCase();

      const verMatches = codeNorm && exVerCode === codeNorm;
      const courseMatches =
        courseCodeNorm &&
        (exCourseCode === courseCodeNorm ||
          exCourseCode.includes(courseCodeNorm) ||
          exCourseTitle.includes(courseCodeNorm));

      return verMatches && courseMatches;
    });
  };

  const handleVerifyAndStart = async (e) => {
    e.preventDefault();
    setStatusMsg("");

    const cleanStudentId = studentIdInput.trim();
    if (!verificationCode.trim() || !courseCodeInput.trim() || !cleanStudentId) {
      setStatusType("warning");
      setStatusMsg(
        isAm
          ? "እባክዎ Student ID፣ Course Code እና Verification Code ያስገቡ።"
          : "Please enter Student ID, Course Code, and Verification Code."
      );
      return;
    }

    const matchedExam = findMatchingExam();
    if (!matchedExam) {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "Course Code ወይም Verification Code ትክክል አይደለም።"
          : "Invalid Course Code or Verification Code."
      );
      return;
    }

    if (!isExamScheduleReached(matchedExam)) {
      setStatusType("warning");
      setStatusMsg(
        isAm
          ? "የፈተና ሰዓት ገና አልደረሰም። ፈተናው የሚታየው የፈተና ሰዓት ሲደርስ ብቻ ነው።"
          : "Exam time has not arrived yet. Exams are shown only when the exam time starts."
      );
      return;
    }

    if (isVerificationExpired(matchedExam)) {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "Verification Code የ 5 ደቂቃ ጊዜው አልፎበታል (Expired)።"
          : "Verification Code has expired (5-minute limit exceeded)."
      );
      return;
    }

    const lockKey = `inu_exam_lock_${matchedExam.exam_id}_${cleanStudentId.toLowerCase()}`;
    const existingLockRaw = localStorage.getItem(lockKey);
    if (existingLockRaw) {
      try {
        const lockObj = JSON.parse(existingLockRaw);
        const ageMs = Date.now() - Number(lockObj?.startedAt || 0);
        const maxDurationMs =
          (Number(matchedExam.duration_minutes || 45) + 5) * 60 * 1000;
        if (ageMs < maxDurationMs) {
          setStatusType("danger");
          setStatusMsg(
            isAm
              ? "በዚህ Student ID በተመሳሳይ ሰዓት ሌላ ፈተና እየተሰራ ነው፤ 2 ሰው በአንድ ID መፈተን አይችልም።"
              : "This Student ID already has an active exam session."
          );
          return;
        }
      } catch {
        // Stale lock
      }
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
            course_code: courseCodeInput.trim(),
            institution_student_id: cleanStudentId,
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

      const examObj = data.exam || matchedExam;
      if (!isExamScheduleReached(examObj)) {
        setStatusType("warning");
        setStatusMsg(
          isAm
            ? "የፈተና ሰዓት ገና አልደረሰም።"
            : "Scheduled exam time has not arrived yet."
        );
        return;
      }

      if (isVerificationExpired(examObj)) {
        setStatusType("danger");
        setStatusMsg(
          isAm
            ? "Verification Code የ 5 ደቂቃ ጊዜው አልፎበታል (Expired)።"
            : "Verification Code has expired (5-minute limit)."
        );
        return;
      }

      localStorage.setItem(
        lockKey,
        JSON.stringify({ studentId: cleanStudentId, startedAt: Date.now() })
      );
      activeLockKeyRef.current = lockKey;

      const durationSec = Math.max(
        60,
        Number(examObj.duration_minutes || 45) * 60
      );

      submittedRef.current = false;
      exitCountRef.current = 0;
      answersRef.current = {};
      setAnswers({});
      setExitCount(0);
      setCurrentIdx(0);
      setFinished(false);
      setSecondsLeft(durationSec);
      setActiveExam({
        ...examObj,
        course_code: courseCodeInput.trim().toUpperCase(),
      });
    } catch {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "ፈተናውን በመጀመር ላይ የኔትወርክ ስህተት ተከስቷል።"
          : "Network error starting exam."
      );
    }
  };

  const handleSelectAnswer = (qIdx, val) => {
    const updated = { ...answers, [qIdx]: val };
    setAnswers(updated);
    answersRef.current = updated;
  };

  const totalQ = activeExam?.questions?.length || 0;
  const currentQ = activeExam?.questions?.[currentIdx] || null;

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
                  ? "ኦንላይን ፈተና (No Results Shown • 5-Min Code • 1 Question at a Time)"
                  : "ONLINE EXAM (No Results Shown • 5-Min Code • 1 Question at a Time)"}
              </span>
              <h5 className="fw-bold mb-0">
                {!activeExam
                  ? isAm
                    ? "ፈተና ለመጀመር Course Code እና Verification Code ያስገቡ"
                    : "Enter Course Code and Verification Code to Start Exam"
                  : `${activeExam.title} (${activeExam.course_code || ""})`}
              </h5>
            </div>

            {!activeExam && onExitExamMode && (
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                onClick={() => {
                  releaseExamLock();
                  onExitExamMode();
                }}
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
            <form onSubmit={handleVerifyAndStart} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small text-info fw-bold">
                  {isAm ? "Course Code *" : "Course Code *"}
                </label>
                <input
                  type="text"
                  className="form-control bg-dark text-white border-info"
                  placeholder="e.g. IT3024 or DS401"
                  value={courseCodeInput}
                  onChange={(e) => setCourseCodeInput(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small text-warning fw-bold">
                  {isAm
                    ? "Verification Code (5 min expiry) *"
                    : "Verification Code (5 min expiry) *"}
                </label>
                <input
                  type="text"
                  className="form-control bg-dark text-white border-warning"
                  placeholder="e.g. INU-5M-2026"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small text-light fw-semibold">
                  {isAm
                    ? "Student ID (Single Session Only) *"
                    : "Student ID (Single Session Only) *"}
                </label>
                <input
                  type="text"
                  className="form-control bg-dark text-white border-secondary"
                  value={studentIdInput || effectiveStudentId}
                  onChange={(e) => setStudentIdInput(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small text-light fw-semibold">
                  {isAm ? "Full Name *" : "Full Name *"}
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
                    ? "አረጋግጥ እና ፈተና ጀምር (Start Exam)"
                    : "Verify & Start Exam"}
                </button>
              </div>
            </form>
          ) : (
            <div>
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 small">
                <span className="badge bg-primary">
                  {isAm
                    ? `ጥያቄ ${currentIdx + 1} ከ ${totalQ}`
                    : `Question ${currentIdx + 1} of ${totalQ}`}
                </span>
                <span className="badge bg-warning text-dark fw-bold">
                  {isAm
                    ? `ቀሪ ሰዓት: ${formatSeconds(secondsLeft)}`
                    : `Time Left: ${formatSeconds(secondsLeft)}`}
                </span>
                <span className="badge bg-danger">
                  {isAm
                    ? `ከገጽ መውጫ: ${exitCount}/3`
                    : `Screen Exits: ${exitCount}/3`}
                </span>
              </div>

              {totalQ > 1 && (
                <div className="d-flex flex-wrap gap-1 mb-3">
                  {activeExam.questions.map((_, idx) => {
                    const answered = String(answers[idx] || "").trim() !== "";
                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`btn btn-sm ${
                          idx === currentIdx
                            ? "btn-info text-dark fw-bold"
                            : answered
                            ? "btn-success"
                            : "btn-outline-secondary text-white"
                        }`}
                        style={{ minWidth: 36 }}
                        onClick={() => setCurrentIdx(idx)}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ && (
                <div
                  className="p-3 rounded-3 mb-4"
                  style={{ backgroundColor: "#112f55" }}
                >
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
                        isAm ? "መልስዎን እዚህ ይጻፉ..." : "Type your answer..."
                      }
                      value={answers[currentIdx] || ""}
                      onChange={(e) => handleSelectAnswer(currentIdx, e.target.value)}
                    />
                  )}
                </div>
              )}

              <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                <button
                  type="button"
                  className="btn btn-outline-warning fw-bold"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                >
                  {isAm
                    ? "← የቀደመ ጥያቄ (Edit/Review)"
                    : "← Previous (Edit/Review)"}
                </button>

                <div className="d-flex gap-2">
                  {currentIdx < totalQ - 1 && (
                    <button
                      type="button"
                      className="btn btn-info fw-bold"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))
                      }
                    >
                      {isAm ? "ቀጣይ ጥያቄ →" : "Next Question →"}
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-success fw-bold"
                    disabled={submitting}
                    onClick={() => submitExamPayload(false, exitCount)}
                  >
                    {submitting
                      ? isAm
                        ? "በመላክ ላይ..."
                        : "Submitting..."
                      : isAm
                      ? "ፈተና አስረክብ (Submit)"
                      : "Submit Exam"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```[cite: 14]

---

### የተስተካከለው `StudentPasswordChangeCard.jsx`

```jsx
import { useState } from "react";

const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export default function StudentPasswordChangeCard({ student, isAm = false }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusType, setStatusType] = useState("info");

  const token =
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("inu_token") ||
    localStorage.getItem("token") ||
    "";

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("");

    if (newPassword.length < 4) {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "አዲሱ የይለፍ ቃል ቢያንስ 4 ፊደላት/ቁጥሮች መሆን አለበት።"
          : "New password must be at least 4 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "አዲሱ የይለፍ ቃል እና ማረጋገጫው አልተመሳሰሉም።"
          : "New password and confirmation do not match."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/student/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          current_password: currentPassword.trim() || undefined,
          new_password: newPassword.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusType("danger");
        setStatusMsg(data.error || "Failed to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatusType("success");
      setStatusMsg(
        data.message ||
          (isAm
            ? "የይለፍ ቃል በተሳካ ሁኔታ ተቀይሯል።"
            : "Password updated successfully!")
      );
    } catch {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "የኔትወርክ ስህተት ተከስቷል።"
          : "Network error while updating password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      <div className="mb-3">
        <span className="badge bg-dark text-info mb-1">STUDENT ACCOUNT</span>
        <h5 className="fw-bold mb-1">
          {isAm
            ? "የይለፍ ቃል ብቻ መቀየር (Change Password Only)"
            : "Change Password Only"}
        </h5>
        <small className="text-muted d-block">
          Default password for new/freshman accounts: <strong>stud123</strong>.
          Other student records are read-only and cannot be edited.
        </small>
      </div>

      <div className="row g-2 p-3 mb-3 bg-light rounded-3 small">
        <div className="col-md-4">
          <strong>ID:</strong> {student?.institution_student_id || "-"}
        </div>
        <div className="col-md-4">
          <strong>Name:</strong> {student?.full_name || "-"}
        </div>
        <div className="col-md-4">
          <strong>Department:</strong> {student?.department || "-"}
        </div>
      </div>

      {statusMsg && (
        <div className={`alert alert-${statusType} py-2 small`} role="alert">
          {statusMsg}
        </div>
      )}

      <form onSubmit={handlePasswordSubmit} className="row g-2 align-items-end">
        <div className="col-md-4">
          <label className="form-label small fw-semibold mb-1">
            {isAm
              ? "የአሁኑ የይለፍ ቃል (Default: stud123)"
              : "Current Password (Default: stud123)"}
          </label>
          <input
            type="password"
            className="form-control form-control-sm"
            placeholder="stud123"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <label className="form-label small fw-semibold mb-1">
            {isAm ? "አዲስ የይለፍ ቃል *" : "New Password *"}
          </label>
          <input
            type="password"
            className="form-control form-control-sm"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <div className="col-md-3">
          <label className="form-label small fw-semibold mb-1">
            {isAm ? "አዲሱን የይለፍ ቃል ያረጋግጡ *" : "Confirm New Password *"}
          </label>
          <input
            type="password"
            className="form-control form-control-sm"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        <div className="col-md-2">
          <button
            type="submit"
            className="btn btn-sm btn-primary fw-bold w-100"
            disabled={saving}
          >
            {saving ? "Saving..." : isAm ? "ቀይር" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
