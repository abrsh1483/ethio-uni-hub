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

// STUDENT_SAFE_RENDER_GUARD
import React, { useEffect, useRef, useState } from "react";
import { DISTRIBUTED_SYSTEMS_EXAM_BANK, gradeExamSubmission } from "./distributedSystemsExamBank";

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

const EXAMS_KEY = "ethio_uni_hub_published_exams_v1";
const AVAIL_EXAMS_KEY = "ethio_uni_hub_student_available_exams_v1";
const SUBS_KEY = "ethio_uni_hub_exam_submissions_v1";
const TEACHER_SCORES_KEY = "ethio_uni_hub_teacher_exam_scores_v1";

function hasSubmittedBefore(studentId, courseCode) {
  const sid = String(studentId || "").trim().toUpperCase();
  const cid = String(courseCode || "").trim().toUpperCase();
  if (!sid || !cid) return false;
  try {
    const list = JSON.parse(window.localStorage.getItem(SUBS_KEY) || "[]");
    return (Array.isArray(list) ? list : []).some(
      (item) =>
        String(item.studentId || item.student_id || "").trim().toUpperCase() === sid &&
        String(item.courseCode || item.course_code || "").trim().toUpperCase() === cid
    );
  } catch {
    return false;
  }
}

function isVerificationExpired(examObj) {
  if (!examObj) return false;
  const now = Date.now();
  if (examObj.expiresAt && now > Number(examObj.expiresAt)) return true;
  if (examObj.createdAt && examObj.durationMinutes) {
    const createdMs = Date.parse(examObj.createdAt);
    const durMs = Number(examObj.durationMinutes) * 60 * 1000;
    if (!Number.isNaN(createdMs) && durMs > 0 && now > createdMs + durMs) {
      return true;
    }
  }
  return false;
}

export default function StudentOnlineExamRunner({ student = null }) {
  const [courseCode, setCourseCode] = useState("ITEC3102");
  const [studentId, setStudentId] = useState((student && student.institution_student_id) || "");
  const [verificationCode, setVerificationCode] = useState("");

  const [exam, setExam] = useState(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [warnings, setWarnings] = useState(0);
  const [notice, setNotice] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const warnRef = useRef(0);
  const examRef = useRef(null);
  const ansRef = useRef({});
  const doneRef = useRef(false);
  examRef.current = exam;
  ansRef.current = answers;

  function finishExam(auto = false) {
    if (!examRef.current || doneRef.current) return;
    doneRef.current = true;
    const active = examRef.current;
    const g = gradeExamSubmission(active.questions || [], ansRef.current || {});
    const rec = {
      id: Date.now(),
      studentId: String(active.studentId || "").trim().toUpperCase(),
      studentName: (student && (student.full_name || student.name)) || active.studentName || "Student",
      courseCode: String(active.courseCode || "").trim().toUpperCase(),
      score: g.correctCount,
      total: g.totalQuestions,
      scoreText: g.correctCount + " / " + g.totalQuestions,
      autoSubmitted: auto,
      details: g.details,
      submittedAt: new Date().toISOString(),
    };
    try {
      const prev = JSON.parse(window.localStorage.getItem(SUBS_KEY) || "[]");
      window.localStorage.setItem(SUBS_KEY, JSON.stringify([rec, ...(Array.isArray(prev) ? prev : [])]));
      const prevTeacher = JSON.parse(window.localStorage.getItem(TEACHER_SCORES_KEY) || "[]");
      window.localStorage.setItem(TEACHER_SCORES_KEY, JSON.stringify([rec, ...(Array.isArray(prevTeacher) ? prevTeacher : [])]));
    } catch {}
    if (typeof fetch === "function") {
      fetch("/api/exams/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rec),
      }).catch(() => {});
    }
    setExam(null);
    setSubmitted(true);
    setNotice(
      auto
        ? "ከገጹ 3 ጊዜ ስለወጡ ፈተናው በራሱ Submit ተደርጓል፤ በዚህ ID እና Course Code ድጋሚ መፈተን አይቻልም።"
        : "ፈተናው በስኬት Submit ተደርጓል፤ በተመሳሳይ ID እና Course Code ድጋሚ መፈተን አይቻልም።"
    );
  }

  useEffect(() => {
    if (!exam) return;
    function onLeave() {
      if (doneRef.current || !examRef.current) return;
      warnRef.current += 1;
      setWarnings(warnRef.current);
      if (warnRef.current >= 3) {
        finishExam(true);
      } else {
        setNotice("ማስጠንቀቂያ " + warnRef.current + " ከ 3: ከገጽ መውጣት በ3ኛው ጊዜ ፈተናውን በራሱ Submit ያደርጋል።");
      }
    }
    function onVis() {
      if (document.hidden) onLeave();
    }
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onLeave);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onLeave);
    };
  }, [exam]);

  function startExam(e) {
    e.preventDefault();
    const cCode = String(courseCode || "ITEC3102").trim().toUpperCase();
    const sId = String(studentId || "").trim().toUpperCase();
    const vCode = String(verificationCode || "").trim();

    if (!cCode || !sId || !vCode) {
      setNotice("እባክዎ Course Code፣ Student ID እና የፈተና ኮድ (Verification Code) ያስገቡ።");
      return;
    }

    if (hasSubmittedBefore(sId, cCode)) {
      setNotice("በዚህ Student ID (" + sId + ") እና Course Code (" + cCode + ") ቀድሞ ፈተና ስለተሰጠ ድጋሚ መፈተን አይቻልም።");
      return;
    }

    let list = [];
    try {
      const pub = JSON.parse(window.localStorage.getItem(EXAMS_KEY) || "[]");
      const avail = JSON.parse(window.localStorage.getItem(AVAIL_EXAMS_KEY) || "[]");
      list = [...(Array.isArray(avail) ? avail : []), ...(Array.isArray(pub) ? pub : [])];
    } catch {}

    const matched = list.find(
      (x) =>
        String(x.verificationCode || "").trim().toLowerCase() === vCode.toLowerCase() &&
        String(x.courseCode || "ITEC3102").trim().toUpperCase() === cCode
    );

    if (matched && isVerificationExpired(matched)) {
      setNotice("የዚህ Verification Code ጊዜ አልፏል፤ መምህሩ ያስቀመጡት ጊዜ ተጠናቋል።");
      return;
    }

    const baseQuestions = DISTRIBUTED_SYSTEMS_EXAM_BANK && Array.isArray(DISTRIBUTED_SYSTEMS_EXAM_BANK.questions)
      ? DISTRIBUTED_SYSTEMS_EXAM_BANK.questions
      : [];

    const qs =
      matched && Array.isArray(matched.questions) && matched.questions.length > 0
        ? matched.questions
        : vCode.toUpperCase() === "DS2026" && cCode === "ITEC3102"
        ? baseQuestions
        : null;

    if (!qs) {
      setNotice("Verification Code ወይም Course Code ትክክል አይደለም ወይም ፈተና አልተዘጋጀም።");
      return;
    }

    doneRef.current = false;
    warnRef.current = 0;
    setWarnings(0);
    setSubmitted(false);
    setNotice("");
    setAnswers({});
    setIdx(0);
    setExam({ courseCode: cCode, studentId: sId, questions: qs });
  }

  const q = exam && exam.questions ? exam.questions[idx] : null;

  return (
    <div style={{ marginTop: "12px", padding: "14px", borderRadius: "10px", border: "1px solid #334155", background: "rgba(15,23,42,0.85)" }}>
      {notice && (
        <div style={{ marginBottom: "10px", padding: "10px", borderRadius: "8px", background: "rgba(234,179,8,0.18)", color: "#fef08a" }}>
          {notice}
        </div>
      )}

      {!exam ? (
        <form onSubmit={startExam} style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <input
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            placeholder="Course Code"
            style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
          />
          <input
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="Student ID"
            style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
          />
          <input
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            placeholder="የፈተና ኮድ ያስገቡ (Verification Code)"
            style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
          />
          <button
            type="submit"
            style={{ padding: "8px 14px", borderRadius: "6px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
          >
            ፈተና ጀምር
          </button>
        </form>
      ) : (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <span>
              <strong>{exam.courseCode}</strong> • ID: <strong>{exam.studentId}</strong> • ማስጠንቀቂያ: {warnings}/3
            </span>
            <span>
              ጥያቄ {idx + 1} / {exam.questions.length}
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "10px" }}>
            {(Array.isArray(exam.questions) ? exam.questions : []).map((item, i) => (
              <button
                key={item.id || i}
                type="button"
                onClick={() => setIdx(i)}
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "4px",
                  border: "none",
                  cursor: "pointer",
                  background: i === idx ? "#2563eb" : answers[item.id] ? "#16a34a" : "#334155",
                  color: "#fff",
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
          {q && (
            <div style={{ padding: "12px", borderRadius: "8px", background: "#1e293b" }}>
              <div style={{ fontWeight: "600", marginBottom: "8px" }}>{q.prompt}</div>
              {q.type === "T/F" &&
                ["True", "False"].map((opt) => (
                  <label key={opt} style={{ marginRight: "14px", cursor: "pointer" }}>
                    <input
                      type="radio"
                      name={"q-" + q.id}
                      checked={answers[q.id] === opt}
                      onChange={() => setAnswers((p) => ({ ...p, [q.id]: opt }))}
                    />
                    {opt}
                  </label>
                ))}
              {q.type === "Choice" &&
                (q.choices || []).map((c, ci) => {
                  const ltr = String(c).trim().slice(0, 1).toUpperCase();
                  return (
                    <div key={ci} style={{ marginBottom: "6px" }}>
                      <label style={{ cursor: "pointer" }}>
                        <input
                          type="radio"
                          name={"q-" + q.id}
                          checked={answers[q.id] === ltr}
                          onChange={() => setAnswers((p) => ({ ...p, [q.id]: ltr }))}
                        />
                        {c}
                      </label>
                    </div>
                  );
                })}
              {q.type === "Blankspace" && (
                <input
                  type="text"
                  value={answers[q.id] || ""}
                  onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                  placeholder="መልስ ያስገቡ..."
                  style={{ width: "100%", padding: "8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }}
                />
              )}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "12px" }}>
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              style={{ padding: "8px 14px", borderRadius: "6px", background: "#334155", color: "#fff", border: "none" }}
            >
              ← ቀዳሚ
            </button>
            <div style={{ display: "flex", gap: "8px" }}>
              {idx < exam.questions.length - 1 && (
                <button
                  type="button"
                  onClick={() => setIdx((i) => Math.min(exam.questions.length - 1, i + 1))}
                  style={{ padding: "8px 14px", borderRadius: "6px", background: "#2563eb", color: "#fff", border: "none", fontWeight: "700" }}
                >
                  ቀጣይ →
                </button>
              )}
              <button
                type="button"
                onClick={() => finishExam(false)}
                style={{ padding: "8px 14px", borderRadius: "6px", background: "#16a34a", color: "#fff", border: "none", fontWeight: "700" }}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
      {submitted && <div style={{ marginTop: "8px", color: "#86efac" }}>ውጤት ለመምህሩ ተመዝግቧል።</div>}
    </div>
  );
}
