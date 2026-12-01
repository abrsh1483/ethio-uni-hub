import React, { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../api";

function countFGrades(results = []) {
  if (!Array.isArray(results)) return 0;
  return results.filter((r) => {
    const gr = String(r?.grade || r?.letter_grade || "").trim().toUpperCase();
    const numScore = Number(r?.score);
    return gr === "F" || (!Number.isNaN(numScore) && numScore > 0 && numScore < 40 && !gr);
  }).length;
}

export default function StudentDashboard({ user, onLogout }) {
  const [tab, setTab] = useState("courses");
  const [courses, setCourses] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [resultsData, setResultsData] = useState({ released: false, results: [], message: "" });
  const [exams, setExams] = useState([]);
  const [activeExam, setActiveExam] = useState(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [answers, setAnswers] = useState({});
  const [tabExits, setTabExits] = useState(0);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [passwords, setPasswords] = useState({ current_password: "", new_password: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const loadAll = useCallback(async () => {
    setErr("");
    try {
      const [cData, rData, eData] = await Promise.all([
        apiFetch("/api/courses"),
        apiFetch("/api/results").catch(() => ({ released: false, results: [], message: "" })),
        apiFetch("/api/exams").catch(() => []),
      ]);
      setCourses(cData?.courses || []);
      setRegistrations(cData?.registrations || []);
      setResultsData(rData || { released: false, results: [], message: "" });
      setExams(Array.isArray(eData) ? eData : []);
    } catch (e) {
      setErr(e.message);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const submitExam = useCallback(
    async (auto = false, exits = tabExits) => {
      if (!activeExam) return;
      try {
        const res = await apiFetch(`/api/student/exams/${activeExam.exam_id}/submit`, {
          method: "POST",
          body: JSON.stringify({
            answers,
            tab_exit_count: exits,
            auto_submitted: auto,
          }),
        });
        setMsg(`${res.message} Score: ${res.score}/${res.total_questions}`);
        setActiveExam(null);
        setAnswers({});
        setTabExits(0);
      } catch (e) {
        setErr(e.message);
        setActiveExam(null);
      }
    },
    [activeExam, answers, tabExits]
  );

  useEffect(() => {
    if (!activeExam) return;
    const handleVisibility = () => {
      if (document.hidden) {
        setTabExits((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            submitExam(true, next);
          }
          return next;
        });
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [activeExam, submitExam]);

  const isYear1Sem1 =
    Number(user?.year_of_study) === 1 && Number(user?.semester) === 1;
  const fCount = countFGrades(resultsData?.results || []);
  const hasThreeOrMoreF = fCount >= 3;

  async function registerCourse(courseId) {
    setMsg("");
    setErr("");
    if (isYear1Sem1) {
      setErr("የ1ኛ ዓመት 1ኛ ሴሚስተር ተማሪዎች በዚህ ቅጽ መመዝገብ አይችሉም።");
      return;
    }
    if (hasThreeOrMoreF) {
      setErr(`3 ወይም ከዚያ በላይ 'F' ውጤት (${fCount} 'F') ስላለዎት መመዝገብ አይችሉም።`);
      return;
    }
    try {
      const res = await apiFetch("/api/courses/register", {
        method: "POST",
        body: JSON.stringify({ course_id: courseId }),
      });
      setMsg(res.message || "ምዝገባ ተሳክቷል።");
      await loadAll();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function startExam(examId) {
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch(`/api/student/exams/${examId}/start`, {
        method: "POST",
        body: JSON.stringify({ verification_code: verifyCode }),
      });
      setActiveExam(res.exam);
      setAnswers({});
      setTabExits(0);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function askAi(e) {
    e.preventDefault();
    setErr("");
    if (!aiPrompt.trim()) return;
    try {
      const res = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: aiPrompt }),
      });
      setAiReply(res.reply || res.answer || "");
    } catch (e) {
      setErr(e.message);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch("/api/student/password", {
        method: "PUT",
        body: JSON.stringify(passwords),
      });
      setMsg(res.message || "የይለፍ ቃል ተቀይሯል።");
      setPasswords({ current_password: "", new_password: "" });
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div style={{ padding: 20, maxWidth: 1000, margin: "0 auto", color: "#fff" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2>የተማሪ አካዳሚክ ፖርታል (Student Dashboard)</h2>
          <p>
            {user?.full_name} • {user?.institution_student_id} • {user?.department} • Year{" "}
            {user?.year_of_study || 1} / Sem {user?.semester || 1}
          </p>
        </div>
        <button
          onClick={onLogout}
          style={{ background: "#dc2626", color: "#fff", padding: "8px 16px", border: "none", borderRadius: 6 }}
        >
          ውጣ (Logout)
        </button>
      </header>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
        <button onClick={() => setTab("courses")}>የኮርስ ምዝገባ</button>
        <button onClick={() => setTab("results")}>ውጤት ይመልከቱ</button>
        <button onClick={() => setTab("exams")}>ኦንላይን ፈተና</button>
        <button onClick={() => setTab("ai")}>AI ረዳት</button>
        <button onClick={() => setTab("password")}>የይለፍ ቃል ቀይር</button>
      </div>

      {msg && <div style={{ background: "#065f46", padding: 10, borderRadius: 6, marginBottom: 12 }}>{msg}</div>}
      {err && <div style={{ background: "#991b1b", padding: 10, borderRadius: 6, marginBottom: 12 }}>{err}</div>}

      {tab === "courses" && (
        <div>
          <h3>የሚሰጡ ኮርሶች እና ምዝገባ</h3>
          {courses.map((c) => {
            const reg = registrations.find((r) => Number(r.course_id) === Number(c.course_id));
            return (
              <div
                key={c.course_id}
                style={{
                  background: "#1e293b",
                  padding: 12,
                  marginBottom: 8,
                  borderRadius: 6,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <strong>{c.code}</strong> - {c.title} ({c.credit_hours} Cr.Hr)
                  {c.assigned_teacher_name ? ` • Instructor: ${c.assigned_teacher_name}` : ""}
                </div>
                {reg ? (
                  <span>ተመዝግቧል ({reg.status})</span>
                ) : (
                  <button
                    disabled={isYear1Sem1 || hasThreeOrMoreF}
                    onClick={() => registerCourse(c.course_id)}
                  >
                    ተመዝገብ
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === "results" && (
        <div>
          <h3>የሴሚስተር ውጤቶች</h3>
          {!resultsData?.released ? (
            <p>{resultsData?.message || "ውጤት ገና አልተለቀቀም።"}</p>
          ) : (
            <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Mid</th>
                  <th>Assignment</th>
                  <th>Final</th>
                  <th>Total</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {(resultsData.results || []).map((r, idx) => (
                  <tr key={r.grade_id || idx}>
                    <td>{r.code} - {r.title}</td>
                    <td>{r.mid_score ?? "-"}</td>
                    <td>{r.assignment_score ?? "-"}</td>
                    <td>{r.final_score ?? "-"}</td>
                    <td>{r.score ?? "-"}</td>
                    <td><strong>{r.grade || "-"}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "exams" && (
        <div>
          {!activeExam ? (
            <div>
              <h3>ኦንላይን ፈተናዎች</h3>
              <input
                placeholder="የፈተና ኮድ ያስገቡ (Verification Code)"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                style={{ padding: 8, marginRight: 10 }}
              />
              {exams.length === 0 ? (
                <p style={{ marginTop: 10 }}>በአሁኑ ሰዓት የተዘጋጀ ፈተና የለም።</p>
              ) : (
                exams.map((ex) => (
                  <div
                    key={ex.exam_id}
                    style={{
                      background: "#1e293b",
                      padding: 12,
                      marginTop: 10,
                      borderRadius: 6,
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>{ex.title} ({ex.duration_minutes} ደቂቃ)</span>
                    <button onClick={() => startExam(ex.exam_id)}>ፈተና ጀምር</button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div style={{ background: "#1e293b", padding: 16, borderRadius: 8 }}>
              <h3>{activeExam.title} (Screen Exits: {tabExits}/3)</h3>
              {(activeExam.questions || []).map((q, qIdx) => {
                const keyIdx = q.index ?? qIdx;
                return (
                  <div key={keyIdx} style={{ marginBottom: 14 }}>
                    <p>{keyIdx + 1}. {q.prompt}</p>
                    {q.type === "blank" ? (
                      <input
                        value={answers[keyIdx] || ""}
                        onChange={(e) => setAnswers({ ...answers, [keyIdx]: e.target.value })}
                      />
                    ) : (
                      ["A", "B", "C", "D"].map((opt) => (
                        <label key={opt} style={{ display: "block" }}>
                          <input
                            type="radio"
                            name={`q_${keyIdx}`}
                            checked={answers[keyIdx] === opt}
                            onChange={() => setAnswers({ ...answers, [keyIdx]: opt })}
                          />{" "}
                          {opt}. {q[`option_${opt.toLowerCase()}`]}
                        </label>
                      ))
                    )}
                  </div>
                );
              })}
              <button onClick={() => submitExam(false)}>ፈተና አስረክብ (Submit)</button>
            </div>
          )}
        </div>
      )}

      {tab === "ai" && (
        <div>
          <h3>የካምፓስ AI ረዳት</h3>
          <form onSubmit={askAi} style={{ display: "flex", gap: 8 }}>
            <input
              style={{ flex: 1, padding: 8 }}
              placeholder="ጥያቄዎን ይጻፉ..."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
            />
            <button type="submit">ላክ</button>
          </form>
          {aiReply && <div style={{ background: "#1e293b", padding: 12, marginTop: 12, borderRadius: 6 }}>{aiReply}</div>}
        </div>
      )}

      {tab === "password" && (
        <form onSubmit={changePassword} style={{ maxWidth: 400 }}>
          <h3>የይለፍ ቃል መቀየሪያ</h3>
          <input
            type="password"
            placeholder="የአሁኑ የይለፍ ቃል"
            value={passwords.current_password}
            onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
            style={{ display: "block", width: "100%", padding: 8, marginBottom: 8 }}
          />
          <input
            type="password"
            placeholder="አዲስ የይለፍ ቃል"
            value={passwords.new_password}
            onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
            style={{ display: "block", width: "100%", padding: 8, marginBottom: 8 }}
          />
          <button type="submit">አዘምን</button>
        </form>
      )}
    </div>
  );
}
