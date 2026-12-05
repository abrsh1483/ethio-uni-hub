import React, { useCallback, useEffect, useState, useRef } from "react";
import CampusAiAssistant from "./CampusAiAssistant.jsx";
import { apiFetch } from "./api";
function countFGrades(results = []) {
  if (!Array.isArray(results)) return 0;
  return results.filter((r) => {
    const gr = String(r?.grade || r?.letter_grade || "").trim().toUpperCase();
    const numScore = Number(r?.score);
    return gr === "F" || (!Number.isNaN(numScore) && numScore > 0 && numScore < 40 && !gr);
  }).length;
}

export default function StudentDashboard({
  user,
  onLogout,
  onOpenRegistrarForm,
  lang = "am",
}) {
const isAm = lang === "am";

  const [tab, setTab] = useState("");

  const [regPhoto, setRegPhoto] = useState("");
  const [regSubmitted, setRegSubmitted] = useState(false);
  const [regForm, setRegForm] = useState({
    fullName: (user && (user.full_name || user.name)) || "",
    identityNo: (user && (user.institution_student_id || user.student_id)) || "",
    sex: "Male",
    nationality: "Ethiopian",
    dobDay: "",
    dobMonth: "",
    dobYear: "",
    motherFullName: "",
    region: "Amhara",
    zone: "",
    woreda: "",
    kebele: "",
    cityTown: "Injibara",
    houseNo: "",
    phoneNo: "",
    poBox: "",
    preparatorySchool: "",
    prepCompletedDate: "",
    collegeFaculty: "Engineering and Technology",
    department: (user && user.department) || "Information Technology",
    entranceYear: "",
    studyYear: (user && user.year) || "2",
    semester: (user && user.semester) || "1",
    academicYear: "2026/2027",
    classification: "Regular",
    program: "Degree",
    servicePaymentMode: "In kind",
    serviceChoice: "Food and Boarding",
    advisorName: "",
    courses: [
      { title: "", code: "", cp: "", lec: "", lab: "", tut: "", hs: "", category: "Major Course", option: "Compulsory" }
    ]
  });

  const handleRegPhotoChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRegPhoto(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const updateRegCourse = (idx, field, val) => {
    setRegForm((prev) => {
      const next = [...prev.courses];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, courses: next };
    });
  };

  const addRegCourseRow = () => {
    setRegForm((prev) => ({
      ...prev,
      courses: [
        ...prev.courses,
        { title: "", code: "", cp: "", lec: "", lab: "", tut: "", hs: "", category: "Major Course", option: "Compulsory" }
      ]
    }));
  };

const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = React.useRef(null);
  React.useEffect(() => {
    if (!moreMenuOpen) return;
    const onDocClick = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [moreMenuOpen]);
  const [courses, setCourses] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [resultsData, setResultsData] = useState({
    released: false,
    results: [],
    message: "",
  });
  const [exams, setExams] = useState([]);
  const [activeExam, setActiveExam] = useState(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [answers, setAnswers] = useState({});
  const [tabExits, setTabExits] = useState(0);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReply, setAiReply] = useState("");
  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const loadAll = useCallback(async () => {
    setErr("");
    try {
      const [cData, rData, eData] = await Promise.all([
        apiFetch("/api/courses"),
        apiFetch("/api/results").catch(() => ({
          released: false,
          results: [],
          message: "",
        })),
        apiFetch("/api/exams").catch(() => []),
      ]);
      setCourses(Array.isArray(cData?.courses) ? cData.courses : []);
      setRegistrations(Array.isArray(cData?.registrations) ? cData.registrations : []);
      setResultsData(rData || { released: false, results: [], message: "" });
      setExams(Array.isArray(eData) ? eData : []);
    } catch (e) {
      setErr(e.message || (isAm ? "መረጃ መጫን አልተቻለም።" : "Failed to load user data."));
    }
  }, [isAm]);

  React.useEffect(() => {
    loadAll();
  }, [loadAll]);

  const submitExam = useCallback(
    async (auto = false, exits = tabExits) => {
      if (!activeExam) return;
      const currentExamId = activeExam.exam_id;
      try {
        const res = await apiFetch(`/api/user/exams/${currentExamId}/submit`, {
          method: "POST",
          body: JSON.stringify({
            answers,
            tab_exit_count: exits,
            auto_submitted: auto,
          }),
        });
        setMsg(
          `${res.message || (isAm ? "ፈተና ተልኳል።" : "Exam submitted.")} Score: ${
            res.score ?? "-"
          }/${res.total_questions ?? "-"}`
        );
      } catch (e) {
        setErr(e.message || (isAm ? "ፈተና ማስረከብ አልተቻለም።" : "Failed to submit exam."));
      } finally {
        setActiveExam(null);
        setAnswers({});
        setTabExits(0);
      }
    },
    [activeExam, answers, tabExits, isAm]
  );

  React.useEffect(() => {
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

  

  async function startExam(examId) {
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch(`/api/user/exams/${examId}/start`, {
        method: "POST",
        body: JSON.stringify({ verification_code: verifyCode }),
      });
      setActiveExam(res.exam);
      setAnswers({});
      setTabExits(0);
    } catch (e) {
      setErr(e.message || (isAm ? "ፈተና መጀመር አልተቻለም።" : "Failed to start exam."));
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
      setErr(e.message || (isAm ? "ከAI ረዳት መልስ ማግኘት አልተቻለም።" : "Failed to get AI response."));
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch("/api/user/password", {
        method: "PUT",
        body: JSON.stringify(passwords),
      });
      setMsg(res.message || (isAm ? "የይለፍ ቃል ተቀይሯል።" : "Password updated."));
      setPasswords({ current_password: "", new_password: "" });
    } catch (e) {
      setErr(e.message || (isAm ? "የይለፍ ቃል መቀየር አልተቻለም።" : "Failed to update password."));
    }
  }

  return (
    <div style={pageWrapStyle}>
<div className="mb-3 d-flex flex-wrap gap-2">
        <a
          href="https://t.me/ethio_uni_hub_1483_bot"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline-info btn-sm fw-semibold"
        >
          Telegram Bot (@ethio_uni_hub_1483_bot)
        </a>
</div>
      <header style={headerCardStyle}>
        <div>
          <span style={roleBadgeStyle}>
            {isAm
              ? "ሚና፦ ተማሪ (STUDENT PORTAL)"
              : "ROLE: STUDENT PORTAL"}
          </span>
          <h2 style={titleStyle}>
            {isAm
              ? "የተማሪ አካዳሚክ ፖርታል (Student Dashboard)"
              : "Student Academic Portal"}
          </h2>
          <p style={mutedStyle}>
            {user?.full_name} • {user?.institution_student_id} • {user?.department} • Year{" "}
            {user?.year_of_study || 1} / Sem {user?.semester || 1}
          </p>
        </div>

        
      </header>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>











        
        
        
        
      </div>


      
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14, marginBottom: 18 }}>
        <button type="button" onClick={() => setTab("results")} style={tabBtn(tab === "results")}>
          {isAm ? "\u12cd\u1324\u1275 \u12ed\u1218\u1208\u12a8\u1271" : "View Results"}
        </button>
        <button type="button" onClick={() => setTab("exams")} style={tabBtn(tab === "exams")}>
          {isAm ? "\u12a6\u1295\u120b\u12ed\u1295 \u1348\u1270\u1293" : "Online Exams"}
        </button>
        <button type="button" onClick={() => setTab("ai")} style={tabBtn(tab === "ai")}>
          {isAm ? "AI \u1228\u12f3\u1275" : "Campus AI"}
        </button>
        <button type="button" onClick={() => setTab("password")} style={tabBtn(tab === "password")}>
          {isAm ? "\u12e8\u12ed\u1208\u134d \u1243\u120d \u1240\u12ed\u122d" : "Change Password"}
        </button>
      </div>
{tab === "results" && (
        <div style={cardStyle}>
          <h3 style={sectionHeading}>
            {isAm ? "የሴሚስተር ውጤቶች" : "Semester Results"}
          </h3>
          {!resultsData?.released ? (
            <p style={mutedStyle}>
              {resultsData?.message ||
                (isAm ? "ውጤት ገና አልተለቀቀም።" : "Grades have not been released yet.")}
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>Course</th>
                    <th style={thStyle}>Mid</th>
                    <th style={thStyle}>Assignment</th>
                    <th style={thStyle}>Final</th>
                    <th style={thStyle}>Total</th>
                    <th style={thStyle}>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {(resultsData.results || []).map((r, idx) => (
                    <tr key={r.grade_id || idx}>
                      <td style={tdStyle}>
                        {r.code} - {r.title}
                      </td>
                      <td style={tdStyle}>{r.mid_score ?? "-"}</td>
                      <td style={tdStyle}>{r.assignment_score ?? "-"}</td>
                      <td style={tdStyle}>{r.final_score ?? "-"}</td>
                      <td style={tdStyle}>{r.score ?? "-"}</td>
                      <td style={tdStyle}>
                        <strong style={{ color: "#facc15" }}>{r.grade || "-"}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "exams" && (
        <div style={cardStyle}>
          {!activeExam ? (
            <div>
              <h3 style={sectionHeading}>
                {isAm ? "ኦንላይን ፈተናዎች" : "Online Exams"}
              </h3>
              <input
                placeholder={
                  isAm
                    ? "የፈተና ኮድ ያስገቡ (Verification Code)"
                    : "Enter Verification Code"
                }
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                style={{ ...inputStyle, maxWidth: 320, marginBottom: 12 }}
              />
              {exams.length === 0 ? (
                <p style={mutedStyle}>
                  {isAm
                    ? "በአሁኑ ሰዓት የተዘጋጀ ፈተና የለም።"
                    : "No online exams available right now."}
                </p>
              ) : (
                exams.map((ex) => (
                  <div key={ex.exam_id} style={courseRowStyle}>
                    <span>
                      {ex.title} ({ex.duration_minutes}{" "}
                      {isAm ? "ደቂቃ" : "mins"})
                    </span>
                    
          </div>
        </form>
      )}
    </div>
  );
}

const pageWrapStyle = {
  padding: "12px 16px 40px",
  maxWidth: 1120,
  margin: "0 auto",
  width: "100%",
  color: "#f8fafc",
};

const headerCardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 20,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12,
  marginBottom: 16,
};

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 20,
  marginBottom: 16,
};

const subBoxStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 12,
  padding: 14,
  marginTop: 12,
  color: "#e2e8f0",
  lineHeight: 1.6,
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

const titleStyle = {
  margin: "8px 0 4px",
  fontSize: 22,
  fontWeight: 800,
  color: "#fff",
};

const sectionHeading = {
  margin: "0 0 12px",
  fontSize: 17,
  fontWeight: 700,
  color: "#facc15",
};

const mutedStyle = {
  margin: 0,
  fontSize: 13,
  color: "#94a3b8",
};

const courseRowStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  padding: "12px 14px",
  marginBottom: 10,
  borderRadius: 10,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 10,
  fontSize: 14,
};

const statusPillStyle = {
  background: "#065f46",
  color: "#ecfdf5",
  padding: "5px 10px",
  borderRadius: 999,
  fontSize: 12,
  fontWeight: 700,
};

const inputStyle = {
  width: "100%",
  padding: "9px 12px",
  borderRadius: 10,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 14,
  boxSizing: "border-box",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
};

const thStyle = {
  textAlign: "left",
  padding: "9px 10px",
  borderBottom: "1px solid #1e3a5f",
  background: "#061529",
  color: "#facc15",
};

const tdStyle = {
  padding: "9px 10px",
  borderBottom: "1px solid #122947",
  color: "#e2e8f0",
};

const successBanner = {
  background: "#065f46",
  color: "#ecfdf5",
  padding: "10px 14px",
  borderRadius: 10,
  marginBottom: 14,
  fontSize: 13,
};

const dangerBanner = {
  background: "#991b1b",
  color: "#fef2f2",
  padding: "10px 14px",
  borderRadius: 10,
  marginBottom: 14,
  fontSize: 13,
};

const primaryBtn = {
  background: "#0284c7",
  color: "#fff",
  border: "none",
  borderRadius: 9,
  padding: "8px 14px",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

const goldBtn = {
  background: "#eab308",
  color: "#051324",
  border: "none",
  borderRadius: 9,
  padding: "8px 14px",
  fontWeight: 800,
  fontSize: 13,
  cursor: "pointer",
};

const disabledBtn = {
  background: "#334155",
  color: "#94a3b8",
  border: "none",
  borderRadius: 9,
  padding: "8px 14px",
  fontWeight: 700,
  fontSize: 13,
  cursor: "not-allowed",
};

const logoutBtnStyle = {
  background: "#dc2626",
  color: "#fff",
  padding: "8px 16px",
  border: "none",
  borderRadius: 9,
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

function tabBtn(active) {
  return {
    background: active ? "#0284c7" : "#0b1f3a",
    color: active ? "#fff" : "#cbd5e1",
    border: active ? "1px solid #38bdf8" : "1px solid #1e3a5f",
    borderRadius: 9,
    padding: "8px 14px",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  };
}
