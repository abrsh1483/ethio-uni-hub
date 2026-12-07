import React, { useEffect, useMemo, useRef, useState } from "react";
import { DISTRIBUTED_SYSTEMS_EXAM_BANK, gradeExamSubmission } from "./distributedSystemsExamBank";

function getAvailableExamsForStudent() {
  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem("ethio_uni_hub_published_exams_v1") || "[]");
  } catch {}
  const defaultExam = {
    id: "DS-3102-DEFAULT",
    courseCode: "ITEC3102",
    batchCode: "SEM2-BATCH-1",
    verificationCode: "DS2026",
    durationMinutes: 60,
    questions: DISTRIBUTED_SYSTEMS_EXAM_BANK.questions,
  };
  return Array.isArray(saved) && saved.length > 0 ? saved : [defaultExam];
}

const EXAMS_STORAGE_KEY = "ethio_uni_hub_published_exams_v1";
const SUBMISSIONS_STORAGE_KEY = "ethio_uni_hub_exam_submissions_v1";
const RELEASE_STORAGE_KEY = "ethio_uni_hub_answers_released_v1";

function loadPublishedExams() {
  try {
    const raw = localStorage.getItem(EXAMS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {}
  return [
    {
      id: "DS-3102-DEFAULT",
      courseCode: "ITEC3102",
      batchCode: "SEM2-BATCH-2",
      verificationCode: "DS2026",
      durationMinutes: 60,
      questions: DISTRIBUTED_SYSTEMS_EXAM_BANK.questions,
    },
  ];
}

export default function StudentOnlineExamRunner({ student = null, apiBase = "" }) {
  const defaultId = student?.institution_student_id || student?.student_id || "INU1600702";
  const defaultName = student?.full_name || "ABRHAM MINALE BELETE";

  const [courseCodeInput, setCourseCodeInput] = useState("ITEC3102");
  const [studentIdInput, setStudentIdInput] = useState(String(defaultId));
  const [verificationInput, setVerificationInput] = useState("DS2026");

  const [activeExam, setActiveExam] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState({});
  const [exitWarnings, setExitWarnings] = useState(0);
  const [warningBanner, setWarningBanner] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedSummary, setSubmittedSummary] = useState(null);

  // Student lookup for released answers/results using Student ID + Course Code
  const [lookupStudentId, setLookupStudentId] = useState(String(defaultId));
  const [lookupCourseCode, setLookupCourseCode] = useState("ITEC3102");
  const [lookupResult, setLookupResult] = useState(null);

  const exitWarningsRef = useRef(0);
  const activeExamRef = useRef(null);
  const answersMapRef = useRef({});
  const submittedRef = useRef(false);

  activeExamRef.current = activeExam;
  answersMapRef.current = answersMap;

  const baseUrl = useMemo(() => {
    if (apiBase) return String(apiBase).replace(/\/$/, "");
    if (typeof window !== "undefined" && window.location.hostname.includes("localhost")) {
      return "http://localhost:5000";
    }
    return "";
  }, [apiBase]);

  // Seed default exam in localStorage if empty so students can always find DS2026 / ITEC3102
  useEffect(() => {
    try {
      const existing = JSON.parse(localStorage.getItem(EXAMS_STORAGE_KEY) || "[]");
      if (!Array.isArray(existing) || existing.length === 0) {
        localStorage.setItem(EXAMS_STORAGE_KEY, JSON.stringify(loadPublishedExams()));
      }
    } catch {}
  }, []);

  const finalizeSubmission = async (isAutoSubmit = false, warningsUsed = 0) => {
    const exam = activeExamRef.current;
    if (!exam || submittedRef.current) return;
    submittedRef.current = true;

    const graded = gradeExamSubmission(exam.questions || [], answersMapRef.current || {});
    const submissionRecord = {
      id: Date.now(),
      examId: exam.id || null,
      studentId: String(studentIdInput || defaultId).trim().toUpperCase(),
      studentName: String(defaultName).trim(),
      courseCode: String(exam.courseCode || courseCodeInput || "ITEC3102").trim().toUpperCase(),
      batchCode: String(exam.batchCode || "SEM2-BATCH-2").trim(),
      scoreText: `${graded.correctCount} / ${graded.totalQuestions} (${graded.percentage}%)`,
      autoSubmitted: Boolean(isAutoSubmit),
      tabExitCount: warningsUsed,
      answersMap: { ...(answersMapRef.current || {}) },
      details: graded.details,
      submittedAt: new Date().toISOString(),
    };

    try {
      const prev = JSON.parse(localStorage.getItem(SUBMISSIONS_STORAGE_KEY) || "[]");
      const next = [submissionRecord, ...(Array.isArray(prev) ? prev : [])];
      localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {}

    fetch(`${baseUrl}/api/exams/submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submissionRecord),
    }).catch(() => {});

    setSubmittedSummary({
      studentId: submissionRecord.studentId,
      courseCode: submissionRecord.courseCode,
      autoSubmitted: submissionRecord.autoSubmitted,
      tabExitCount: submissionRecord.tabExitCount,
    });
    setActiveExam(null);
  };

  // Detect leaving page / switching tab: 3 warnings, then auto-submit
  useEffect(() => {
    if (!activeExam) return;

    const handleLeavePage = () => {
      if (submittedRef.current || !activeExamRef.current) return;
      const nextCount = exitWarningsRef.current + 1;
      exitWarningsRef.current = nextCount;
      setExitWarnings(nextCount);

      if (nextCount >= 3) {
        setWarningBanner("ከገጹ 3 ጊዜ ስለወጡ ፈተናው በራሱ Submit ተደርጓል፤ ውጤቱ ለመምህሩ ተልኳል።");
        finalizeSubmission(true, nextCount);
      } else {
        setWarningBanner(
          `ማስጠንቀቂያ ${nextCount} ከ 3: ከፈተና ገጽ መውጣት አይፈቀድም! በ3ኛው ጊዜ ፈተናው በራሱ Submit ይደረጋል።`
        );
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) handleLeavePage();
    };
    const onWindowBlur = () => {
      handleLeavePage();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [activeExam]);

  const handleStartExam = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmittedSummary(null);
    setWarningBanner("");
    submittedRef.current = false;
    exitWarningsRef.current = 0;
    setExitWarnings(0);

    const cCode = String(courseCodeInput || "").trim().toUpperCase();
    const sId = String(studentIdInput || "").trim().toUpperCase();
    const vCode = String(verificationInput || "").trim();

    if (!cCode || !sId || !vCode) {
      setErrorMsg("እባክዎ Course Code፣ Student ID እና Verification Code በትክክል ያስገቡ።");
      return;
    }

    let poolExams = loadPublishedExams();
    try {
      const res = await fetch(`${baseUrl}/api/exams`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.exams) && data.exams.length > 0) {
          poolExams = [...data.exams, ...poolExams];
        }
      }
    } catch {}

    const matched =
      poolExams.find(
        (ex) =>
          String(ex.verificationCode || ex.verification_code || "").trim().toLowerCase() === vCode.toLowerCase() &&
          (!cCode || String(ex.courseCode || ex.course_code || "ITEC3102").trim().toUpperCase() === cCode)
      ) ||
      poolExams.find(
        (ex) => String(ex.verificationCode || ex.verification_code || "").trim().toLowerCase() === vCode.toLowerCase()
      );

    if (!matched || !Array.isArray(matched.questions) || matched.questions.length === 0) {
      setErrorMsg("የገባው Verification Code ወይም Course Code ትክክል አይደለም ወይም ፈተና አልተዘጋጀም።");
      return;
    }

    setAnswersMap({});
    answersMapRef.current = {};
    setCurrentIndex(0);
    setActiveExam({
      ...matched,
      courseCode: cCode,
      studentId: sId,
      questions: matched.questions,
    });
  };

  const handleCheckReleasedAnswers = async (e) => {
    e.preventDefault();
    const targetId = String(lookupStudentId || "").trim().toUpperCase();
    const targetCourse = String(lookupCourseCode || "").trim().toUpperCase();

    let isReleased = false;
    try {
      isReleased = JSON.parse(localStorage.getItem(RELEASE_STORAGE_KEY) || "false") === true;
    } catch {}

    try {
      const res = await fetch(`${baseUrl}/api/exams`);
      if (res.ok) {
        const data = await res.json();
        const foundExam = (data?.exams || []).find(
          (ex) => String(ex.course_code || ex.courseCode || "").toUpperCase() === targetCourse
        );
        if (foundExam && foundExam.answers_released) {
          isReleased = true;
        }
      }
    } catch {}

    if (!isReleased) {
      setLookupResult({
        allowed: false,
        message: "መምህሩ እስካሁን መልሱን እና ውጤቱን አልለቀቁም። መምህሩ ሲለቅ ብቻ በ Student ID እና Course Code ማየት ይችላሉ።",
      });
      return;
    }

    let subs = [];
    try {
      subs = JSON.parse(localStorage.getItem(SUBMISSIONS_STORAGE_KEY) || "[]");
    } catch {}

    const matchSub = (Array.isArray(subs) ? subs : []).find(
      (s) =>
        String(s.studentId || s.student_id || "").trim().toUpperCase() === targetId &&
        String(s.courseCode || s.course_code || "").trim().toUpperCase() === targetCourse
    );

    if (!matchSub) {
      setLookupResult({
        allowed: false,
        message: `ለ ${targetId} (${targetCourse}) የተመዘገበ የፈተና መዝገብ አልተገኘም።`,
      });
      return;
    }

    setLookupResult({
      allowed: true,
      submission: matchSub,
    });
  };

  const currentQuestion = activeExam?.questions?.[currentIndex] || null;
  const totalQuestions = activeExam?.questions?.length || 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "12px" }}>
      {warningBanner && (
        <div style={{ padding: "12px", borderRadius: "8px", background: "rgba(220,38,38,0.22)", border: "1px solid #ef4444", color: "#fecaca", fontWeight: "600" }}>
          {warningBanner}
        </div>
      )}

      {!activeExam ? (
        <div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(15,23,42,0.85)" }}>
          <h3 style={{ marginTop: 0 }}>ኦንላይን ፈተና መግቢያ (Course Code + Student ID + Verification Code)</h3>
          <form onSubmit={handleStartExam} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
            <input
              type="text"
              placeholder="Course Code (e.g. ITEC3102)"
              value={courseCodeInput}
              onChange={(e) => setCourseCodeInput(e.target.value)}
              style={{ padding: "10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <input
              type="text"
              placeholder="Student ID (e.g. INU1600702)"
              value={studentIdInput}
              onChange={(e) => setStudentIdInput(e.target.value)}
              style={{ padding: "10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <input
              type="text"
              placeholder="Verification Code (e.g. DS2026)"
              value={verificationInput}
              onChange={(e) => setVerificationInput(e.target.value)}
              style={{ padding: "10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <button
              type="submit"
              style={{ padding: "10px 16px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
            >
              ፈተና ጀምር
            </button>
          </form>

          {errorMsg && (
            <div style={{ marginTop: "10px", color: "#fca5a5", fontWeight: "600" }}>{errorMsg}</div>
          )}

          {submittedSummary && (
            <div style={{ marginTop: "14px", padding: "12px", borderRadius: "8px", background: "rgba(22,163,74,0.2)", border: "1px solid #22c55e", color: "#dcfce7" }}>
              <div>
                <strong>ፈተናው ተጠናቆ ለመምህሩ ተልኳል!</strong> ({submittedSummary.studentId} — {submittedSummary.courseCode})
              </div>
              <div style={{ fontSize: "0.9rem", marginTop: "4px" }}>
                ውጤት እና መልስ በተማሪ ገጽ ላይ አይታዩም፤ መምህሩ ሲለቅ ብቻ ከታች ባለው ሳጥን በ Student ID እና Course Code ማየት ይችላሉ።
              </div>
            </div>
          )}

          {/* Student Answer & Score Lookup (only visible after teacher releases) */}
          <div style={{ marginTop: "20px", paddingTop: "14px", borderTop: "1px solid #334155" }}>
            <h4 style={{ margin: "0 0 8px 0" }}>የተለቀቀ ውጤት እና መልስ ማየት (መምህሩ ሲለቅ ብቻ — በ Student ID & Course Code)</h4>
            <form onSubmit={handleCheckReleasedAnswers} style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              <input
                type="text"
                placeholder="Student ID"
                value={lookupStudentId}
                onChange={(e) => setLookupStudentId(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              />
              <input
                type="text"
                placeholder="Course Code"
                value={lookupCourseCode}
                onChange={(e) => setLookupCourseCode(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              />
              <button
                type="submit"
                style={{ padding: "8px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}
              >
                ውጤት እና መልስ አሳይ
              </button>
            </form>

            {lookupResult && !lookupResult.allowed && (
              <div style={{ marginTop: "10px", color: "#fde047" }}>{lookupResult.message}</div>
            )}

            {lookupResult && lookupResult.allowed && lookupResult.submission && (
              <div style={{ marginTop: "12px", padding: "12px", borderRadius: "8px", background: "rgba(30,41,59,0.85)", border: "1px solid #475569" }}>
                <div>
                  <strong>Student ID:</strong> {lookupResult.submission.studentId} | <strong>Course Code:</strong> {lookupResult.submission.courseCode} | <strong>ውጤት:</strong> {lookupResult.submission.scoreText}
                </div>
                <ol style={{ marginTop: "8px", paddingLeft: "20px" }}>
                  {(lookupResult.submission.details || []).map((d, idx) => (
                    <li key={idx} style={{ marginBottom: "6px" }}>
                      <div>{d.prompt}</div>
                      <div>
                        የተመለሰ: <strong>{d.studentAnswer}</strong> | ትክክለኛ መልስ: <strong>{d.correctAnswer}</strong> ({d.isCorrect ? "ትክክል" : "ስህተት"})
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ padding: "16px", borderRadius: "10px", border: "1px solid #3b82f6", background: "rgba(15,23,42,0.92)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "10px", marginBottom: "12px" }}>
            <div>
              <strong>{activeExam.courseCode}</strong> • Student ID: <strong>{activeExam.studentId}</strong> • ቆይታ: {activeExam.durationMinutes || 60} ደቂቃ
            </div>
            <div style={{ color: exitWarnings > 0 ? "#fca5a5" : "#93c5fd", fontWeight: "600" }}>
              ማስጠንቀቂያ: {exitWarnings} / 3 • ጥያቄ {currentIndex + 1} ከ {totalQuestions}
            </div>
          </div>

          {/* Direct Question Number Selector (1..30) - shows ONLY ONE question at a time */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "14px" }}>
            {activeExam.questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = Boolean(String(answersMap[q.id] ?? "").trim());
              return (
                <button
                  key={q.id || idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontWeight: isCurrent ? "700" : "500",
                    background: isCurrent ? "#2563eb" : isAnswered ? "#15803d" : "#1e293b",
                    color: "#fff",
                    border: isCurrent ? "2px solid #93c5fd" : "1px solid #475569",
                  }}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Single Question Card (Answer key is NEVER shown here) */}
          {currentQuestion && (
            <div style={{ padding: "14px", borderRadius: "8px", background: "#1e293b", border: "1px solid #334155" }}>
              <div style={{ fontSize: "0.85rem", opacity: 0.85, marginBottom: "6px" }}>
                ጥያቄ #{currentIndex + 1} ({currentQuestion.type})
              </div>
              <div style={{ fontSize: "1.05rem", fontWeight: "600", marginBottom: "12px" }}>
                {currentQuestion.prompt}
              </div>

              {currentQuestion.type === "T/F" && (
                <div style={{ display: "flex", gap: "12px" }}>
                  {["True", "False"].map((opt) => (
                    <label key={opt} style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                      <input
                        type="radio"
                        name={`q-${currentQuestion.id}`}
                        checked={answersMap[currentQuestion.id] === opt}
                        onChange={() => setAnswersMap((prev) => ({ ...prev, [currentQuestion.id]: opt }))}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              )}

              {currentQuestion.type === "Choice" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {(currentQuestion.choices || []).map((ch, cIdx) => {
                    const letter = String(ch).trim().slice(0, 1).toUpperCase();
                    return (
                      <label key={cIdx} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                        <input
                          type="radio"
                          name={`q-${currentQuestion.id}`}
                          checked={answersMap[currentQuestion.id] === letter}
                          onChange={() => setAnswersMap((prev) => ({ ...prev, [currentQuestion.id]: letter }))}
                        />
                        {ch}
                      </label>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === "Blankspace" && (
                <input
                  type="text"
                  placeholder="መልስዎን እዚህ ያስገቡ..."
                  value={answersMap[currentQuestion.id] || ""}
                  onChange={(e) => setAnswersMap((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }}
                />
              )}
            </div>
          )}

          {/* Previous / Next / Submit Controls */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              style={{ padding: "9px 16px", borderRadius: "8px", background: "#334155", color: "#fff", border: "none", cursor: currentIndex === 0 ? "not-allowed" : "pointer" }}
            >
              ← ቀዳሚ
            </button>

            <div style={{ display: "flex", gap: "10px" }}>
              {currentIndex < totalQuestions - 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                  style={{ padding: "9px 18px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
                >
                  ቀጣይ →
                </button>
              )}
              <button
                type="button"
                onClick={() => finalizeSubmission(false, exitWarningsRef.current)}
                style={{ padding: "9px 18px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
              >
                ፈተና አስረክብ (Submit)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
