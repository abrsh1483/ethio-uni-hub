import React, { useEffect, useRef, useState } from "react";
import { DISTRIBUTED_SYSTEMS_EXAM_BANK, gradeExamSubmission } from "./distributedSystemsExamBank";

export default function StudentOnlineExamRunner({ student = null }) {
  const [courseCode, setCourseCode] = useState("ITEC3102");
  const [studentId, setStudentId] = useState(student?.institution_student_id || "INU1600702");
  const [verificationCode, setVerificationCode] = useState("DS2026");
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

  const finishExam = (auto = false) => {
    if (!examRef.current || doneRef.current) return;
    doneRef.current = true;
    const g = gradeExamSubmission(examRef.current.questions || [], ansRef.current || {});
    const rec = {
      id: Date.now(),
      studentId: String(studentId || "INU1600702").toUpperCase(),
      studentName: student?.full_name || "ABRHAM MINALE BELETE",
      courseCode: String(courseCode || "ITEC3102").toUpperCase(),
      scoreText: g.correctCount + " / " + g.totalQuestions,
      autoSubmitted: auto,
      details: g.details,
    };
    try {
      const prev = JSON.parse(localStorage.getItem("ethio_uni_hub_exam_submissions_v1") || "[]");
      localStorage.setItem("ethio_uni_hub_exam_submissions_v1", JSON.stringify([rec, ...prev]));
    } catch {}
    setExam(null);
    setSubmitted(true);
    setNotice(auto ? "ከገጹ 3 ጊዜ ስለወጡ ፈተናው በራሱ Submit ተደርጓል፤ ውጤቱ ለመምህሩ ተልኳል።" : "ፈተናው ተጠናቆ ውጤቱ ለመምህሩ ተልኳል።");
  };

  useEffect(() => {
    if (!exam) return;
    const onLeave = () => {
      if (doneRef.current || !examRef.current) return;
      warnRef.current += 1;
      setWarnings(warnRef.current);
      if (warnRef.current >= 3) {
        finishExam(true);
      } else {
        setNotice("ማስጠንቀቂያ " + warnRef.current + " ከ 3: ከገጽ መውጣት በ3ኛው ጊዜ ፈተናውን በራሱ Submit ያደርጋል።");
      }
    };
    const onVis = () => { if (document.hidden) onLeave(); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onLeave);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onLeave);
    };
  }, [exam]);

  const startExam = (e) => {
    e.preventDefault();
    if (!courseCode.trim() || !studentId.trim() || !verificationCode.trim()) {
      setNotice("እባክዎ Course Code፣ Student ID እና Verification Code ያስገቡ።");
      return;
    }
    let list = [];
    try { list = JSON.parse(localStorage.getItem("ethio_uni_hub_published_exams_v1") || "[]"); } catch {}
    const found = (list || []).find((x) => String(x.verificationCode || "").toLowerCase() === verificationCode.trim().toLowerCase());
    const qs = (found && Array.isArray(found.questions) && found.questions.length > 0)
      ? found.questions
      : DISTRIBUTED_SYSTEMS_EXAM_BANK.questions;
    doneRef.current = false;
    warnRef.current = 0;
    setWarnings(0);
    setSubmitted(false);
    setNotice("");
    setAnswers({});
    setIdx(0);
    setExam({ courseCode: courseCode.trim().toUpperCase(), studentId: studentId.trim().toUpperCase(), questions: qs });
  };

  const q = exam?.questions?.[idx];

  return (
    <div style={{ marginTop: "12px", padding: "14px", borderRadius: "10px", border: "1px solid #334155", background: "rgba(15,23,42,0.85)" }}>
      {notice && <div style={{ marginBottom: "10px", padding: "10px", borderRadius: "8px", background: "rgba(234,179,8,0.18)", color: "#fef08a" }}>{notice}</div>}
      {!exam ? (
        <form onSubmit={startExam} style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          <input value={courseCode} onChange={(e) => setCourseCode(e.target.value)} placeholder="Course Code" style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
          <input value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="Student ID" style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
          <input value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} placeholder="Verification Code" style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
          <button type="submit" style={{ padding: "8px 14px", borderRadius: "6px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>ፈተና ጀምር</button>
        </form>
      ) : (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <span><strong>{exam.courseCode}</strong> • ID: <strong>{exam.studentId}</strong> • ማስጠንቀቂያ: {warnings}/3</span>
            <span>ጥያቄ {idx + 1} / {exam.questions.length}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", marginBottom: "10px" }}>
            {exam.questions.map((item, i) => (
              <button key={item.id || i} type="button" onClick={() => setIdx(i)} style={{ width: "30px", height: "30px", borderRadius: "4px", border: "none", cursor: "pointer", background: i === idx ? "#2563eb" : answers[item.id] ? "#16a34a" : "#334155", color: "#fff" }}>{i + 1}</button>
            ))}
          </div>
          {q && (
            <div style={{ padding: "12px", borderRadius: "8px", background: "#1e293b" }}>
              <div style={{ fontWeight: "600", marginBottom: "8px" }}>{q.prompt}</div>
              {q.type === "T/F" && ["True", "False"].map((opt) => (
                <label key={opt} style={{ marginRight: "14px", cursor: "pointer" }}>
                  <input type="radio" name={"q-" + q.id} checked={answers[q.id] === opt} onChange={() => setAnswers((p) => ({ ...p, [q.id]: opt }))} /> {opt}
                </label>
              ))}
              {q.type === "Choice" && (q.choices || []).map((c, ci) => {
                const ltr = String(c).trim().slice(0, 1).toUpperCase();
                return (
                  <div key={ci} style={{ marginBottom: "6px" }}>
                    <label style={{ cursor: "pointer" }}>
                      <input type="radio" name={"q-" + q.id} checked={answers[q.id] === ltr} onChange={() => setAnswers((p) => ({ ...p, [q.id]: ltr }))} /> {c}
                    </label>
                  </div>
                );
              })}
              {q.type === "Blankspace" && (
                <input type="text" value={answers[q.id] || ""} onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))} placeholder="መልስ ያስገቡ..." style={{ width: "100%", padding: "8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              )}
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "12px" }}>
            <button type="button" disabled={idx === 0} onClick={() => setIdx((i) => Math.max(0, i - 1))} style={{ padding: "8px 14px", borderRadius: "6px", background: "#334155", color: "#fff", border: "none" }}>← ቀዳሚ</button>
            <div style={{ display: "flex", gap: "8px" }}>
              {idx < exam.questions.length - 1 && (
                <button type="button" onClick={() => setIdx((i) => Math.min(exam.questions.length - 1, i + 1))} style={{ padding: "8px 14px", borderRadius: "6px", background: "#2563eb", color: "#fff", border: "none", fontWeight: "700" }}>ቀጣይ →</button>
              )}
              <button type="button" onClick={() => finishExam(false)} style={{ padding: "8px 14px", borderRadius: "6px", background: "#16a34a", color: "#fff", border: "none", fontWeight: "700" }}>Submit</button>
            </div>
          </div>
        </div>
      )}
      {submitted && <div style={{ marginTop: "8px", color: "#86efac" }}>ውጤት ለመምህሩ ተመዝግቧል።</div>}
    </div>
  );
}
