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

import { useEffect, useRef, useState } from "react";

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

const FIVE_MINUTES_MS = 5 * 60 * 1000;

function getStoredToken() {
  const isAm = true;

  return (
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("inu_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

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

  const token = getStoredToken();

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
      await fetch(`${API_BASE}/student/exams/${activeExam.exam_id}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
    const safeExams = Array.isArray(exams) ? exams : [];
    const safeCourses = Array.isArray(courses) ? courses : [];

    return safeExams.find((ex) => {
      const exVerCode = String(ex.verification_code || "").trim().toLowerCase();
      const linkedCourse = safeCourses.find(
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
        `${API_BASE}/student/exams/${matchedExam.exam_id}/start`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            verification_code: verificationCode.trim(),
            course_code: courseCodeInput.trim(),
            institution_student_id: cleanStudentId,
            full_name: fullNameInput.trim(),
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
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
    <div style={portalBackdropStyle}>
      <div style={{ width: "100%", maxWidth: 780 }}>
        <div style={portalCardStyle}>
          <div style={portalHeaderStyle}>
            <div>
              <span style={roleBadgeStyle}>
                {isAm
                  ? "ሚና፦ ተማሪ (STUDENT) — ኦንላይን ፈተና"
                  : "ROLE: STUDENT — ONLINE EXAM (5-Min Code • 1 Question at a Time)"}
              </span>
              <h5 style={portalTitleStyle}>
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
                onClick={() => {
                  releaseExamLock();
                  onExitExamMode();
                }}
                style={secondaryBtn}
              >
                {isAm ? "← ወደ ዳሽቦርድ ተመለስ" : "← Back to Portal"}
              </button>
            )}
          </div>

          {statusMsg && (
            <div style={bannerStyle(statusType)} role="alert">
              {statusMsg}
            </div>
          )}

          {!activeExam ? (
            <form onSubmit={handleVerifyAndStart} style={{ display: "grid", gap: 14, marginTop: 14 }}>
              <div style={grid2}>
                <div>
                  <label style={labelStyle("#38bdf8")}>
                    {isAm ? "Course Code *" : "Course Code *"}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. IT3024 or DS401"
                    value={courseCodeInput}
                    onChange={(e) => setCourseCodeInput(e.target.value)}
                    style={inputStyle("#38bdf8")}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle("#facc15")}>
                    {isAm
                      ? "Verification Code (5 min expiry) *"
                      : "Verification Code (5 min expiry) *"}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. INU-5M-2026"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    style={inputStyle("#facc15")}
                    required
                  />
                </div>
              </div>

              <div style={grid2}>
                <div>
                  <label style={labelStyle("#e2e8f0")}>
                    {isAm
                      ? "Student ID (Single Session Only) *"
                      : "Student ID (Single Session Only) *"}
                  </label>
                  <input
                    type="text"
                    value={studentIdInput || effectiveStudentId}
                    onChange={(e) => setStudentIdInput(e.target.value)}
                    style={inputStyle("#1e3a5f")}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle("#e2e8f0")}>
                    {isAm ? "Full Name *" : "Full Name *"}
                  </label>
                  <input
                    type="text"
                    value={fullNameInput}
                    onChange={(e) => setFullNameInput(e.target.value)}
                    style={inputStyle("#1e3a5f")}
                    required
                  />
                </div>
              </div>

              <button type="submit" style={primaryBtn}>
                {isAm
                  ? "አረጋግጥ እና ፈተና ጀምር (Start Exam)"
                  : "Verify & Start Exam"}
              </button>
            </form>
          ) : (
            <div style={{ marginTop: 14 }}>
              <div style={metaRowStyle}>
                <span style={pillStyle("#0284c7", "#fff")}>
                  {isAm
                    ? `ጥያቄ ${currentIdx + 1} ከ ${totalQ}`
                    : `Question ${currentIdx + 1} of ${totalQ}`}
                </span>
                <span style={pillStyle("#eab308", "#051324")}>
                  {isAm
                    ? `ቀሪ ሰዓት: ${formatSeconds(secondsLeft)}`
                    : `Time Left: ${formatSeconds(secondsLeft)}`}
                </span>
                <span style={pillStyle("#dc2626", "#fff")}>
                  {isAm
                    ? `ከገጽ መውጫ: ${exitCount}/3`
                    : `Screen Exits: ${exitCount}/3`}
                </span>
              </div>

              {totalQ > 1 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                  {activeExam.questions.map((_, idx) => {
                    const answered = String(answers[idx] || "").trim() !== "";
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        style={qNavBtn(idx === currentIdx, answered)}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ && (
                <div style={questionBoxStyle}>
                  <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 12, color: "#fff" }}>
                    {currentIdx + 1}. {currentQ.prompt}
                  </p>

                  {currentQ.type === "tf" && (
                    <div style={{ display: "grid", gap: 8 }}>
                      {[
                        { key: "A", label: currentQ.option_a || "True" },
                        { key: "B", label: currentQ.option_b || "False" },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleSelectAnswer(currentIdx, opt.key)}
                          style={optionBtn(answers[currentIdx] === opt.key)}
                        >
                          {opt.key}. {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {currentQ.type === "choice" && (
                    <div style={{ display: "grid", gap: 8 }}>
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
                            onClick={() => handleSelectAnswer(currentIdx, opt.key)}
                            style={optionBtn(answers[currentIdx] === opt.key)}
                          >
                            {opt.key}. {opt.label}
                          </button>
                        ))}
                    </div>
                  )}

                  {currentQ.type === "blank" && (
                    <input
                      type="text"
                      placeholder={
                        isAm ? "መልስዎን እዚህ ይጻፉ..." : "Type your answer..."
                      }
                      value={answers[currentIdx] || ""}
                      onChange={(e) => handleSelectAnswer(currentIdx, e.target.value)}
                      style={inputStyle("#38bdf8")}
                    />
                  )}
                </div>
              )}

              <div style={footerNavStyle}>
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  style={secondaryBtn}
                >
                  {isAm
                    ? "← የቀደመ ጥያቄ (Edit/Review)"
                    : "← Previous (Edit/Review)"}
                </button>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {currentIdx < totalQ - 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))
                      }
                      style={primaryBtn}
                    >
                      {isAm ? "ቀጣይ ጥያቄ →" : "Next Question →"}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => submitExamPayload(false, exitCount)}
                    style={greenBtn}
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

const portalBackdropStyle = {
  position: "fixed",
  inset: 0,
  overflowY: "auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
  backgroundColor: "#051324",
  color: "#f8fafc",
  zIndex: 2000,
};

const portalCardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 22,
  color: "#f8fafc",
  boxShadow: "0 20px 50px rgba(0, 0, 0, 0.65)",
};

const portalHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  flexWrap: "wrap",
  gap: 12,
  paddingBottom: 14,
  borderBottom: "1px solid #17355c",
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

const portalTitleStyle = {
  margin: "8px 0 0",
  fontSize: 18,
  fontWeight: 800,
  color: "#fff",
};

const grid2 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 12,
};

function labelStyle(color) {
  return {
    display: "block",
    fontSize: 12,
    fontWeight: 700,
    color,
    marginBottom: 6,
  };
}

function inputStyle(borderColor) {
  return {
    width: "100%",
    padding: "9px 12px",
    borderRadius: 10,
    border: `1px solid ${borderColor}`,
    background: "#061529",
    color: "#f8fafc",
    fontSize: 13,
    boxSizing: "border-box",
  };
}

const metaRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 8,
  marginBottom: 12,
};

function pillStyle(bg, color) {
  return {
    background: bg,
    color,
    padding: "4px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 800,
  };
}

function qNavBtn(isCurrent, answered) {
  return {
    minWidth: 36,
    padding: "6px 8px",
    borderRadius: 8,
    border: isCurrent ? "1px solid #38bdf8" : "1px solid #1e3a5f",
    background: isCurrent ? "#0284c7" : answered ? "#16a34a" : "#061529",
    color: "#fff",
    fontWeight: 700,
    fontSize: 12,
    cursor: "pointer",
  };
}

const questionBoxStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 12,
  padding: 16,
  marginBottom: 16,
};

function optionBtn(selected) {
  return {
    textAlign: "left",
    padding: "10px 12px",
    borderRadius: 9,
    border: selected ? "1px solid #38bdf8" : "1px solid #1e3a5f",
    background: selected ? "#0284c7" : "#0b1f3a",
    color: "#f8fafc",
    fontWeight: selected ? 700 : 500,
    fontSize: 13,
    cursor: "pointer",
  };
}

const footerNavStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 10,
};

function bannerStyle(type) {
  const map = {
    success: { bg: "#065f46", color: "#ecfdf5" },
    warning: { bg: "#78350f", color: "#fef3c7" },
    danger: { bg: "#991b1b", color: "#fef2f2" },
    info: { bg: "#0c2544", color: "#e0f2fe" },
  };
  const chosen = map[type] || map.info;
  return {
    background: chosen.bg,
    color: chosen.color,
    padding: "10px 14px",
    borderRadius: 10,
    marginTop: 12,
    fontSize: 13,
    fontWeight: 600,
  };
}

const primaryBtn = {
  background: "#0284c7",
  color: "#fff",
  border: "none",
  borderRadius: 10,
  padding: "9px 14px",
  fontWeight: 800,
  fontSize: 13,
  cursor: "pointer",
};

const greenBtn = {
  background: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: 10,
  padding: "9px 14px",
  fontWeight: 800,
  fontSize: 13,
  cursor: "pointer",
};

const secondaryBtn = {
  background: "#061529",
  color: "#f8fafc",
  border: "1px solid #2b4c7e",
  borderRadius: 10,
  padding: "8px 12px",
  fontWeight: 700,
  fontSize: 12,
  cursor: "pointer",
};
