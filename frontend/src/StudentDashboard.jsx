import React, { useState } from "react";

const API_BASE = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_BASE) || "https://ethio-uni-hub.onrender.com/api";

export default function StudentDashboard({ user, token, lang = "am", onLogout }) {
  const isAm = lang !== "en";

  // Login state using ONLY Student ID and Password when not yet authenticated
  const [sessionUser, setSessionUser] = useState(user || null);
  const [sessionToken, setSessionToken] = useState(token || "");
  const [loginId, setLoginId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Active dashboard section: grades | exam | ai | telegram
  const [activeTab, setActiveTab] = useState("grades");

  // View Mid / Final / Assignment using ONLY Course Code & Student ID
  const [lookupCourseCode, setLookupCourseCode] = useState("");
  const [lookupStudentId, setLookupStudentId] = useState(
    user?.studentId || user?.student_id || user?.institution_student_id || ""
  );
  const [gradeTypeFilter, setGradeTypeFilter] = useState("ALL");
  const [gradeRecords, setGradeRecords] = useState([]);
  const [gradeLoading, setGradeLoading] = useState(false);
  const [gradeMsg, setGradeMsg] = useState("");

  // Take Online Exam using ONLY Exam Code & Course Code
  const [examCode, setExamCode] = useState("");
  const [examCourseCode, setExamCourseCode] = useState("");
  const [examStarted, setExamStarted] = useState(false);
  const [examAnswers, setExamAnswers] = useState({ q1: "", q2: "" });
  const [examResult, setExamResult] = useState("");
  const [examLoading, setExamLoading] = useState(false);

  // AI Chat state
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Telegram Chat state
  const [tgInput, setTgInput] = useState("");
  const [tgMessages, setTgMessages] = useState([]);
  const [tgLoading, setTgLoading] = useState(false);

  const activeStudentId =
    sessionUser?.studentId ||
    sessionUser?.student_id ||
    sessionUser?.institution_student_id ||
    lookupStudentId ||
    "";

  const headers = {
    "Content-Type": "application/json",
    ...(sessionToken ? { Authorization: "Bearer " + sessionToken } : {}),
  };

  // Login with ONLY ID and Password
  async function handleIdPasswordLogin(e) {
    e.preventDefault();
    setAuthError("");
    const sid = loginId.trim();
    const pw = loginPassword.trim();
    if (!sid || !pw) {
      setAuthError(isAm ? "እባክዎ Student ID እና Password ያስገቡ።" : "Enter Student ID and Password.");
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: sid,
          student_id: sid,
          id: sid,
          password: pw,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.message || (isAm ? "መግባት አልተቻለም።" : "Invalid ID or password."));
        return;
      }

      const loggedUser = data.user || data.student || { studentId: sid, fullName: sid };
      setSessionUser(loggedUser);
      if (data.token) setSessionToken(data.token);
      setLookupStudentId(sid);
      setLoginPassword("");
    } catch (err) {
      setAuthError(err.message || (isAm ? "የኔትወርክ ስህተት።" : "Network error."));
    } finally {
      setAuthLoading(false);
    }
  }

  // View Mid, Final, or Assignment using ONLY Course Code and Student ID
  async function handleLookupGrades(e) {
    e.preventDefault();
    setGradeMsg("");
    setGradeRecords([]);

    const cCode = lookupCourseCode.trim();
    const sId = (lookupStudentId || activeStudentId).trim();
    if (!cCode || !sId) {
      setGradeMsg(isAm ? "Course Code እና Student ID ያስገቡ።" : "Enter Course Code and Student ID.");
      return;
    }

    setGradeLoading(true);
    try {
      const url = `${API_BASE}/student/grades?courseCode=${encodeURIComponent(cCode)}&studentId=${encodeURIComponent(sId)}`;
      const res = await fetch(url, { headers });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setGradeMsg(data.message || (isAm ? "ውጤት ማግኘት አልተቻለም።" : "No grades found."));
        return;
      }

      const rawList = Array.isArray(data)
        ? data
        : Array.isArray(data?.grades)
          ? data.grades
          : Array.isArray(data?.results)
            ? data.results
            : [];

      const filtered =
        gradeTypeFilter === "ALL"
          ? rawList
          : rawList.filter((item) => {
              const kind = String(item.componentName || item.type || item.assessment || "").toLowerCase();
              return kind.includes(gradeTypeFilter.toLowerCase());
            });

      setGradeRecords(filtered);
      if (filtered.length === 0) {
        setGradeMsg(isAm ? "ለዚህ ኮርስ እና ID ውጤት አልተገኘም (0)።" : "No matching records found (0).");
      }
    } catch (err) {
      setGradeMsg(err.message || (isAm ? "የኔትወርክ ስህተት።" : "Network error."));
    } finally {
      setGradeLoading(false);
    }
  }

  // Start Online Exam using ONLY Exam Code and Course Code
  async function handleStartExam(e) {
    e.preventDefault();
    setExamResult("");
    const eCode = examCode.trim();
    const cCode = examCourseCode.trim();
    if (!eCode || !cCode) {
      setExamResult(isAm ? "Exam Code እና Course Code ብቻ ያስገቡ።" : "Enter Exam Code and Course Code only.");
      return;
    }

    setExamLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/student/exams/start?examCode=${encodeURIComponent(eCode)}&courseCode=${encodeURIComponent(cCode)}`,
        { headers }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setExamResult(data.message || (isAm ? "ፈተና መጀመር አልተቻለም።" : "Could not start exam."));
        return;
      }
      setExamStarted(true);
    } catch (err) {
      setExamResult(err.message || "Network error");
    } finally {
      setExamLoading(false);
    }
  }

  async function handleSubmitExam(e) {
    e.preventDefault();
    setExamLoading(true);
    try {
      const res = await fetch(`${API_BASE}/student/exams/submit`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          examCode: examCode.trim(),
          courseCode: examCourseCode.trim(),
          studentId: activeStudentId || lookupStudentId.trim(),
          answers: examAnswers,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setExamResult(data.message || (isAm ? "ፈተና ማስገባት አልተቻለም።" : "Submit failed."));
        return;
      }
      setExamStarted(false);
      setExamAnswers({ q1: "", q2: "" });
      setExamResult(
        data.message || (isAm ? "ፈተናው በስኬት ተልኳል።" : "Exam submitted successfully.")
      );
    } catch (err) {
      setExamResult(err.message || "Network error");
    } finally {
      setExamLoading(false);
    }
  }

  // AI Chat handler
  async function handleSendAiChat(e) {
    e.preventDefault();
    const promptText = aiInput.trim();
    if (!promptText) return;

    setAiMessages((prev) => [...prev, { id: Date.now() + "_u", sender: "student", text: promptText }]);
    setAiInput("");
    setAiLoading(true);

    try {
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: promptText,
          studentId: activeStudentId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply =
        data.reply ||
        data.response ||
        data.message ||
        (isAm ? "ምላሽ ተመልሷል።" : "Response received.");
      setAiMessages((prev) => [...prev, { id: Date.now() + "_a", sender: "ai", text: reply }]);
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        { id: Date.now() + "_e", sender: "ai", text: err.message || "AI error" },
      ]);
    } finally {
      setAiLoading(false);
    }
  }

  // Telegram Chat handler
  async function handleSendTelegramChat(e) {
    e.preventDefault();
    const msgText = tgInput.trim();
    if (!msgText) return;

    setTgMessages((prev) => [...prev, { id: Date.now() + "_t", sender: "student", text: msgText }]);
    setTgInput("");
    setTgLoading(true);

    try {
      const res = await fetch(`${API_BASE}/telegram/send`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: msgText,
          studentId: activeStudentId,
          bot: "@ethio_uni_hub_1483_bot",
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply =
        data.reply ||
        data.message ||
        (isAm ? "ወደ Telegram ተልኳል።" : "Sent to Telegram.");
      setTgMessages((prev) => [...prev, { id: Date.now() + "_tr", sender: "bot", text: reply }]);
    } catch (err) {
      setTgMessages((prev) => [
        ...prev,
        { id: Date.now() + "_te", sender: "bot", text: err.message || "Telegram error" },
      ]);
    } finally {
      setTgLoading(false);
    }
  }

  const neuralBgStyle = {
    backgroundColor: "#040b16",
    backgroundImage:
      "radial-gradient(circle at 50% 42%, rgba(24, 158, 255, 0.22), rgba(4, 11, 22, 0.96) 62%), " +
      "repeating-linear-gradient(120deg, rgba(56, 189, 248, 0.05) 0px, rgba(56, 189, 248, 0.05) 1px, transparent 1px, transparent 36px)",
  };

  // Login screen using ONLY Student ID & Password (no top extra bar)
  if (!sessionUser) {
    return (
      <div style={neuralBgStyle} className="min-h-screen flex items-center justify-center p-4 text-sky-50">
        <form
          onSubmit={handleIdPasswordLogin}
          className="w-full max-w-md bg-[#071529]/90 border border-sky-400/25 rounded-2xl p-6 shadow-2xl space-y-4"
        >
          <div>
            <label className="block text-xs text-sky-200/80 mb-1">
              {isAm ? "Student ID" : "Student ID"}
            </label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Student ID"
              required
              className="w-full rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="block text-xs text-sky-200/80 mb-1">
              {isAm ? "Password" : "Password"}
            </label>
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          {authError && (
            <div className="text-xs text-rose-300 bg-rose-950/70 border border-rose-500/40 rounded-xl px-3 py-2">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition"
          >
            {authLoading ? (isAm ? "በመግባት ላይ..." : "Signing in...") : isAm ? "ግባ" : "Login"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={neuralBgStyle} className="min-h-screen text-sky-50 p-4 md:p-7">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Clean Navigation Bar (no extra banner above) */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#071529]/85 border border-sky-400/20 rounded-2xl p-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "grades", label: isAm ? "Mid / Final / Assignment" : "Grades & Assignments" },
              { id: "exam", label: isAm ? "Online Exam" : "Online Exam" },
              { id: "ai", label: "AI Chat" },
              { id: "telegram", label: "Telegram Chat" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold border transition ${
                  activeTab === t.id
                    ? "bg-sky-400 text-slate-950 border-sky-300"
                    : "bg-[#040d1a] text-sky-100 border-sky-500/25 hover:border-sky-400/50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setSessionUser(null);
              setSessionToken("");
              if (typeof onLogout === "function") onLogout();
            }}
            className="px-3.5 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-semibold"
          >
            {isAm ? "ውጣ" : "Logout"}
          </button>
        </div>

        {/* 1. VIEW MID, FINAL, OR ASSIGNMENT USING ONLY COURSE CODE & STUDENT ID */}
        {activeTab === "grades" && (
          <div className="bg-[#071529]/85 border border-sky-400/20 rounded-2xl p-5 space-y-4">
            <form onSubmit={handleLookupGrades} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                value={lookupCourseCode}
                onChange={(e) => setLookupCourseCode(e.target.value)}
                placeholder="Course Code"
                required
                className="rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                value={lookupStudentId}
                onChange={(e) => setLookupStudentId(e.target.value)}
                placeholder="Student ID"
                required
                className="rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
              />
              <select
                value={gradeTypeFilter}
                onChange={(e) => setGradeTypeFilter(e.target.value)}
                className="rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="ALL">Mid / Final / Assignment</option>
                <option value="mid">Mid</option>
                <option value="final">Final</option>
                <option value="assignment">Assignment</option>
              </select>
              <button
                type="submit"
                disabled={gradeLoading}
                className="rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm px-4 py-2.5"
              >
                {gradeLoading ? "..." : isAm ? "አሳይ" : "View"}
              </button>
            </form>

            {gradeMsg && <div className="text-xs text-sky-200/90">{gradeMsg}</div>}

            {gradeRecords.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-sky-500/20 text-sky-300">
                      <th className="py-2 px-3">Course</th>
                      <th className="py-2 px-3">Student ID</th>
                      <th className="py-2 px-3">Type</th>
                      <th className="py-2 px-3">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gradeRecords.map((g, idx) => (
                      <tr key={g.id || idx} className="border-b border-sky-500/10">
                        <td className="py-2 px-3">{g.courseCode || g.course_code || lookupCourseCode}</td>
                        <td className="py-2 px-3">{g.studentId || g.student_id || lookupStudentId}</td>
                        <td className="py-2 px-3">{g.componentName || g.type || "-"}</td>
                        <td className="py-2 px-3 font-bold text-sky-300">{g.score ?? "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 2. TAKE ONLINE EXAM USING ONLY EXAM CODE & COURSE CODE */}
        {activeTab === "exam" && (
          <div className="bg-[#071529]/85 border border-sky-400/20 rounded-2xl p-5 space-y-4">
            <form onSubmit={handleStartExam} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={examCode}
                onChange={(e) => setExamCode(e.target.value)}
                placeholder="Exam Code"
                required
                className="rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                value={examCourseCode}
                onChange={(e) => setExamCourseCode(e.target.value)}
                placeholder="Course Code"
                required
                className="rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                disabled={examLoading}
                className="rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm px-4 py-2.5"
              >
                {examLoading ? "..." : isAm ? "ፈተና ጀምር" : "Start Exam"}
              </button>
            </form>

            {examStarted && (
              <form onSubmit={handleSubmitExam} className="space-y-3 pt-3 border-t border-sky-500/20">
                <input
                  type="text"
                  value={examAnswers.q1}
                  onChange={(e) => setExamAnswers({ ...examAnswers, q1: e.target.value })}
                  placeholder="Answer 1"
                  required
                  className="w-full rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  value={examAnswers.q2}
                  onChange={(e) => setExamAnswers({ ...examAnswers, q2: e.target.value })}
                  placeholder="Answer 2"
                  required
                  className="w-full rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
                />
                <button
                  type="submit"
                  disabled={examLoading}
                  className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-sm"
                >
                  {isAm ? "ፈተና አስገባ" : "Submit Exam"}
                </button>
              </form>
            )}

            {examResult && <div className="text-xs text-sky-200">{examResult}</div>}
          </div>
        )}

        {/* 3. AI CHAT */}
        {activeTab === "ai" && (
          <div className="bg-[#071529]/85 border border-sky-400/20 rounded-2xl p-5 space-y-4">
            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {aiMessages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-3.5 py-2.5 text-sm ${
                    m.sender === "student"
                      ? "bg-sky-500/20 border border-sky-400/30 text-white ml-8"
                      : "bg-[#040d1a] border border-sky-500/20 text-sky-100 mr-8"
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendAiChat} className="flex gap-2">
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="AI Chat..."
                className="flex-1 rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm"
              >
                {aiLoading ? "..." : isAm ? "ላክ" : "Send"}
              </button>
            </form>
          </div>
        )}

        {/* 4. TELEGRAM CHAT */}
        {activeTab === "telegram" && (
          <div className="bg-[#071529]/85 border border-sky-400/20 rounded-2xl p-5 space-y-4">
            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {tgMessages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-3.5 py-2.5 text-sm ${
                    m.sender === "student"
                      ? "bg-sky-500/20 border border-sky-400/30 text-white ml-8"
                      : "bg-[#040d1a] border border-sky-500/20 text-sky-100 mr-8"
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendTelegramChat} className="flex gap-2">
              <input
                type="text"
                value={tgInput}
                onChange={(e) => setTgInput(e.target.value)}
                placeholder="Telegram message..."
                className="flex-1 rounded-xl bg-[#040d1a] border border-sky-500/30 px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                disabled={tgLoading}
                className="px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm"
              >
                {tgLoading ? "..." : isAm ? "ላክ" : "Send"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
