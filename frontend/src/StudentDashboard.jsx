import React, { useCallback, useEffect, useState, useRef } from "react";
import CampusAiAssistant from "./CampusAiAssistant.jsx";
import { apiFetch } from "./api";

<div className="card bg-dark text-light border-secondary p-4 shadow-sm">
  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 border-bottom border-secondary pb-3 mb-4">
    <div>
      <h5 className="text-info fw-bold mb-1">
        {isAm ? "?????? ?????? ???? ?????? ?? ??? ???? ???" : "Injibara University Course Registration & Cost Sharing Form"}
      </h5>
      <small className="text-secondary">
        {isAm ? "???? ????? ????? ??? ?? ??? ???? ?????" : "Please fill out your details accurately and upload your passport-size photo."}
      </small>
    </div>

    <div className="text-center">
      <div
        style={{
          width: "110px",
          height: "130px",
          border: "2px dashed #38bdf8",
          borderRadius: "8px",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f172a",
          margin: "0 auto 8px auto"
        }}
      >
        {regPhoto ? (
          <img
            src={regPhoto}
            alt="Student"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <span className="small text-secondary px-2">
            {"?? (Photo)"}
          </span>
        )}
      </div>
      <label className="btn btn-sm btn-outline-info mb-0" style={{ cursor: "pointer" }}>
        {isAm ? "?? ????" : "Upload Photo"}
        <input
          type="file"
          accept="image/*"
          onChange={handleRegPhotoChange}
          style={{ display: "none" }}
        />
      </label>
    </div>
  </div>

  <form
    onSubmit={(e) => {
      e.preventDefault();
      setRegSubmitted(true);
    }}
  >
    <div className="row g-3">
      <div className="col-md-6">
        <label className="form-label small">{isAm ? "1. ?? ?? (??? ???)" : "1. Full Name (including grandfather's name)"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.fullName}
          onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
          required
        />
      </div>
      <div className="col-md-3">
        <label className="form-label small">{isAm ? "?????? ??? (ID No.)" : "Identity No. (ID No.)"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.identityNo}
          onChange={(e) => setRegForm({ ...regForm, identityNo: e.target.value })}
          required
        />
      </div>
      <div className="col-md-3">
        <label className="form-label small">{isAm ? "2. ?? (Sex)" : "2. Sex"}</label>
        <select
          className="form-select form-select-sm bg-dark text-light border-secondary"
          value={regForm.sex}
          onChange={(e) => setRegForm({ ...regForm, sex: e.target.value })}
        >
          <option value="Male">{isAm ? "??? (Male)" : "Male"}</option>
          <option value="Female">{isAm ? "?? (Female)" : "Female"}</option>
        </select>
      </div>

      <div className="col-md-3">
        <label className="form-label small">{isAm ? "???? (Nationality)" : "Nationality"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.nationality}
          onChange={(e) => setRegForm({ ...regForm, nationality: e.target.value })}
        />
      </div>
      <div className="col-md-3">
        <label className="form-label small">{isAm ? "3. ????? ??/??/?.?" : "3. Date of Birth (D/M/Y)"}</label>
        <div className="d-flex gap-1">
          <input
            type="text"
            placeholder="DD"
            className="form-control form-control-sm bg-dark text-light border-secondary"
            value={regForm.dobDay}
            onChange={(e) => setRegForm({ ...regForm, dobDay: e.target.value })}
          />
          <input
            type="text"
            placeholder="MM"
            className="form-control form-control-sm bg-dark text-light border-secondary"
            value={regForm.dobMonth}
            onChange={(e) => setRegForm({ ...regForm, dobMonth: e.target.value })}
          />
          <input
            type="text"
            placeholder="YYYY"
            className="form-control form-control-sm bg-dark text-light border-secondary"
            value={regForm.dobYear}
            onChange={(e) => setRegForm({ ...regForm, dobYear: e.target.value })}
          />
        </div>
      </div>
      <div className="col-md-6">
        <label className="form-label small">{isAm ? "4. ???? / ???? ?? ??" : "4. Mother's / Adopter's Full Name"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.motherFullName}
          onChange={(e) => setRegForm({ ...regForm, motherFullName: e.target.value })}
        />
      </div>

      <div className="col-md-3">
        <label className="form-label small">{isAm ? "??? (Region)" : "Region"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.region}
          onChange={(e) => setRegForm({ ...regForm, region: e.target.value })}
        />
      </div>
      <div className="col-md-3">
        <label className="form-label small">{isAm ? "?? (Zone)" : "Zone"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.zone}
          onChange={(e) => setRegForm({ ...regForm, zone: e.target.value })}
        />
      </div>
      <div className="col-md-3">
        <label className="form-label small">{isAm ? "??? (Woreda)" : "Woreda"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.woreda}
          onChange={(e) => setRegForm({ ...regForm, woreda: e.target.value })}
        />
      </div>
      <div className="col-md-3">
        <label className="form-label small">{isAm ? "??? (Kebele)" : "Kebele"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.kebele}
          onChange={(e) => setRegForm({ ...regForm, kebele: e.target.value })}
        />
      </div>

      <div className="col-md-4">
        <label className="form-label small">{isAm ? "??? (City/Town)" : "City/Town"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.cityTown}
          onChange={(e) => setRegForm({ ...regForm, cityTown: e.target.value })}
        />
      </div>
      <div className="col-md-4">
        <label className="form-label small">{isAm ? "??? ??? (Phone No.)" : "Phone No."}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.phoneNo}
          onChange={(e) => setRegForm({ ...regForm, phoneNo: e.target.value })}
        />
      </div>
      <div className="col-md-4">
        <label className="form-label small">{isAm ? "5. ???? ?/?? ??" : "5. Preparatory School Name"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.preparatorySchool}
          onChange={(e) => setRegForm({ ...regForm, preparatorySchool: e.target.value })}
        />
      </div>

      <div className="col-md-4">
        <label className="form-label small">{isAm ? "6. ??? / ????" : "6. Faculty / College"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.collegeFaculty}
          onChange={(e) => setRegForm({ ...regForm, collegeFaculty: e.target.value })}
        />
      </div>
      <div className="col-md-4">
        <label className="form-label small">{isAm ? "?????? ??? (Department)" : "Department"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.department}
          onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
        />
      </div>
      <div className="col-md-2">
        <label className="form-label small">{isAm ? "??? (Year)" : "Year"}</label>
        <select
          className="form-select form-select-sm bg-dark text-light border-secondary"
          value={regForm.studyYear}
          onChange={(e) => setRegForm({ ...regForm, studyYear: e.target.value })}
        >
          <option value="1">I (1)</option>
          <option value="2">II (2)</option>
          <option value="3">III (3)</option>
          <option value="4">IV (4)</option>
          <option value="5">V (5)</option>
        </select>
      </div>
      <div className="col-md-2">
        <label className="form-label small">{isAm ? "????? (Semester)" : "Semester"}</label>
        <select
          className="form-select form-select-sm bg-dark text-light border-secondary"
          value={regForm.semester}
          onChange={(e) => setRegForm({ ...regForm, semester: e.target.value })}
        >
          <option value="1">I</option>
          <option value="2">II</option>
        </select>
      </div>

      <div className="col-md-4">
        <label className="form-label small">{isAm ? "9. ??????? ???? (Service Mode)" : "9. Service Demand Mode"}</label>
        <select
          className="form-select form-select-sm bg-dark text-light border-secondary"
          value={regForm.servicePaymentMode}
          onChange={(e) => setRegForm({ ...regForm, servicePaymentMode: e.target.value })}
        >
          <option value="In kind">{isAm ? "????? ?????? (In kind)" : "In kind"}</option>
          <option value="In cash">{isAm ? "??? ?? (In cash)" : "In cash"}</option>
        </select>
      </div>
      <div className="col-md-4">
        <label className="form-label small">{isAm ? "?????? ?????? (Service Type)" : "Service Type"}</label>
        <select
          className="form-select form-select-sm bg-dark text-light border-secondary"
          value={regForm.serviceChoice}
          onChange={(e) => setRegForm({ ...regForm, serviceChoice: e.target.value })}
        >
          <option value="Food only">{isAm ? "???? ?? (Food only)" : "Food only"}</option>
          <option value="Boarding only">{isAm ? "???? ?? (Boarding only)" : "Boarding only"}</option>
          <option value="Food and Boarding">{isAm ? "????? ???? (Food and Boarding)" : "Food and Boarding"}</option>
        </select>
      </div>
      <div className="col-md-4">
        <label className="form-label small">{isAm ? "????? ?? (Advisor Name)" : "Advisor Name"}</label>
        <input
          type="text"
          className="form-control form-control-sm bg-dark text-light border-secondary"
          value={regForm.advisorName}
          onChange={(e) => setRegForm({ ...regForm, advisorName: e.target.value })}
        />
      </div>
    </div>

    <div className="mt-4">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="text-info mb-0">
          {isAm ? "?????? ???? ????? (Courses to Register)" : "Courses to Register"}
        </h6>
        <button
          type="button"
          className="btn btn-sm btn-outline-info"
          onClick={addRegCourseRow}
        >
          {isAm ? "+ ??? ???" : "+ Add Course Row"}
        </button>
      </div>
      <div className="table-responsive">
        <table className="table table-dark table-bordered table-sm align-middle">
          <thead>
            <tr>
              <th>{isAm ? "???? ??? (Course Title)" : "Course Title"}</th>
              <th>{isAm ? "?? (Code)" : "Course Code"}</th>
              <th>CP</th>
              <th>Lec</th>
              <th>Lab</th>
              <th>Tut</th>
              <th>{isAm ? "??? (Category)" : "Category"}</th>
            </tr>
          </thead>
          <tbody>
            {regForm.courses.map((c, i) => (
              <tr key={i}>
                <td>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={c.title}
                    onChange={(e) => updateRegCourse(i, "title", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={c.code}
                    onChange={(e) => updateRegCourse(i, "code", e.target.value)}
                  />
                </td>
                <td style={{ width: "65px" }}>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={c.cp}
                    onChange={(e) => updateRegCourse(i, "cp", e.target.value)}
                  />
                </td>
                <td style={{ width: "65px" }}>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={c.lec}
                    onChange={(e) => updateRegCourse(i, "lec", e.target.value)}
                  />
                </td>
                <td style={{ width: "65px" }}>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={c.lab}
                    onChange={(e) => updateRegCourse(i, "lab", e.target.value)}
                  />
                </td>
                <td style={{ width: "65px" }}>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={c.tut}
                    onChange={(e) => updateRegCourse(i, "tut", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={c.category}
                    onChange={(e) => updateRegCourse(i, "category", e.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div className="mt-3 d-flex align-items-center gap-3">
      <button type="submit" className="btn btn-info fw-semibold px-4">
        {isAm ? "???? ???? (Submit Registration Form)" : "Submit Registration Form"}
      </button>
      {regSubmitted && (
        <span className="text-success small fw-semibold">
          {isAm ? "???? ?????? ?? ??? ???? ???? ???? ??? ???????" : "Your registration and cost-sharing form has been submitted successfully."}
        </span>
      )}
    </div>
  </form>
</div>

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

  const [regPhoto, setRegPhoto] = React.useState("");
  const [regSubmitted, setRegSubmitted] = React.useState(false);
  const [regForm, setRegForm] = React.useState({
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

  const isAm = lang === "am";

  const [tab, setTab] = useState("courses");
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

  async function registerCourse(courseId) {
    setMsg("");
    setErr("");
    if (isYear1Sem1) {
      setErr(
        isAm
          ? "የ1ኛ ዓመት 1ኛ ሴሚስተር ተማሪዎች በዚህ ቅጽ መመዝገብ አይችሉም።"
          : "Year 1 Semester 1 students cannot register through this form."
      );
      return;
    }
    if (hasThreeOrMoreF) {
      setErr(
        isAm
          ? `3 ወይም ከዚያ በላይ 'F' ውጤት (${fCount} 'F') ስላለዎት መመዝገብ አይችሉም።`
          : `Registration is blocked due to 3 or more 'F' grades (${fCount} 'F').`
      );
      return;
    }
    try {
      const res = await apiFetch("/api/courses/register", {
        method: "POST",
        body: JSON.stringify({ course_id: courseId }),
      });
      setMsg(res.message || (isAm ? "ምዝገባ ተሳክቷል።" : "Registration submitted."));
      await loadAll();
    } catch (e) {
      setErr(e.message || (isAm ? "ምዝገባ አልተሳካም።" : "Registration failed."));
    }
  }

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

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {onOpenRegistrarForm && (
            <button
              type="button"
              onClick={() => onOpenRegistrarForm(courses)}
              style={primaryBtn}
            >
              {isAm ? "የምዝገባ ቅጽ ክፈት" : "Open Registration Form"}
            </button>
)}
          
        </div>
      </header>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <button type="button" onClick={() => setTab("courses")} style={tabBtn(tab === "courses")}>
          {isAm ? "የኮርስ ምዝገባ" : "Course Registration"}
        </button>
        <button type="button" onClick={() => setTab("results")} style={tabBtn(tab === "results")}>
          {isAm ? "ውጤት ይመልከቱ" : "View Results"}
        </button>
        <button type="button" onClick={() => setTab("exams")} style={tabBtn(tab === "exams")}>
          {isAm ? "ኦንላይን ፈተና" : "Online Exams"}
        </button>
        <button type="button" onClick={() => setTab("ai")} style={tabBtn(tab === "ai")}>
          {isAm ? "AI ረዳት" : "Campus AI"}
        </button>
        <button type="button" onClick={() => setTab("password")} style={tabBtn(tab === "password")}>
          {isAm ? "የይለፍ ቃል ቀይር" : "Change Password"}
        </button>
      </div>


          


          <div className="card bg-dark text-light border-secondary p-4 shadow-sm">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 border-bottom border-secondary pb-3 mb-4">
              <div>
                <h5 className="text-info fw-bold mb-1">
                  {isAm
                    ? "?????? ?????? ???? ?????? ?? ??? ???? ???"
                    : "Injibara University Course Registration & Cost Sharing Form"}
                </h5>
                <small className="text-secondary">
                  {isAm
                    ? "???? ????? ????? ??? ?? ??? ???? ?????"
                    : "Please fill out your details accurately and upload your passport-size photo."}
                </small>
              </div>

              <div className="text-center">
                <div
                  style={{
                    width: "110px",
                    height: "130px",
                    border: "2px dashed #38bdf8",
                    borderRadius: "8px",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#0f172a",
                    margin: "0 auto 8px auto"
                  }}
                >
                  {regPhoto ? (
                    <img
                      src={regPhoto}
                      alt="Student"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <span className="small text-secondary px-2">
                      {isAm ? "?? (Photo)" : "Photo"}
                    </span>
                  )}
                </div>
                <label className="btn btn-sm btn-outline-info mb-0" style={{ cursor: "pointer" }}>
                  {isAm ? "?? ????" : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleRegPhotoChange}
                    style={{ display: "none" }}
                  />
                </label>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setRegSubmitted(true);
              }}
            >
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small">{isAm ? "1. ?? ?? (??? ???)" : "1. Full Name (including grandfather's name)"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.fullName}
                    onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">{isAm ? "?????? ??? (ID No.)" : "Identity No. (ID No.)"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.identityNo}
                    onChange={(e) => setRegForm({ ...regForm, identityNo: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">{isAm ? "2. ?? (Sex)" : "2. Sex"}</label>
                  <select
                    className="form-select form-select-sm bg-dark text-light border-secondary"
                    value={regForm.sex}
                    onChange={(e) => setRegForm({ ...regForm, sex: e.target.value })}
                  >
                    <option value="Male">{isAm ? "??? (Male)" : "Male"}</option>
                    <option value="Female">{isAm ? "?? (Female)" : "Female"}</option>
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label small">{isAm ? "???? (Nationality)" : "Nationality"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.nationality}
                    onChange={(e) => setRegForm({ ...regForm, nationality: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">{isAm ? "3. ????? ??/??/?.?" : "3. Date of Birth (D/M/Y)"}</label>
                  <div className="d-flex gap-1">
                    <input
                      type="text"
                      placeholder="DD"
                      className="form-control form-control-sm bg-dark text-light border-secondary"
                      value={regForm.dobDay}
                      onChange={(e) => setRegForm({ ...regForm, dobDay: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="MM"
                      className="form-control form-control-sm bg-dark text-light border-secondary"
                      value={regForm.dobMonth}
                      onChange={(e) => setRegForm({ ...regForm, dobMonth: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="YYYY"
                      className="form-control form-control-sm bg-dark text-light border-secondary"
                      value={regForm.dobYear}
                      onChange={(e) => setRegForm({ ...regForm, dobYear: e.target.value })}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label small">{isAm ? "4. ???? / ???? ?? ??" : "4. Mother's / Adopter's Full Name"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.motherFullName}
                    onChange={(e) => setRegForm({ ...regForm, motherFullName: e.target.value })}
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label small">{isAm ? "??? (Region)" : "Region"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.region}
                    onChange={(e) => setRegForm({ ...regForm, region: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">{isAm ? "?? (Zone)" : "Zone"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.zone}
                    onChange={(e) => setRegForm({ ...regForm, zone: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">{isAm ? "??? (Woreda)" : "Woreda"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.woreda}
                    onChange={(e) => setRegForm({ ...regForm, woreda: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">{isAm ? "??? (Kebele)" : "Kebele"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.kebele}
                    onChange={(e) => setRegForm({ ...regForm, kebele: e.target.value })}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small">{isAm ? "??? (City/Town)" : "City/Town"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.cityTown}
                    onChange={(e) => setRegForm({ ...regForm, cityTown: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small">{isAm ? "??? ??? (Phone No.)" : "Phone No."}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.phoneNo}
                    onChange={(e) => setRegForm({ ...regForm, phoneNo: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small">{isAm ? "5. ???? ?/?? ??" : "5. Preparatory School Name"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.preparatorySchool}
                    onChange={(e) => setRegForm({ ...regForm, preparatorySchool: e.target.value })}
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small">{isAm ? "6. ??? / ????" : "6. Faculty / College"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.collegeFaculty}
                    onChange={(e) => setRegForm({ ...regForm, collegeFaculty: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small">{isAm ? "?????? ??? (Department)" : "Department"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.department}
                    onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label small">{isAm ? "??? (Year)" : "Year"}</label>
                  <select
                    className="form-select form-select-sm bg-dark text-light border-secondary"
                    value={regForm.studyYear}
                    onChange={(e) => setRegForm({ ...regForm, studyYear: e.target.value })}
                  >
                    <option value="1">I (1)</option>
                    <option value="2">II (2)</option>
                    <option value="3">III (3)</option>
                    <option value="4">IV (4)</option>
                    <option value="5">V (5)</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label small">{isAm ? "?????" : "Semester"}</label>
                  <select
                    className="form-select form-select-sm bg-dark text-light border-secondary"
                    value={regForm.semester}
                    onChange={(e) => setRegForm({ ...regForm, semester: e.target.value })}
                  >
                    <option value="1">I</option>
                    <option value="2">II</option>
                  </select>
                </div>

                <div className="col-md-4">
                  <label className="form-label small">{isAm ? "??????? ???? (Service Mode)" : "9. Service Demand Mode"}</label>
                  <select
                    className="form-select form-select-sm bg-dark text-light border-secondary"
                    value={regForm.servicePaymentMode}
                    onChange={(e) => setRegForm({ ...regForm, servicePaymentMode: e.target.value })}
                  >
                    <option value="In kind">{isAm ? "????? ?????? (In kind)" : "In kind"}</option>
                    <option value="In cash">{isAm ? "??? ?? (In cash)" : "In cash"}</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small">{isAm ? "?????? ??????" : "Service Type"}</label>
                  <select
                    className="form-select form-select-sm bg-dark text-light border-secondary"
                    value={regForm.serviceChoice}
                    onChange={(e) => setRegForm({ ...regForm, serviceChoice: e.target.value })}
                  >
                    <option value="Food only">{isAm ? "???? ?? (Food only)" : "Food only"}</option>
                    <option value="Boarding only">{isAm ? "???? ?? (Boarding only)" : "Boarding only"}</option>
                    <option value="Food and Boarding">{isAm ? "????? ???? (Food and Boarding)" : "Food and Boarding"}</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small">{isAm ? "????? ?? (Advisor Name)" : "Advisor Name"}</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-dark text-light border-secondary"
                    value={regForm.advisorName}
                    onChange={(e) => setRegForm({ ...regForm, advisorName: e.target.value })}
                  />
                </div>
              </div>

              <div className="mt-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="text-info mb-0">
                    {isAm ? "?????? ???? ????? (Courses to Register)" : "Courses to Register"}
                  </h6>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-info"
                    onClick={addRegCourseRow}
                  >
                    {isAm ? "+ ??? ???" : "+ Add Course Row"}
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="table table-dark table-bordered table-sm align-middle">
                    <thead>
                      <tr>
                        <th>{isAm ? "???? ??? (Course Title)" : "Course Title"}</th>
                        <th>{isAm ? "?? (Code)" : "Course Code"}</th>
                        <th>CP</th>
                        <th>Lec</th>
                        <th>Lab</th>
                        <th>Tut</th>
                        <th>{isAm ? "??? (Category)" : "Category"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {regForm.courses.map((c, i) => (
                        <tr key={i}>
                          <td>
                            <input
                              type="text"
                              className="form-control form-control-sm bg-dark text-light border-secondary"
                              value={c.title}
                              onChange={(e) => updateRegCourse(i, "title", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              className="form-control form-control-sm bg-dark text-light border-secondary"
                              value={c.code}
                              onChange={(e) => updateRegCourse(i, "code", e.target.value)}
                            />
                          </td>
                          <td style={{ width: "65px" }}>
                            <input
                              type="text"
                              className="form-control form-control-sm bg-dark text-light border-secondary"
                              value={c.cp}
                              onChange={(e) => updateRegCourse(i, "cp", e.target.value)}
                            />
                          </td>
                          <td style={{ width: "65px" }}>
                            <input
                              type="text"
                              className="form-control form-control-sm bg-dark text-light border-secondary"
                              value={c.lec}
                              onChange={(e) => updateRegCourse(i, "lec", e.target.value)}
                            />
                          </td>
                          <td style={{ width: "65px" }}>
                            <input
                              type="text"
                              className="form-control form-control-sm bg-dark text-light border-secondary"
                              value={c.lab}
                              onChange={(e) => updateRegCourse(i, "lab", e.target.value)}
                            />
                          </td>
                          <td style={{ width: "65px" }}>
                            <input
                              type="text"
                              className="form-control form-control-sm bg-dark text-light border-secondary"
                              value={c.tut}
                              onChange={(e) => updateRegCourse(i, "tut", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              className="form-control form-control-sm bg-dark text-light border-secondary"
                              value={c.category}
                              onChange={(e) => updateRegCourse(i, "category", e.target.value)}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-3 d-flex align-items-center gap-3">
                <button type="submit" className="btn btn-info fw-semibold px-4">
                  {isAm ? "???? ???? (Submit Registration Form)" : "Submit Registration Form"}
                </button>
                {regSubmitted && (
                  <span className="text-success small fw-semibold">
                    {isAm
                      ? "???? ?????? ?? ??? ???? ???? ???? ??? ???????"
                      : "Your registration and cost-sharing form has been submitted successfully."}
                  </span>
                )}
              </div>
            </form>
          </div>


      {tab === "courses" && (
        <div style={cardStyle}>
          <h3 style={sectionHeading}>
            {isAm ? "የሚሰጡ ኮርሶች እና ምዝገባ" : "Available Courses & Registration"}
          </h3>
          {courses.length === 0 ? (
            <p style={mutedStyle}>
              {isAm ? "በአሁኑ ጊዜ የተመዘገበ ኮርስ የለም።" : "No courses available right now."}
            </p>
          ) : (
            courses.map((c) => {
              const reg = registrations.find(
                (r) => Number(r.course_id) === Number(c.course_id)
              );
              return (
                <div key={c.course_id} style={courseRowStyle}>
                  <div>
                    <strong style={{ color: "#fff" }}>{c.code}</strong> - {c.title} (
                    {c.credit_hours} Cr.Hr)
                    {c.assigned_teacher_name ? (
                      <span style={{ color: "#94a3b8" }}>
                        {" "}
                        • Instructor: {c.assigned_teacher_name}
                      </span>
                    ) : null}
                  </div>
                  {reg ? (
                    <span style={statusPillStyle}>
                      {isAm ? "ተመዝግቧል" : "Registered"} ({reg.status})
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isYear1Sem1 || hasThreeOrMoreF}
                      onClick={() => registerCourse(c.course_id)}
                      style={
                        isYear1Sem1 || hasThreeOrMoreF ? disabledBtn : goldBtn
                      }
                    >
                      {isAm ? "ተመዝገብ" : "Register"}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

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
                    <button type="button" onClick={() => startExam(ex.exam_id)} style={primaryBtn}>
                      {isAm ? "ፈተና ጀምር" : "Start Exam"}
                    </button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div style={subBoxStyle}>
              <h3 style={sectionHeading}>
                {activeExam.title} (Screen Exits: {tabExits}/3)
              </h3>
              {(activeExam.questions || []).map((q, qIdx) => {
                const keyIdx = q.index ?? qIdx;
                return (
                  <div key={keyIdx} style={{ marginBottom: 14 }}>
                    <p style={{ color: "#f8fafc", marginBottom: 6 }}>
                      {keyIdx + 1}. {q.prompt}
                    </p>
                    {q.type === "blank" ? (
                      <input
                        value={answers[keyIdx] || ""}
                        onChange={(e) =>
                          setAnswers({ ...answers, [keyIdx]: e.target.value })
                        }
                        style={{ ...inputStyle, maxWidth: 360 }}
                      />
                    ) : (
                      ["A", "B", "C", "D"].map((opt) => (
                        <label
                          key={opt}
                          style={{
                            display: "block",
                            marginBottom: 4,
                            color: "#e2e8f0",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="radio"
                            name={`q_${keyIdx}`}
                            checked={answers[keyIdx] === opt}
                            onChange={() =>
                              setAnswers({ ...answers, [keyIdx]: opt })
                            }
                          />{" "}
                          {opt}. {q[`option_${opt.toLowerCase()}`]}
                        </label>
                      ))
                    )}
                  </div>
                );
              })}
              <button type="button" onClick={() => submitExam(false)} style={primaryBtn}>
                {isAm ? "ፈተና አስረክብ (Submit)" : "Submit Exam"}
              </button>
            </div>
          )}
        </div>
      )}

            {tab === "ai" && (
        <CampusAiAssistant isAm={isAm} user={user} />
      )}

      {tab === "status" && (
        <div style={cardStyle}>
          <h3 style={sectionHeading}>{isAm ? "My Status (\u12e8\u1270\u121b\u122a \u1201\u1294\u1273)" : "My Status"}</h3>
          <p style={{ margin: "6px 0" }}><strong>{isAm ? "\u1235\u121d:" : "Name:"}</strong> {user?.full_name || user?.name || "-"}</p>
          <p style={{ margin: "6px 0" }}><strong>Student ID:</strong> {user?.institution_student_id || user?.student_id || "-"}</p>
          <p style={{ margin: "6px 0" }}><strong>Status:</strong> {user?.status || (isAm ? "\u1295\u1243 (Active)" : "Active")}</p>
        </div>
      )}

      {tab === "grade" && (
        <div style={cardStyle}>
          <h3 style={sectionHeading}>{isAm ? "My Grade (\u12e8\u12cd\u1324\u1275 \u1218\u1228\u1303)" : "My Grade"}</h3>
          {Array.isArray(results) && results.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #334155", textAlign: "left" }}>
                    <th style={{ padding: 8 }}>{isAm ? "\u12ae\u122d\u1235" : "Course"}</th>
                    <th style={{ padding: 8 }}>Mid</th>
                    <th style={{ padding: 8 }}>Final</th>
                    <th style={{ padding: 8 }}>Total</th>
                    <th style={{ padding: 8 }}>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={r.id || i} style={{ borderBottom: "1px solid #1e293b" }}>
                      <td style={{ padding: 8 }}>{r.course_title || r.course_code || r.title || "-"}</td>
                      <td style={{ padding: 8 }}>{r.mid_exam ?? r.mid ?? "-"}</td>
                      <td style={{ padding: 8 }}>{r.final_exam ?? r.final ?? "-"}</td>
                      <td style={{ padding: 8 }}>{r.total ?? "-"}</td>
                      <td style={{ padding: 8 }}><strong>{r.grade || "-"}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>{isAm ? "\u12e8\u1270\u1218\u12d8\u1308\u1260 \u12cd\u1324\u1275 \u12a0\u1208\u1270\u1308\u1208\u1338\u121d\u1361" : "No grade records found."}</p>
          )}
        </div>
      )}

      {tab === "dormitory" && (
        <div style={cardStyle}>
          <h3 style={sectionHeading}>{isAm ? "My Dormitory (\u12e8\u12f6\u122d\u121d \u1218\u1228\u1303)" : "My Dormitory"}</h3>
          <p style={{ margin: "6px 0" }}><strong>{isAm ? "\u1265\u120e\u12ad (Block):" : "Block:"}</strong> {user?.dorm_block || user?.block || (isAm ? "\u1260\u1228\u1302\u1235\u1270\u122d\u122b\u122d \u12ed\u1270\u1218\u1228\u1223\u120d" : "Assigned by Registrar")}</p>
          <p style={{ margin: "6px 0" }}><strong>{isAm ? "\u12ad\u134d\u120d (Room):" : "Room:"}</strong> {user?.dorm_room || user?.room || "-"}</p>
        </div>
      )}

      {tab === "inu" && (
        <div style={cardStyle}>
          <h3 style={sectionHeading}>INU Web Site</h3>
          <p style={{ margin: "8px 0" }}><a href="https://www.inu.edu.et" target="_blank" rel="noreferrer" style={{ color: "#38bdf8", fontWeight: 700 }}>https://www.inu.edu.et</a></p>
          <p style={{ margin: "8px 0" }}><a href="https://ethio-uni-hub.onrender.com" target="_blank" rel="noreferrer" style={{ color: "#facc15", fontWeight: 600 }}>https://ethio-uni-hub.onrender.com</a></p>
        </div>
      )}

      {tab === "password" && (
        <form onSubmit={changePassword} style={{ ...cardStyle, maxWidth: 440 }}>
          <h3 style={sectionHeading}>
            {isAm ? "የይለፍ ቃል መቀየሪያ" : "Change Password"}
          </h3>
          <div style={{ display: "grid", gap: 10 }}>
            <input
              type="password"
              placeholder={isAm ? "የአሁኑ የይለፍ ቃል" : "Current Password"}
              value={passwords.current_password}
              onChange={(e) =>
                setPasswords({ ...passwords, current_password: e.target.value })
              }
              style={inputStyle}
              required
            />
            <input
              type="password"
              placeholder={isAm ? "አዲስ የይለፍ ቃል" : "New Password"}
              value={passwords.new_password}
              onChange={(e) =>
                setPasswords({ ...passwords, new_password: e.target.value })
              }
              style={inputStyle}
              required
            />
            <button type="submit" style={primaryBtn}>
              {isAm ? "አዘምን" : "Update Password"}
            </button>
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
