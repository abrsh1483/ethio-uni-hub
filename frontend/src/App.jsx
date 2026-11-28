import { useEffect, useRef, useState } from "react";
import StaffDashboard from "./StaffDashboard";
import StudentCourseRegistrationFormModal from "./StudentCourseRegistrationFormModal";

const API_BASE = "http://localhost:5000/api";
const LOGO_SRC = "/injibara-logo.png";

function InjibaraLogo({ size = 116, glowing = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  const logoElement = imgFailed ? (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0 }}
    >
      <circle cx="32" cy="32" r="30" fill="#dc2626" stroke="#fbbf24" strokeWidth="3" />
      <circle cx="32" cy="32" r="22" fill="#38bdf8" />
      <path d="M16 26L32 19L48 26L32 32L16 26Z" fill="#fde047" />
      <rect x="23" y="40" width="18" height="11" rx="2" fill="#ffffff" />
      <text
        x="32"
        y="48"
        textAnchor="middle"
        fill="#b91c1c"
        fontSize="8"
        fontWeight="bold"
      >
        IU
      </text>
    </svg>
  ) : (
    <img
      src={LOGO_SRC}
      alt="Injibara University Logo"
      onError={() => setImgFailed(true)}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        objectFit: "cover",
        backgroundColor: "#ffffff",
        padding: glowing ? 3 : 2,
      }}
    />
  );

  if (!glowing) {
    return logoElement;
  }

  return (
    <div
      className="d-flex flex-column align-items-center justify-content-center mx-auto my-3"
      style={{
        width: 244,
        height: 244,
        borderRadius: "50%",
        background:
          "radial-gradient(circle, rgba(14, 165, 233, 0.16) 0%, rgba(7, 19, 38, 0.94) 76%)",
        border: "2px solid rgba(56, 189, 248, 0.8)",
        boxShadow:
          "0 0 30px rgba(56, 189, 248, 0.45), inset 0 0 22px rgba(56, 189, 248, 0.25)",
      }}
    >
      {logoElement}
      <div
        className="fw-bold text-white mt-2"
        style={{ letterSpacing: "0.08em", fontSize: "0.95rem" }}
      >
        WELCOME
      </div>
      <div className="text-info fw-semibold" style={{ fontSize: "0.78rem" }}>
        እንጅባራ ዩንቨርስቲ
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState("am");
  const isAm = lang === "am";

  // "student" = Dedicated Student Login Page, "staff" = Authority / Staff Login Page
  const [loginPage, setLoginPage] = useState("student");
  const [studentIdInput, setStudentIdInput] = useState("");
  const [fullNameInput, setFullNameInput] = useState("");
  const [studentPassInput, setStudentPassInput] = useState("");

  const [staffCodeInput, setStaffCodeInput] = useState("");
  const [staffPassInput, setStaffPassInput] = useState("");
  const [staffRoleInput, setStaffRoleInput] = useState("admin");
  const [authError, setAuthError] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [token, setToken] = useState(() => localStorage.getItem("ethio_uni_token") || "");
  const [studentUser, setStudentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ethio_uni_student") || "null");
    } catch {
      return null;
    }
  });
  const [staffUser, setStaffUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ethio_uni_staff") || "null");
    } catch {
      return null;
    }
  });

  // Student Portal State
  const [studentTab, setStudentTab] = useState("courses");
  const [voiceLang, setVoiceLang] = useState("en-US");
  const [courses, setCourses] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [resultsData, setResultsData] = useState({ released: false, message: "", results: [] });
  const [pdfQuery, setPdfQuery] = useState("");
  const [pdfs, setPdfs] = useState([]);
  const [exams, setExams] = useState([]);
  const [activeExam, setActiveExam] = useState(null);
  const [examQuestions, setExamQuestions] = useState([]);
  const [examAnswers, setExamAnswers] = useState({});
  const [examResult, setExamResult] = useState(null);
  const [violationCount, setViolationCount] = useState(0);
  const [myAttempts, setMyAttempts] = useState([]);

  // Injibara Student Registration Form & 3+ F Direct-to-Head State
  const [regFormOpen, setRegFormOpen] = useState(false);
  const [regFormCourse, setRegFormCourse] = useState(null);
  const [regFormBlockedInfo, setRegFormBlockedInfo] = useState(null);
  const [directHeadNotice, setDirectHeadNotice] = useState(null);

  // Study Groups & Payments State
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [groupMessages, setGroupMessages] = useState([]);
  const [groupMaterials, setGroupMaterials] = useState([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupTopic, setNewGroupTopic] = useState("");
  const [newGroupScope, setNewGroupScope] = useState("personal_scope");
  const [newMessageText, setNewMessageText] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [myPayments, setMyPayments] = useState([]);

  // AI Chatbot State
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: "Hello! Ask me about Injibara University gates, cafeteria hours, library, labs, clinic, registration, or exams.",
    },
  ]);
  const [sendingChat, setSendingChat] = useState(false);

  // Staff / Authority State
  const [staffStudents, setStaffStudents] = useState([]);
  const [staffGrades, setStaffGrades] = useState([]);
  const [staffRegistrations, setStaffRegistrations] = useState([]);
  const [staffMetrics, setStaffMetrics] = useState({
    total_students: 0,
    total_courses: 0,
    total_registrations: 0,
    flagged_exams: 0,
    grades_sent_to_system: 0,
  });

  const violationsRef = useRef(0);

  useEffect(() => {
    const existingLink = document.querySelector('link[data-iu-bootstrap="true"]');
    if (!existingLink) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
      link.setAttribute("data-iu-bootstrap", "true");
      document.head.appendChild(link);
    }
  }, []);

  const authHeaders = (extra = {}) => ({
    Authorization: `Bearer ${token}`,
    ...extra,
  });

  const handleLogout = () => {
    localStorage.removeItem("ethio_uni_token");
    localStorage.removeItem("ethio_uni_student");
    localStorage.removeItem("ethio_uni_staff");
    setToken("");
    setStudentUser(null);
    setStaffUser(null);
    setActiveExam(null);
    setRegFormOpen(false);
    setRegFormCourse(null);
    setRegFormBlockedInfo(null);
    setDirectHeadNotice(null);
  };

  const handleStudentLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setLoadingAuth(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution_student_id: studentIdInput.trim(),
          full_name: fullNameInput.trim(),
          password: studentPassInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid student credentials.");
        return;
      }
      localStorage.setItem("ethio_uni_token", data.token);
      localStorage.setItem("ethio_uni_student", JSON.stringify(data.student));
      localStorage.removeItem("ethio_uni_staff");
      setToken(data.token);
      setStudentUser(data.student);
      setStaffUser(null);
    } catch {
      setAuthError("Cannot reach backend server on http://localhost:5000");
    } finally {
      setLoadingAuth(false);
    }
  };

  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setLoadingAuth(true);
    try {
      const res = await fetch(`${API_BASE}/staff/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staff_code: staffCodeInput.trim(),
          password: staffPassInput.trim(),
          role: staffRoleInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid authority/staff credentials.");
        return;
      }
      localStorage.setItem("ethio_uni_token", data.token);
      localStorage.setItem("ethio_uni_staff", JSON.stringify(data.staff));
      localStorage.removeItem("ethio_uni_student");
      setToken(data.token);
      setStaffUser(data.staff);
      setStudentUser(null);
    } catch {
      setAuthError("Cannot reach backend server on http://localhost:5000");
    } finally {
      setLoadingAuth(false);
    }
  };

  const loadStudentPortalData = async () => {
    if (!token || !studentUser) return;
    try {
      const [cRes, rRes, pRes, eRes, aRes, gRes, payRes] = await Promise.all([
        fetch(`${API_BASE}/courses`, { headers: authHeaders() }),
        fetch(`${API_BASE}/results`, { headers: authHeaders() }),
        fetch(`${API_BASE}/pdfs?q=${encodeURIComponent(pdfQuery)}`, { headers: authHeaders() }),
        fetch(`${API_BASE}/exams`, { headers: authHeaders() }),
        fetch(`${API_BASE}/exams/my-attempts`, { headers: authHeaders() }),
        fetch(`${API_BASE}/groups`, { headers: authHeaders() }),
        fetch(`${API_BASE}/payments/my`, { headers: authHeaders() }),
      ]);

      if (cRes.ok) {
        const cData = await cRes.json();
        setCourses(cData.courses || []);
        setMyRegistrations(cData.registrations || []);
      }
      if (rRes.ok) {
        setResultsData(await rRes.json());
      }
      if (pRes.ok) {
        setPdfs(await pRes.json());
      }
      if (eRes.ok) {
        setExams(await eRes.json());
      }
      if (aRes.ok) {
        setMyAttempts(await aRes.json());
      }
      if (gRes.ok) {
        const gList = await gRes.json();
        setGroups(gList);
        if (gList.length > 0 && !selectedGroupId) {
          setSelectedGroupId(gList[0].group_id);
        }
      }
      if (payRes.ok) {
        setMyPayments(await payRes.json());
      }
    } catch {
      // Ignore transient refresh error
    }
  };

  const loadStaffPortalData = async () => {
    if (!token || !staffUser) return;
    try {
      const [dashRes, stRes, cRes, grRes, regRes] = await Promise.all([
        fetch(`${API_BASE}/staff/dashboard`, { headers: authHeaders() }),
        fetch(`${API_BASE}/staff/students`, { headers: authHeaders() }),
        fetch(`${API_BASE}/courses`, { headers: authHeaders() }),
        fetch(`${API_BASE}/staff/grades`, { headers: authHeaders() }),
        fetch(`${API_BASE}/staff/registrations`, { headers: authHeaders() }),
      ]);

      if (dashRes.ok) {
        const d = await dashRes.json();
        if (d.metrics) setStaffMetrics(d.metrics);
      }
      if (stRes.ok) {
        setStaffStudents(await stRes.json());
      }
      if (cRes.ok) {
        const cData = await cRes.json();
        setCourses(cData.courses || []);
      }
      if (grRes.ok) {
        setStaffGrades(await grRes.json());
      }
      if (regRes.ok) {
        setStaffRegistrations(await regRes.json());
      }
    } catch {
      // Ignore transient refresh error
    }
  };

  useEffect(() => {
    if (token && studentUser) {
      loadStudentPortalData();
    } else if (token && staffUser) {
      loadStaffPortalData();
    }
  }, [token, studentUser, staffUser]);

  useEffect(() => {
    if (token && studentUser && studentTab === "pdfs") {
      fetch(`${API_BASE}/pdfs?q=${encodeURIComponent(pdfQuery)}`, { headers: authHeaders() })
        .then((r) => (r.ok ? r.json() : []))
        .then(setPdfs)
        .catch(() => {});
    }
  }, [pdfQuery, studentTab]);

  useEffect(() => {
    if (token && studentUser && selectedGroupId) {
      fetch(`${API_BASE}/groups/${selectedGroupId}/feed`, { headers: authHeaders() })
        .then((r) => (r.ok ? r.json() : { messages: [], materials: [] }))
        .then((feed) => {
          setGroupMessages(feed.messages || []);
          setGroupMaterials(feed.materials || []);
        })
        .catch(() => {});
    }
  }, [selectedGroupId, token, studentUser]);

  useEffect(() => {
    if (!activeExam || examResult) return;

    const recordViolation = () => {
      violationsRef.current += 1;
      setViolationCount(violationsRef.current);
    };

    const onVisibilityChange = () => {
      if (document.hidden) recordViolation();
    };

    const onWindowBlur = () => {
      recordViolation();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, [activeExam, examResult]);

  const activeExistingRegistration = myRegistrations.find(
    (r) => String(r.status || "").toLowerCase() !== "rejected"
  );
  const isStudentAlreadyRegistered = Boolean(activeExistingRegistration);

  const handleSubmitStudentRegistrationForm = async ({ course_id, registration_form }) => {
    if (isStudentAlreadyRegistered) {
      alert(
        isAm
          ? "አስቀድመው በትክክል ተመዝግበዋል። በድጋሚ መመዝገብ አይችሉም!"
          : "You are already registered. Duplicate registration is not allowed."
      );
      return;
    }

    const targetCourseId = course_id || regFormCourse?.course_id || courses[0]?.course_id || null;
    const res = await fetch(`${API_BASE}/register-course`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ course_id: targetCourseId, registration_form }),
    });
    const data = await res.json();

    if (res.status === 403 && data.blocked_by_f_grades) {
      setRegFormBlockedInfo(data);
      return;
    }

    if (res.ok) {
      alert(data.message);
      setRegFormOpen(false);
      setRegFormCourse(null);
      setRegFormBlockedInfo(null);
      setDirectHeadNotice(null);
      await loadStudentPortalData();
    } else {
      alert(data.error || "Registration failed.");
    }
  };

  const handleDirectStudentToHead = async (info) => {
    const hInfo = info?.head_info || {
      head_name: "Department Head",
      head_code: "HEAD",
      head_department: studentUser?.department || "Academic Department",
      f_courses: [],
    };

    setDirectHeadNotice(hInfo);
    setRegFormOpen(false);
    setRegFormCourse(null);
    setRegFormBlockedInfo(null);
    setStudentTab("groups");

    const targetGroup = groups[0];
    if (targetGroup?.group_id) {
      const fList = (hInfo.f_courses || [])
        .map((fc) => `${fc.course_code} (${fc.score})`)
        .join(", ");
      const autoMsg = isAm
        ? `[DIRECT TO DEPARTMENT HEAD] ተማሪ ${studentUser?.full_name} (${
            studentUser?.institution_student_id
          }) ${info?.f_count || 3} 'F' Grade ስላለው በቀጥታ ${hInfo.head_name} (${
            hInfo.head_department
          }) ማናገር ይፈልጋል። F ኮርሶች: ${fList || "3+"}`
        : `[DIRECT TO DEPARTMENT HEAD] Student ${studentUser?.full_name} (${
            studentUser?.institution_student_id
          }) has ${info?.f_count || 3} 'F' grades and is directed to ${hInfo.head_name} (${
            hInfo.head_department
          }). F Courses: ${fList || "3+"}`;

      await fetch(`${API_BASE}/groups/${targetGroup.group_id}/messages`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ body: autoMsg }),
      });
      setSelectedGroupId(targetGroup.group_id);
      const feedRes = await fetch(`${API_BASE}/groups/${targetGroup.group_id}/feed`, {
        headers: authHeaders(),
      });
      if (feedRes.ok) {
        const feed = await feedRes.json();
        setGroupMessages(feed.messages || []);
        setGroupMaterials(feed.materials || []);
      }
    }
  };

  const handleStartExam = async (exam) => {
    setExamResult(null);
    setExamAnswers({});
    violationsRef.current = 0;
    setViolationCount(0);
    setActiveExam(exam);
    const res = await fetch(`${API_BASE}/exams/${exam.exam_id}/questions`, {
      headers: authHeaders(),
    });
    if (res.ok) {
      setExamQuestions(await res.json());
    }
  };

  const handleSubmitExam = async () => {
    if (!activeExam) return;
    const res = await fetch(`${API_BASE}/exams/${activeExam.exam_id}/submit`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        channel: "website",
        answers: examAnswers,
        violation_count: violationsRef.current,
        integrity_reason:
          violationsRef.current >= 3 ? "Excessive tab/focus switching" : "Normal attempt",
      }),
    });
    const data = await res.json();
    setExamResult(data);
    await loadStudentPortalData();
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    const res = await fetch(`${API_BASE}/groups`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        name: newGroupName.trim(),
        topic: newGroupTopic.trim() || "Study",
        scope_type: newGroupScope,
      }),
    });
    if (res.ok) {
      setNewGroupName("");
      setNewGroupTopic("");
      await loadStudentPortalData();
    }
  };

  const handleSendGroupMessage = async (e) => {
    e.preventDefault();
    if (!selectedGroupId || !newMessageText.trim()) return;
    const res = await fetch(`${API_BASE}/groups/${selectedGroupId}/messages`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ body: newMessageText.trim() }),
    });
    if (res.ok) {
      setNewMessageText("");
      const feedRes = await fetch(`${API_BASE}/groups/${selectedGroupId}/feed`, {
        headers: authHeaders(),
      });
      if (feedRes.ok) {
        const feed = await feedRes.json();
        setGroupMessages(feed.messages || []);
        setGroupMaterials(feed.materials || []);
      }
    }
  };

  const handlePayOnline = async (e) => {
    e.preventDefault();
    const amt = Number(paymentAmount);
    if (!amt || amt <= 0) return;
    const res = await fetch(`${API_BASE}/payments/online`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ amount: amt }),
    });
    const data = await res.json();
    if (res.ok) {
      alert(`${data.message} Ref: ${data.reference_code}`);
      setPaymentAmount("");
      await loadStudentPortalData();
    }
  };

  const speakText = (text) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = voiceLang;
    window.speechSynthesis.speak(utter);
  };

  const handleVoiceInput = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    const rec = new SpeechRec();
    rec.lang = voiceLang;
    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setChatInput(transcript);
    };
    rec.start();
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setSendingChat(true);
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ message: userMsg }),
      });
      const data = await res.json();
      const replyText = data.reply || data.error || "No reply.";
      setChatMessages((prev) => [...prev, { sender: "bot", text: replyText }]);
      speakText(replyText);
    } finally {
      setSendingChat(false);
    }
  };

  const handleUpdateRegistrationStatus = async (regId, status) => {
    const res = await fetch(`${API_BASE}/staff/registrations/${regId}/status`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadStaffPortalData();
    }
  };

  // =========================================================================
  // DEDICATED STUDENT LOGIN PAGE (የተማሪ መግቢያ ገጽ ለራሱ)
  // =========================================================================
  if (!token && loginPage === "student") {
    return (
      <div
        className="min-vh-100 d-flex align-items-center justify-content-center p-3"
        style={{
          background: "linear-gradient(135deg, #061224 0%, #0b223d 100%)",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        }}
      >
        <div
          className="card border-0 shadow-lg rounded-4 p-4 w-100"
          style={{
            maxWidth: 460,
            backgroundColor: "#07172e",
            border: "1px solid rgba(56, 189, 248, 0.28)",
            color: "#ffffff",
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="small fw-semibold text-info">
              {isAm
                ? "እንኳን ወደ እንጅባራ ዩንቨርስቲ በደህና መጡ"
                : "Welcome to Injibara University"}
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-info rounded-pill px-3"
              onClick={() => setLang(isAm ? "en" : "am")}
            >
              {isAm ? "English" : "አማርኛ"}
            </button>
          </div>

          <InjibaraLogo size={116} glowing={true} />

          <div className="text-center mb-3">
            <span className="badge bg-info text-dark fw-bold px-3 py-1 rounded-pill">
              {isAm ? "የተማሪ መግቢያ ገጽ" : "STUDENT LOGIN PAGE"}
            </span>
          </div>

          {authError && <div className="alert alert-danger py-2 small">{authError}</div>}

          <form onSubmit={handleStudentLogin}>
            <div className="mb-2">
              <label className="form-label small text-center d-block text-info fw-semibold">
                {isAm ? "የተማሪ መለያ ID" : "Student ID"}
              </label>
              <input
                type="text"
                className="form-control text-white border-secondary rounded-3"
                style={{ backgroundColor: "#0a1d37" }}
                value={studentIdInput}
                onChange={(e) => setStudentIdInput(e.target.value)}
                placeholder="INU1600702"
                required
              />
            </div>
            <div className="mb-2">
              <label className="form-label small text-center d-block text-info fw-semibold">
                {isAm ? "ሙሉ ስም" : "Full Name"}
              </label>
              <input
                type="text"
                className="form-control text-white border-secondary rounded-3"
                style={{ backgroundColor: "#0a1d37" }}
                value={fullNameInput}
                onChange={(e) => setFullNameInput(e.target.value)}
                placeholder="ABRHAM MINALE BELETE"
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label small text-center d-block text-info fw-semibold">
                {isAm ? "የይለፍ ቃል" : "Password"}
              </label>
              <input
                type="password"
                className="form-control text-white border-secondary rounded-3"
                style={{ backgroundColor: "#0a1d37" }}
                value={studentPassInput}
                onChange={(e) => setStudentPassInput(e.target.value)}
                placeholder="stud123"
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-info fw-bold w-100 py-2 rounded-3 mb-3"
              disabled={loadingAuth}
            >
              {loadingAuth
                ? isAm
                  ? "በመግባት ላይ..."
                  : "Signing in..."
                : isAm
                ? "ግባ"
                : "Login"}
            </button>
          </form>

          <div className="text-center pt-2 border-top border-secondary">
            <button
              type="button"
              className="btn btn-link text-info text-decoration-none small fw-semibold"
              onClick={() => {
                setAuthError("");
                setLoginPage("staff");
              }}
            >
              {isAm
                ? "አድሚን / ዲን / ሄድ / መምህር መግቢያ →"
                : "Admin / Dean / Head / Teacher Login →"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SEPARATE AUTHORITY / STAFF LOGIN PAGE
  // =========================================================================
  if (!token && loginPage === "staff") {
    return (
      <div
        className="min-vh-100 d-flex align-items-center justify-content-center p-3"
        style={{
          background: "linear-gradient(135deg, #061224 0%, #0b223d 100%)",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        }}
      >
        <div
          className="card border-0 shadow-lg rounded-4 p-4 w-100"
          style={{
            maxWidth: 460,
            backgroundColor: "#07172e",
            border: "1px solid rgba(56, 189, 248, 0.28)",
            color: "#ffffff",
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div className="small fw-semibold text-info">
              {isAm ? "የአመራር እና የሰራተኛ መግቢያ" : "Authority & Staff Login"}
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-info rounded-pill px-3"
              onClick={() => setLang(isAm ? "en" : "am")}
            >
              {isAm ? "English" : "አማርኛ"}
            </button>
          </div>

          <div className="d-flex justify-content-center my-2">
            <InjibaraLogo size={96} glowing={false} />
          </div>

          <div className="text-center mb-3">
            <span className="badge bg-warning text-dark fw-bold px-3 py-1 rounded-pill">
              {isAm ? "አድሚን / ዲን / ሄድ / መምህር" : "AUTHORITY PORTAL"}
            </span>
          </div>

          {authError && <div className="alert alert-danger py-2 small">{authError}</div>}

          <form onSubmit={handleStaffLogin}>
            <div className="mb-2">
              <label className="form-label small text-info fw-semibold">
                {isAm ? "ሚና (Role)" : "Role"}
              </label>
              <select
                className="form-select text-white border-secondary rounded-3"
                style={{ backgroundColor: "#0a1d37" }}
                value={staffRoleInput}
                onChange={(e) => setStaffRoleInput(e.target.value)}
              >
                <option value="admin">Admin (አድሚን)</option>
                <option value="dean">Dean (ዲን)</option>
                <option value="head">Department Head (የትምህርት ክፍል ኃላፊ)</option>
                <option value="teacher">Teacher (መምህር)</option>
                <option value="staff">Staff / Registrar (ሬጅስትራር)</option>
              </select>
            </div>
            <div className="mb-2">
              <label className="form-label small text-info fw-semibold">
                {isAm ? "Staff Code" : "Staff ID / Code"}
              </label>
              <input
                type="text"
                className="form-control text-white border-secondary rounded-3"
                style={{ backgroundColor: "#0a1d37" }}
                value={staffCodeInput}
                onChange={(e) => setStaffCodeInput(e.target.value)}
                placeholder="admin123"
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label small text-info fw-semibold">
                {isAm ? "የይለፍ ቃል" : "Password"}
              </label>
              <input
                type="password"
                className="form-control text-white border-secondary rounded-3"
                style={{ backgroundColor: "#0a1d37" }}
                value={staffPassInput}
                onChange={(e) => setStaffPassInput(e.target.value)}
                placeholder="admin123"
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-info fw-bold w-100 py-2 rounded-3 mb-3"
              disabled={loadingAuth}
            >
              {loadingAuth
                ? isAm
                  ? "በመግባት ላይ..."
                  : "Signing in..."
                : isAm
                ? "ግባ"
                : "Login"}
            </button>
          </form>

          <div className="text-center pt-2 border-top border-secondary">
            <button
              type="button"
              className="btn btn-link text-info text-decoration-none small fw-semibold"
              onClick={() => {
                setAuthError("");
                setLoginPage("student");
              }}
            >
              {isAm ? "← ወደ የተማሪ መግቢያ ገጽ ተመለስ" : "← Back to Student Login Page"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Staff / Authority Dashboard
  if (staffUser) {
    return (
      <div
        className="min-vh-100"
        style={{
          background: "linear-gradient(180deg, #f1f5f9 0%, #e2e8f0 100%)",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        }}
      >
        <nav
          className="navbar navbar-dark px-4 py-2 shadow-sm"
          style={{ background: "linear-gradient(90deg, #061224 0%, #0f294a 100%)" }}
        >
          <div className="d-flex align-items-center gap-2">
            <InjibaraLogo size={38} />
            <span className="navbar-brand fw-bold mb-0">
              Injibara University • {staffUser.role?.toUpperCase()}
            </span>
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <span className="badge bg-light text-dark">
              Students: {staffMetrics.total_students} • Courses: {staffMetrics.total_courses} •
              Grades Released: {staffMetrics.grades_sent_to_system}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-light"
              onClick={() => setLang(isAm ? "en" : "am")}
            >
              {isAm ? "English" : "አማርኛ"}
            </button>
            <button type="button" className="btn btn-sm btn-danger" onClick={handleLogout}>
              {isAm ? "ውጣ" : "Logout"}
            </button>
          </div>
        </nav>

        <StaffDashboard
          staffUser={staffUser}
          students={staffStudents}
          courses={courses}
          grades={staffGrades}
          registrations={staffRegistrations}
          lang={lang}
          onUpdateRegistration={handleUpdateRegistrationStatus}
          onRefresh={loadStaffPortalData}
        />
      </div>
    );
  }

  // Student Academic Hub
  return (
    <div
      className="min-vh-100 text-white"
      style={{
        background: "linear-gradient(135deg, #061224 0%, #0b223d 100%)",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      <div className="container py-4">
        <div
          className="card border-0 rounded-4 p-4 mb-4 shadow-lg"
          style={{
            backgroundColor: "#07172e",
            border: "1px solid rgba(56, 189, 248, 0.25)",
            color: "#ffffff",
          }}
        >
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <InjibaraLogo size={56} />
              <div>
                <span className="badge bg-info text-dark fw-bold mb-1">
                  {isAm ? "እንኳን ወደ እንጅባራ ዩንቨርስቲ በደህና መጡ" : "Welcome to Injibara University"}
                </span>
                <h3 className="fw-bold mb-1">
                  {isAm ? "የተማሪ አካዳሚክ ሃብ" : "Student Academic Hub"}
                </h3>
                <div className="small text-info">
                  {studentUser?.full_name} ({studentUser?.institution_student_id}) •{" "}
                  {studentUser?.institution_name || "Injibara University"} •{" "}
                  {isAm ? `ዓመት ${studentUser?.year_of_study}` : `Year ${studentUser?.year_of_study}`}
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              <button
                type="button"
                className="btn btn-sm btn-outline-light rounded-pill"
                onClick={() => setLang(isAm ? "en" : "am")}
              >
                {isAm ? "English" : "አማርኛ"}
              </button>
              <select
                className="form-select form-select-sm bg-dark text-white border-secondary rounded-pill"
                style={{ width: "auto" }}
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value)}
              >
                <option value="en-US">Voice: English</option>
                <option value="am-ET">Voice: አማርኛ</option>
              </select>
              <button
                type="button"
                className="btn btn-sm btn-outline-danger rounded-pill"
                onClick={handleLogout}
              >
                {isAm ? "ውጣ" : "Logout"}
              </button>
            </div>
          </div>
        </div>

        {directHeadNotice && (
          <div className="alert alert-danger rounded-4 p-3 mb-4 shadow-sm">
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
              <div>
                <h6 className="fw-bold mb-1">
                  {isAm
                    ? "በቀጥታ ወደ Department Head ተልከዋል (3+ 'F' Grade)"
                    : "Directed to Department Head (3+ 'F' Grades)"}
                </h6>
                <div className="small">
                  <strong>{isAm ? "Department Head:" : "Department Head:"}</strong>{" "}
                  {directHeadNotice.head_name} ({directHeadNotice.head_code}) —{" "}
                  {directHeadNotice.head_department}
                </div>
                {Array.isArray(directHeadNotice.f_courses) &&
                  directHeadNotice.f_courses.length > 0 && (
                    <div className="small mt-1">
                      <strong>{isAm ? "'F' ኮርሶች:" : "'F' Courses:"}</strong>{" "}
                      {directHeadNotice.f_courses
                        .map((fc) => `${fc.course_code} (${fc.score})`)
                        .join(", ")}
                    </div>
                  )}
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-dark"
                onClick={() => setDirectHeadNotice(null)}
              >
                {isAm ? "ዝጋ" : "Dismiss"}
              </button>
            </div>
          </div>
        )}

        <ul className="nav nav-pills mb-4 flex-wrap gap-2">
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link rounded-pill fw-semibold ${
                studentTab === "chat" ? "active bg-info text-dark" : "text-white border border-secondary"
              }`}
              onClick={() => setStudentTab("chat")}
            >
              {isAm ? "AI ረዳት (ድምጽ እና ጽሁፍ)" : "AI Chatbot (Voice & Text)"}
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link rounded-pill fw-semibold ${
                studentTab === "courses" ? "active bg-info text-dark" : "text-white border border-secondary"
              }`}
              onClick={() => {
                setStudentTab("courses");
                setRegFormBlockedInfo(null);
                setRegFormCourse(courses[0] || null);
                setRegFormOpen(true);
              }}
            >
              {isAm ? "የኮርስ ምዝገባ" : "Course Registration"}
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link rounded-pill fw-semibold ${
                studentTab === "results" ? "active bg-info text-dark" : "text-white border border-secondary"
              }`}
              onClick={() => setStudentTab("results")}
            >
              {isAm ? "ውጤት ይመልከቱ" : "View Grades/Results"}
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link rounded-pill fw-semibold ${
                studentTab === "pdfs" ? "active bg-info text-dark" : "text-white border border-secondary"
              }`}
              onClick={() => setStudentTab("pdfs")}
            >
              {isAm ? "PDF ሰነዶች" : "Find PDFs"}
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link rounded-pill fw-semibold ${
                studentTab === "exams" ? "active bg-info text-dark" : "text-white border border-secondary"
              }`}
              onClick={() => setStudentTab("exams")}
            >
              {isAm ? "ኦንላይን ፈተና" : "Online Exams"}
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link rounded-pill fw-semibold ${
                studentTab === "groups" ? "active bg-info text-dark" : "text-white border border-secondary"
              }`}
              onClick={() => setStudentTab("groups")}
            >
              {isAm ? "ቡድን እና ክፍያ" : "Groups & Payment"}
            </button>
          </li>
        </ul>

        {studentTab === "courses" && (
          <StudentCourseRegistrationFormModal
            isOpen={true}
            embedded={true}
            course={regFormCourse || courses[0] || null}
            student={studentUser}
            isAm={isAm}
            alreadyRegistered={isStudentAlreadyRegistered}
            existingRegistration={activeExistingRegistration}
            blockedInfo={regFormBlockedInfo}
            onClose={() => {
              setRegFormOpen(false);
              setRegFormBlockedInfo(null);
            }}
            onSubmitRegistrationForm={handleSubmitStudentRegistrationForm}
            onDirectToHead={handleDirectStudentToHead}
          />
        )}

        {studentTab === "results" && (
          <div
            className="card border-0 rounded-4 p-4 shadow"
            style={{ backgroundColor: "#0a1d37", color: "#ffffff" }}
          >
            <h5 className="fw-bold mb-3">
              {isAm ? "የተለቀቁ ውጤቶች" : "Released Grades & Results"}
            </h5>
            {!resultsData.released ? (
              <div className="alert alert-warning mb-0">
                {resultsData.message || "Grades are currently hidden until released."}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-dark table-bordered align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Course</th>
                      <th>Score</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultsData.results.map((r, idx) => (
                      <tr key={idx}>
                        <td>{r.code}</td>
                        <td>{r.title}</td>
                        <td>{r.score}</td>
                        <td>
                          <strong>{r.grade}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {studentTab === "pdfs" && (
          <div
            className="card border-0 rounded-4 p-4 shadow"
            style={{ backgroundColor: "#0a1d37", color: "#ffffff" }}
          >
            <h5 className="fw-bold mb-3">{isAm ? "PDF ሰነዶችን ፈልግ" : "Find PDF Documents"}</h5>
            <input
              type="text"
              className="form-control bg-dark text-white border-secondary mb-3"
              placeholder={isAm ? "በርዕስ ፈልግ..." : "Search by document title..."}
              value={pdfQuery}
              onChange={(e) => setPdfQuery(e.target.value)}
            />
            <div className="list-group">
              {pdfs.map((p) => (
                <div
                  key={p.doc_id}
                  className="list-group-item bg-dark text-white border-secondary d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-bold">{p.title}</div>
                    <small className="text-info">{p.doc_type}</small>
                  </div>
                  {p.file_path && (
                    <a
                      href={`http://localhost:5000${p.file_path}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-outline-info"
                    >
                      Open
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {studentTab === "exams" && (
          <div
            className="card border-0 rounded-4 p-4 shadow"
            style={{ backgroundColor: "#0a1d37", color: "#ffffff" }}
          >
            <h5 className="fw-bold mb-3">{isAm ? "ኦንላይን ፈተናዎች" : "Online Exams"}</h5>
            {!activeExam ? (
              <>
                <div className="row g-3 mb-4">
                  {exams.map((ex) => (
                    <div key={ex.exam_id} className="col-md-6">
                      <div className="p-3 rounded-3 bg-dark border border-secondary">
                        <div className="fw-bold">{ex.title}</div>
                        <div className="small text-info mb-2">
                          {ex.code} • {ex.duration_minutes} mins
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-info fw-bold"
                          onClick={() => handleStartExam(ex)}
                        >
                          {isAm ? "ፈተና ጀምር" : "Start Exam"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <h6 className="fw-bold">{isAm ? "ያለፉ ሙከራዎች" : "My Attempts"}</h6>
                <div className="table-responsive">
                  <table className="table table-dark table-bordered table-sm mb-0">
                    <thead>
                      <tr>
                        <th>Exam</th>
                        <th>Score (%)</th>
                        <th>Submitted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myAttempts.map((att) => (
                        <tr key={att.attempt_id}>
                          <td>{att.exam_title}</td>
                          <td>{att.score_obtained}</td>
                          <td>{new Date(att.submitted_at).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h6 className="fw-bold mb-0">{activeExam.title}</h6>
                    <small className="text-warning">Tab/Focus Switches: {violationCount}</small>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-light"
                    onClick={() => setActiveExam(null)}
                  >
                    Exit
                  </button>
                </div>

                {examQuestions.map((q, idx) => (
                  <div
                    key={q.question_id}
                    className="p-3 rounded-3 bg-dark border border-secondary mb-3"
                  >
                    <div className="fw-bold mb-2">
                      {idx + 1}. {q.prompt}
                    </div>
                    {["A", "B", "C", "D"].map((opt) => {
                      const label = q[`option_${opt.toLowerCase()}`];
                      return (
                        <label key={opt} className="d-block small mb-1">
                          <input
                            type="radio"
                            name={`q_${q.question_id}`}
                            className="form-check-input me-2"
                            checked={examAnswers[q.question_id] === opt}
                            onChange={() =>
                              setExamAnswers((prev) => ({ ...prev, [q.question_id]: opt }))
                            }
                          />
                          {opt}. {label}
                        </label>
                      );
                    })}
                  </div>
                ))}

                {!examResult ? (
                  <button type="button" className="btn btn-success fw-bold" onClick={handleSubmitExam}>
                    {isAm ? "ፈተና አስገባ" : "Submit Exam"}
                  </button>
                ) : (
                  <div className="alert alert-info mt-3">
                    <strong>Score:</strong> {Number(examResult.score).toFixed(1)}% ({examResult.correct}/
                    {examResult.total}) — {examResult.integrity_note}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {studentTab === "groups" && (
          <div className="row g-4">
            <div className="col-lg-7">
              <div
                className="card border-0 rounded-4 p-4 shadow"
                style={{ backgroundColor: "#0a1d37", color: "#ffffff" }}
              >
                <h5 className="fw-bold mb-3">
                  {isAm
                    ? "የጥናት ቡድን እና Department Head ግንኙነት"
                    : "Study Groups & Head Consultation"}
                </h5>

                <form onSubmit={handleCreateGroup} className="row g-2 mb-3">
                  <div className="col-md-5">
                    <input
                      type="text"
                      className="form-control form-control-sm bg-dark text-white border-secondary"
                      placeholder="Group name"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                    />
                  </div>
                  <div className="col-md-4">
                    <input
                      type="text"
                      className="form-control form-control-sm bg-dark text-white border-secondary"
                      placeholder="Topic"
                      value={newGroupTopic}
                      onChange={(e) => setNewGroupTopic(e.target.value)}
                    />
                  </div>
                  <div className="col-md-3">
                    <button type="submit" className="btn btn-sm btn-info fw-bold w-100">
                      Create
                    </button>
                  </div>
                </form>

                <div className="d-flex gap-2 flex-wrap mb-3">
                  {groups.map((g) => (
                    <button
                      key={g.group_id}
                      type="button"
                      className={`btn btn-sm rounded-pill ${
                        Number(selectedGroupId) === Number(g.group_id)
                          ? "btn-info text-dark fw-bold"
                          : "btn-outline-light"
                      }`}
                      onClick={() => setSelectedGroupId(g.group_id)}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>

                <div
                  className="p-3 rounded-3 bg-dark border border-secondary mb-3"
                  style={{ maxHeight: 260, overflowY: "auto" }}
                >
                  {groupMessages.map((m) => (
                    <div key={m.message_id} className="mb-2 small">
                      <strong className="text-info">{m.sender_name || m.full_name}:</strong> {m.body}
                    </div>
                  ))}
                  {groupMaterials.length > 0 && (
                    <div className="mt-2 pt-2 border-top border-secondary small">
                      <strong>Shared Materials:</strong>{" "}
                      {groupMaterials.map((mat) => mat.title).join(", ")}
                    </div>
                  )}
                </div>

                <form onSubmit={handleSendGroupMessage} className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-white border-secondary"
                    placeholder={
                      isAm ? "መልዕክት ይጻፉ..." : "Write a message to group / Department Head..."
                    }
                    value={newMessageText}
                    onChange={(e) => setNewMessageText(e.target.value)}
                  />
                  <button type="submit" className="btn btn-sm btn-primary fw-bold">
                    Send
                  </button>
                </form>
              </div>
            </div>

            <div className="col-lg-5">
              <div
                className="card border-0 rounded-4 p-4 shadow"
                style={{ backgroundColor: "#0a1d37", color: "#ffffff" }}
              >
                <h5 className="fw-bold mb-3">{isAm ? "ኦንላይን ክፍያ" : "Online Payment"}</h5>
                <form onSubmit={handlePayOnline} className="d-flex gap-2 mb-3">
                  <input
                    type="number"
                    step="0.01"
                    className="form-control form-control-sm bg-dark text-white border-secondary"
                    placeholder="Amount (ETB)"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn btn-sm btn-success fw-bold">
                    Pay
                  </button>
                </form>

                <div className="list-group">
                  {myPayments.map((pay) => (
                    <div
                      key={pay.payment_id}
                      className="list-group-item bg-dark text-white border-secondary small d-flex justify-content-between"
                    >
                      <span>
                        {pay.amount} ETB ({pay.status})
                      </span>
                      <span className="text-info">{pay.reference_code}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {studentTab === "chat" && (
          <div
            className="card border-0 rounded-4 p-4 shadow"
            style={{ backgroundColor: "#0a1d37", color: "#ffffff" }}
          >
            <h5 className="fw-bold mb-3">
              {isAm ? "የግቢ AI ረዳት (ድምጽ እና ጽሁፍ)" : "Campus AI Assistant (Voice & Text)"}
            </h5>
            <div
              className="p-3 rounded-3 bg-dark border border-secondary mb-3"
              style={{ maxHeight: 340, overflowY: "auto" }}
            >
              {chatMessages.map((m, i) => (
                <div key={i} className="mb-3 small">
                  <strong className={m.sender === "user" ? "text-warning" : "text-info"}>
                    {m.sender === "user" ? (isAm ? "እርስዎ" : "You") : "Campus AI"}:
                  </strong>
                  <div style={{ whiteSpace: "pre-line" }}>{m.text}</div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-warning"
                onClick={handleVoiceInput}
              >
                Mic
              </button>
              <input
                type="text"
                className="form-control form-control-sm bg-dark text-white border-secondary"
                placeholder={
                  isAm
                    ? "ስለ ካፌ፣ በር፣ ላይብራሪ፣ ምዝገባ ይጠይቁ..."
                    : "Ask about cafe, gates, library, registration..."
                }
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button type="submit" className="btn btn-sm btn-info fw-bold" disabled={sendingChat}>
                {sendingChat ? "..." : isAm ? "ላክ" : "Send"}
              </button>
            </form>
          </div>
        )}
      </div>

      {regFormOpen && studentTab !== "courses" && (
        <StudentCourseRegistrationFormModal
          isOpen={true}
          course={regFormCourse || courses[0] || null}
          student={studentUser}
          isAm={isAm}
          alreadyRegistered={isStudentAlreadyRegistered}
          existingRegistration={activeExistingRegistration}
          blockedInfo={regFormBlockedInfo}
          onClose={() => {
            setRegFormOpen(false);
            setRegFormBlockedInfo(null);
          }}
          onSubmitRegistrationForm={handleSubmitStudentRegistrationForm}
          onDirectToHead={handleDirectStudentToHead}
        />
      )}
    </div>
  );
}