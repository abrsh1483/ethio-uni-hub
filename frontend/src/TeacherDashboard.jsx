import { DISTRIBUTED_SYSTEMS_EXAM_BANK, gradeExamSubmission } from "./distributedSystemsExamBank";
import React, { useEffect, useMemo, useState } from "react";

const IT_ROSTER = [
  {
    "student_id": 1,
    "institution_student_id": "INU1600659",
    "full_name": "ABEBAW YIHUN WORKNEH"
  },
  {
    "student_id": 2,
    "institution_student_id": "INU1600700",
    "full_name": "ABRHAM BIRHAN GETAHUN"
  },
  {
    "student_id": 3,
    "institution_student_id": "INU1600702",
    "full_name": "ABRHAM MINALE BELETE"
  },
  {
    "student_id": 4,
    "institution_student_id": "INU1600723",
    "full_name": "ADDISU AYNIE BEYENE"
  },
  {
    "student_id": 5,
    "institution_student_id": "INU1600734",
    "full_name": "ADDISU WOLELAW KASSAHUN"
  },
  {
    "student_id": 6,
    "institution_student_id": "INU1600775",
    "full_name": "ALEMNEH TECHANE KEBEDE"
  },
  {
    "student_id": 7,
    "institution_student_id": "INU1600826",
    "full_name": "ANTENEH TILAHUN ANILEY"
  },
  {
    "student_id": 8,
    "institution_student_id": "INU1600918",
    "full_name": "BELAYNEW NEGA DEMSSIE"
  },
  {
    "student_id": 9,
    "institution_student_id": "INU1600969",
    "full_name": "BIRHANAU WORKAYEHU TILAHUN"
  },
  {
    "student_id": 10,
    "institution_student_id": "INU1601023",
    "full_name": "DAMTIE ALEBACHEW CHERIE"
  },
  {
    "student_id": 11,
    "institution_student_id": "INU1601026",
    "full_name": "DANIEL BERIE TAREKEGN"
  },
  {
    "student_id": 12,
    "institution_student_id": "INU1601071",
    "full_name": "DEREJE GETACHEW AYALEW"
  },
  {
    "student_id": 13,
    "institution_student_id": "INU1702047",
    "full_name": "ELIAS HIMANOT MENGIST"
  },
  {
    "student_id": 14,
    "institution_student_id": "INU1601118",
    "full_name": "EMEBET MELESE MOLLA"
  },
  {
    "student_id": 15,
    "institution_student_id": "INU1601150",
    "full_name": "ESUBALEW AGEDEW AGAJE"
  },
  {
    "student_id": 16,
    "institution_student_id": "INU1601187",
    "full_name": "FIKADU WASIE ABEBE"
  },
  {
    "student_id": 17,
    "institution_student_id": "INU1702046",
    "full_name": "Getent Dessie Chekol"
  },
  {
    "student_id": 18,
    "institution_student_id": "INU1601871",
    "full_name": "GIRMAW BELAYNEH MULUALEM"
  },
  {
    "student_id": 19,
    "institution_student_id": "INU1601269",
    "full_name": "HABITAMU BELAY KEBEDE"
  },
  {
    "student_id": 20,
    "institution_student_id": "INU1601305",
    "full_name": "HANNA YENEW TSEDALU"
  },
  {
    "student_id": 21,
    "institution_student_id": "INU1601478",
    "full_name": "MOLLA TESSEMA KASSAHUN"
  },
  {
    "student_id": 22,
    "institution_student_id": "INU1601498",
    "full_name": "MULUSEW LAKE TEMESGEN"
  },
  {
    "student_id": 23,
    "institution_student_id": "INU1601525",
    "full_name": "NIGUSSIE BIRHAN ALEBEL"
  },
  {
    "student_id": 24,
    "institution_student_id": "INU1601572",
    "full_name": "SEWASEW ASSEFA WOLDE"
  },
  {
    "student_id": 25,
    "institution_student_id": "INU1601587",
    "full_name": "SIMR NEGA AKANAW"
  },
  {
    "student_id": 26,
    "institution_student_id": "INU1601595",
    "full_name": "SNEWERK YASAB MEKONEN"
  },
  {
    "student_id": 27,
    "institution_student_id": "INU1601617",
    "full_name": "TAYE YESHIWAS DAGNE"
  },
  {
    "student_id": 28,
    "institution_student_id": "INU1601915",
    "full_name": "TIRUDIL TADDESE KEBEDE"
  },
  {
    "student_id": 29,
    "institution_student_id": "INU1601692",
    "full_name": "TSION ABEL LULU"
  },
  {
    "student_id": 30,
    "institution_student_id": "INU1601731",
    "full_name": "YALEMTSEHAY ABEBE DEMEKE"
  },
  {
    "student_id": 31,
    "institution_student_id": "INU1601921",
    "full_name": "YESHALEM WORKNEH TEFERA"
  },
  {
    "student_id": 32,
    "institution_student_id": "INU1601776",
    "full_name": "YIBELTAL MELKAMU WUBALE"
  },
  {
    "student_id": 33,
    "institution_student_id": "INU1601783",
    "full_name": "YIGERMAL ALEMU MELESE"
  },
  {
    "student_id": 34,
    "institution_student_id": "INU1601797",
    "full_name": "YIRGALEM AGALU KASSIE"
  },
  {
    "student_id": 35,
    "institution_student_id": "INU1601802",
    "full_name": "YITAYAL MELAK MELESE"
  },
  {
    "student_id": 36,
    "institution_student_id": "INU1601810",
    "full_name": "YOHANNIS MELKAMU BELAY"
  },
  {
    "student_id": 37,
    "institution_student_id": "INU1601856",
    "full_name": "ZEWUDU DERSOLIGN GUADIE"
  }
];

const ROSTER_MAP = new Map();
IT_ROSTER.forEach((r) => {
  ROSTER_MAP.set(String(r.student_id), r);
  ROSTER_MAP.set(String(r.institution_student_id).toUpperCase(), r);
});

function resolveStudent(item, studentsProp = []) {
  if (item && typeof item === "object") {
    const rawId = String(item.institution_student_id || item.student_code || item.student_id || item.id || "").trim();
    const fromProp = Array.isArray(studentsProp)
      ? studentsProp.find(
          (s) => String(s.student_id) === String(item.student_id) ||
                 String(s.institution_student_id || "").toUpperCase() === rawId.toUpperCase()
        )
      : null;
    const fromRoster = ROSTER_MAP.get(String(item.student_id)) || ROSTER_MAP.get(rawId.toUpperCase());
    const studentId = fromProp?.institution_student_id || fromRoster?.institution_student_id || item.institution_student_id || rawId || "N/A";
    const fullName = item.full_name || item.student_name || item.name || fromProp?.full_name || fromRoster?.full_name || "Student";
    return { studentId, fullName };
  }
  const key = String(item ?? "").trim();
  const fromProp = Array.isArray(studentsProp)
    ? studentsProp.find(
        (s) => String(s.student_id) === key || String(s.institution_student_id || "").toUpperCase() === key.toUpperCase()
      )
    : null;
  const fromRoster = ROSTER_MAP.get(key) || ROSTER_MAP.get(key.toUpperCase());
  return {
    studentId: fromProp?.institution_student_id || fromRoster?.institution_student_id || key || "N/A",
    fullName: fromProp?.full_name || fromRoster?.full_name || "Student",
  };
}


function computeLetterGrade(totalScore) {
  const n = Number(totalScore);
  if (Number.isNaN(n)) return "-";
  if (n >= 90) return "A+";
  if (n >= 85) return "A";
  if (n >= 80) return "A-";
  if (n >= 75) return "B+";
  if (n >= 70) return "B";
  if (n >= 65) return "B-";
  if (n >= 60) return "C+";
  if (n >= 50) return "C";
  if (n >= 40) return "D";
  return "F";
}

export default function TeacherDashboard({
  staffUser = null,
  apiBase = "",
  token = "",
  students = [],
  courses = [],
  onRefresh = null,
}) {
  const [activeSection, setActiveSection] = useState("batches");
  const [quickJump, setQuickJump] = useState("batches");
  const [batches, setBatches] = useState([]);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [statusBanner, setStatusBanner] = useState("");
  const [errorBanner, setErrorBanner] = useState("");

  // Grades state (Mid, Assignment, Final)
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [gradeCourseCode, setGradeCourseCode] = useState("");
  const [midScore, setMidScore] = useState("");
  const [assignmentScore, setAssignmentScore] = useState("");
  const [finalScore, setFinalScore] = useState("");
  const [publishedGrades, setPublishedGrades] = useState([]);

  // Materials upload state (PPT, PDF, Assignment)
  const [materialType, setMaterialType] = useState("PPT");
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialCourseCode, setMaterialCourseCode] = useState("");
  const [materialNote, setMaterialNote] = useState("");
  const [materialFileName, setMaterialFileName] = useState("");
  const [uploadedMaterials, setUploadedMaterials] = useState([]);

  // Exam builder state (T/F, Choice, Blankspace + Course Code + Verification + ሰዓት)
  const [examCourseCode, setExamCourseCode] = useState(DISTRIBUTED_SYSTEMS_EXAM_BANK?.defaultCourseCode || "ITec3102");
  const [examBatchCode, setExamBatchCode] = useState("SEM2-BATCH-1");
  const [examVerificationCode, setExamVerificationCode] = useState(DISTRIBUTED_SYSTEMS_EXAM_BANK.defaultVerificationCode);
  const [examDurationMinutes, setExamDurationMinutes] = useState(String(DISTRIBUTED_SYSTEMS_EXAM_BANK.defaultDurationMinutes));
  const [questionType, setQuestionType] = useState("T/F");
  const [questionPrompt, setQuestionPrompt] = useState("");
  const [choiceA, setChoiceA] = useState("");
  const [choiceB, setChoiceB] = useState("");
  const [choiceC, setChoiceC] = useState("");
  const [choiceD, setChoiceD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("True");
  const [examQuestions, setExamQuestions] = useState(DISTRIBUTED_SYSTEMS_EXAM_BANK.questions);
  const [answersReleasedToStudents, setAnswersReleasedToStudents] = useState(false);
  const [studentSubmissions, setStudentSubmissions] = useState([]);
  const [simStudentId, setSimStudentId] = useState("INU1600702");
  const [simAnswers, setSimAnswers] = useState({});
  const [savedExams, setSavedExams] = useState([]);

  const baseUrl = useMemo(() => {
    if (apiBase) return String(apiBase).replace(/\/$/, "");
    if (typeof window !== "undefined" && window.location.hostname.includes("localhost")) {
      return "http://localhost:5000";
    }
    return "";
  }, [apiBase]);

  const authHeaders = useMemo(() => {
    const t = token || (typeof localStorage !== "undefined" ? localStorage.getItem("token") || localStorage.getItem("staffToken") || "" : "");
    return t ? { Authorization: `Bearer ${t}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
  }, [token]);

  const loadBatches = async () => {
    setLoadingBatches(true);
    try {
      const res = await fetch(`${baseUrl}/api/head/student-batches`, { headers: authHeaders });
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data?.batches) ? data.batches : Array.isArray(data) ? data : [];
        setBatches(list);
      }
    } catch {
      // keep existing batches if offline
    } finally {
      setLoadingBatches(false);
    }
  };

  useEffect(() => {
    loadBatches();
  }, [baseUrl]);

  const flatAssignedStudents = useMemo(() => {
    const rows = [];
    for (const b of batches) {
      const sList = Array.isArray(b.student_ids) ? b.student_ids : [];
      for (const s of sList) {
        const info = resolveStudent(s, students);
        rows.push({
          batchCode: b.batch_code || "SEM2-BATCH-1",
          courseLabel: b.course_code ? `${b.course_code}${b.course_title ? " - " + b.course_title : ""}` : (b.course_title || "Assigned Course"),
          teacherLabel: b.teacher_name || b.teacher_code || staffUser?.full_name || "Teacher",
          studentId: info.studentId,
          fullName: info.fullName,
        });
      }
    }
    if (rows.length === 0 && Array.isArray(students) && students.length > 0) {
      return students.slice(0, 10).map((s) => {
        const info = resolveStudent(s, students);
        return {
          batchCode: "BATCH-1",
          courseLabel: courses?.[0]?.course_code || "Course",
          teacherLabel: staffUser?.full_name || "Teacher",
          studentId: info.studentId,
          fullName: info.fullName,
        };
      });
    }
    return rows;
  }, [batches, students, courses, staffUser]);

  const handleSelectSection = (key) => {
    setActiveSection(key);
    setQuickJump(key);
    setStatusBanner("");
    setErrorBanner("");
  };

  const handlePublishGrade = (e) => {
    e.preventDefault();
    setErrorBanner("");
    if (!selectedStudentId) {
      setErrorBanner("እባክዎ ተማሪ ይምረጡ።");
      return;
    }
    const info = resolveStudent(selectedStudentId, students);
    const total = (Number(midScore) || 0) + (Number(assignmentScore) || 0) + (Number(finalScore) || 0);
    const entry = {
      id: Date.now(),
      studentId: info.studentId,
      fullName: info.fullName,
      courseCode: gradeCourseCode || courses?.[0]?.course_code || "ITec3102",
      mid: Number(midScore) || 0,
      assignment: Number(assignmentScore) || 0,
      final: Number(finalScore) || 0,
      total,
    };
    setPublishedGrades((prev) => [entry, ...prev]);
    setStatusBanner(`ውጤት ለ ${info.studentId} — ${info.fullName} ተሳውቋል (ድምር: ${total})።`);
    setMidScore("");
    setAssignmentScore("");
    setFinalScore("");
  };

  const handleUploadMaterial = (e) => {
    e.preventDefault();
    setErrorBanner("");
    if (!materialTitle.trim()) {
      setErrorBanner("እባክዎ የፋይሉን/የትምህርቱን ርዕስ ያስገቡ።");
      return;
    }
    const item = {
      id: Date.now(),
      type: materialType,
      title: materialTitle.trim(),
      courseCode: materialCourseCode.trim() || courses?.[0]?.course_code || "ITec3102",
      fileName: materialFileName || `${materialTitle.trim().replace(/\s+/g, "_")}.${materialType.toLowerCase()}`,
      note: materialNote.trim(),
    };
    setUploadedMaterials((prev) => [item, ...prev]);
    setStatusBanner(`${materialType} ("${item.title}") በተሳካ ሁኔታ ተጭኗል።`);
    setMaterialTitle("");
    setMaterialNote("");
    setMaterialFileName("");
  };

  const handleAddQuestion = () => {
    setErrorBanner("");
    if (!questionPrompt.trim()) {
      setErrorBanner("እባክዎ የጥያቄውን ጽሑፍ ያስገቡ።");
      return;
    }
    const q = {
      id: Date.now(),
      type: questionType,
      prompt: questionPrompt.trim(),
      choices: questionType === "Choice" ? [choiceA, choiceB, choiceC, choiceD].filter(Boolean) : [],
      answer: correctAnswer.trim(),
    };
    setExamQuestions((prev) => [...prev, q]);
    setQuestionPrompt("");
    setChoiceA("");
    setChoiceB("");
    setChoiceC("");
    setChoiceD("");
    setStatusBanner(`ጥያቄ (${questionType}) ወደ ፈተናው ተጨምሯል።`);
  };

  const handleSaveExam = (e) => {
    e.preventDefault();
    setErrorBanner("");
    if (!examBatchCode.trim()) {
      setErrorBanner("እባክዎ ፈተናው የሚለቀቅለትን Batch ይምረጡ።");
      return;
    }
    if (!examCourseCode.trim()) {
      setErrorBanner("እባክዎ Course Code ያስገቡ።");
      return;
    }
    if (!examVerificationCode.trim()) {
      setErrorBanner("እባክዎ Verification Code ያስገቡ።");
      return;
    }
    if (examQuestions.length === 0) {
      setErrorBanner("ቢያንስ አንድ ጥያቄ ያክሉ።");
      return;
    }
    const examObj = {
      id: Date.now(),
      batchCode: examBatchCode.trim(),
      courseCode: examCourseCode.trim().toUpperCase(),
      verificationCode: examVerificationCode.trim(),
      durationMinutes: Number(examDurationMinutes) || 60,
      questions: examQuestions,
    };
    setSavedExams((prev) => {
      const next = [examObj, ...prev];
      try {
        const existing = JSON.parse(localStorage.getItem("ethio_uni_hub_published_exams_v1") || "[]");
        const merged = [examObj, ...existing.filter((x) => x.verificationCode !== examObj.verificationCode)];
        localStorage.setItem("ethio_uni_hub_published_exams_v1", JSON.stringify(merged));
      } catch {}
      fetch(`${baseUrl}/api/exams`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(examObj),
      }).catch(() => {});
      return next;
    });
    setExamQuestions([]);
    setExamVerificationCode("");
    setStatusBanner(`ፈተና ለ ${examObj.courseCode} (${examObj.durationMinutes} ደቂቃ / ሰዓት) ተዘጋጅቷል።`);
  };

  const navItems = [
    { key: "batches", label: "ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር" },
    { key: "grades", label: "Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ" },
    { key: "materials", label: "PPT፣ PDF እና Assignment ጫን" },
    { key: "exam", label: "ፈተና ማዘጋጀት (T/F, Choice, Blankspace)" },
  ];

  const [selectedBatchFilter, setSelectedBatchFilter] = useState("ALL");

  const [teacherAutoExamScores, setTeacherAutoExamScores] = useState(() => {

  const [midWeight, setMidWeight] = useState(20);
  const [assignmentWeight, setAssignmentWeight] = useState(20);
  const [finalWeight, setFinalWeight] = useState(60);
  const [gradeAPlusMin, setGradeAPlusMin] = useState(90);
  const [gradeAMin, setGradeAMin] = useState(85);
  const [gradeBPlusMin, setGradeBPlusMin] = useState(75);
  const [gradeBMin, setGradeBMin] = useState(70);
  const [gradeCMin, setGradeCMin] = useState(50);
  const [gradeDMin, setGradeDMin] = useState(40);
    try {
      const a = JSON.parse(localStorage.getItem("ethio_uni_hub_teacher_exam_scores_v1") || "[]");
      const b = JSON.parse(localStorage.getItem("ethio_uni_hub_exam_submissions_v1") || "[]");
      return [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])];
    } catch { return []; }
  });
  const [midScoreInput, setMidScoreInput] = useState("");
  const [assignmentScoreInput, setAssignmentScoreInput] = useState("");
  const [finalScoreInput, setFinalScoreInput] = useState("");
  const [gradeNoticeMsg, setGradeNoticeMsg] = useState("");
  const [examTargetBatch, setExamTargetBatch] = useState("SEM2-BATCH-2");
  const [gradeByStudentId, setGradeByStudentId] = useState("INU1600702");
  const [gradeByCourseCode, setGradeByCourseCode] = useState("ITEC3102");
  const [studentExamAnswersById, setStudentExamAnswersById] = useState([
    {
      studentId: "INU1600702",
      fullName: "ABRHAM MINALE BELETE",
      batchCode: "SEM2-BATCH-2",
      courseCode: "ITEC3102",
      score: "26 / 30",
      answersSummary: "TF-1: True, TF-2: False, MC-1: B, FB-1: location independent",
    },
  ]);
  const batchListOptions = useMemo(() => {
    const set = new Set(["SEM2-BATCH-1", "SEM2-BATCH-2"]);
    (typeof batches !== "undefined" && Array.isArray(batches) ? batches : []).forEach((b) => {
      if (b?.batch_code) set.add(String(b.batch_code));
    });
    (typeof flatAssignedStudents !== "undefined" && Array.isArray(flatAssignedStudents) ? flatAssignedStudents : []).forEach((r) => {
      if (r?.batchCode) set.add(String(r.batchCode));
    });
    return Array.from(set);
  }, [typeof batches !== "undefined" ? batches : null, typeof flatAssignedStudents !== "undefined" ? flatAssignedStudents : null]);
  const visibleAssignedStudents = useMemo(() => {
    const list = typeof flatAssignedStudents !== "undefined" && Array.isArray(flatAssignedStudents) ? flatAssignedStudents : [];
    if (!selectedBatchFilter || selectedBatchFilter === "ALL") {
      return list;
    }
    return list.filter(
      (r) => String(r.batchCode || "").toUpperCase() === String(selectedBatchFilter).toUpperCase()
    );
  }, [typeof flatAssignedStudents !== "undefined" ? flatAssignedStudents : null, selectedBatchFilter]);

  return (
    <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px", padding: "14px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(15, 23, 42, 0.85)" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.2rem" }}>የመምህር ዳሽቦርድ (Teacher Dashboard)</h2>
          <div style={{ fontSize: "0.9rem", opacity: 0.85, marginTop: "4px" }}>
            {staffUser?.full_name || "Teacher"} ({staffUser?.staff_code || "TEACHER"}) • Assigned Batches: {batches.length} • Students: {flatAssignedStudents.length}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <select
            aria-label="Dashboard Section Menu"
            value={quickJump}
            onChange={(e) => handleSelectSection(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
          >
            {navItems.map((n) => (
              <option key={n.key} value={n.key}>{n.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => { loadBatches(); if (typeof onRefresh === "function") onRefresh(); }}
            style={{ padding: "8px 14px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer" }}
          >
            አድስ
          </button>
        </div>
      </div>

      {/* Action Menu Buttons (like Department Head) - each reveals full section on click */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px" }}>
        {navItems.map((item) => {
          const active = activeSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelectSection(item.key)}
              style={{
                padding: "12px 14px",
                borderRadius: "8px",
                textAlign: "left",
                cursor: "pointer",
                fontWeight: active ? "700" : "500",
                background: active ? "#2563eb" : "#1e293b",
                color: "#fff",
                border: active ? "1px solid #60a5fa" : "1px solid #334155",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {statusBanner && (
        <div style={{ padding: "10px 14px", borderRadius: "8px", background: "rgba(22, 163, 74, 0.2)", border: "1px solid #22c55e", color: "#bbf7d0" }}>
          {statusBanner}
        </div>
      )}
      {errorBanner && (
        <div style={{ padding: "10px 14px", borderRadius: "8px", background: "rgba(220, 38, 38, 0.2)", border: "1px solid #ef4444", color: "#fecaca" }}>
          {errorBanner}
        </div>
      )}

      {/* 1. Assigned Courses & Student List (ID + Full Name) */}
      {activeSection === "batches" && (
        <div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(15, 23, 42, 0.85)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
            <h3 style={{ margin: 0 }}>ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር</h3>
            <select
              aria-label="Filter by Batch"
              value={selectedBatchFilter}
              onChange={(e) => setSelectedBatchFilter(e.target.value)}
              style={{ padding: "8px 12px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            >
              <option value="ALL">ሁሉም Batch ({flatAssignedStudents.length})</option>
              {batchListOptions.map((bc) => (
                <option key={bc} value={bc}>{bc}</option>
              ))}
            </select>
          </div>
          {loadingBatches ? (
            <p>በመጫን ላይ...</p>
          ) : flatAssignedStudents.length === 0 ? (
            <p>እስካሁን የተላኩ ተማሪዎች የሉም።</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid #334155" }}>
                    <th style={{ padding: "10px" }}>Batch</th>
                    <th style={{ padding: "10px" }}>Course</th>
                    <th style={{ padding: "10px" }}>Student ID</th>
                    <th style={{ padding: "10px" }}>Full Name</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleAssignedStudents.map((row, idx) => (
                    <tr key={`${row.batchCode}-${row.studentId}-${idx}`} style={{ borderBottom: "1px solid rgba(51,65,85,0.5)" }}>
                      <td style={{ padding: "10px" }}>{row.batchCode}</td>
                      <td style={{ padding: "10px" }}>{row.courseLabel}</td>
                      <td style={{ padding: "10px", fontWeight: "600" }}>{row.studentId}</td>
                      <td style={{ padding: "10px" }}>{row.fullName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 2. Mid, Assignment & Final Grades Notification */}
      {activeSection === "grades" && (
        <div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(15, 23, 42, 0.85)" }}>
          <div>
            <h3 style={{ margin: "0 0 8px 0" }}>Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
              <input
                type="text"
                placeholder="Student ID (e.g. INU1600702)"
                value={gradeByStudentId || selectedStudentId}
                onChange={(e) => {
                  setGradeByStudentId(e.target.value);
                  setSelectedStudentId(e.target.value);
                }}
                style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              />
              <input
                type="text"
                placeholder="Course Code (e.g. ITEC3102)"
                value={gradeByCourseCode || gradeCourseCode}
                onChange={(e) => {
                  setGradeByCourseCode(e.target.value);
                  setGradeCourseCode(e.target.value);
                }}
                style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              />
            </div>
          </div>
          <form onSubmit={handlePublishGrade} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "10px", marginBottom: "14px" }}>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            >
              <option value="">-- ተማሪ ይምረጡ --</option>
              {IT_ROSTER.map((st) => (
                <option key={st.institution_student_id} value={st.institution_student_id}>
                  {st.institution_student_id} — {st.full_name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Course Code (e.g. ITec3102)"
              value={gradeCourseCode}
              onChange={(e) => setGradeCourseCode(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />

              <select
                aria-label="Target Batch"
                value={examBatchCode}
                onChange={(e) => setExamBatchCode(e.target.value)}
                style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              >
                <option value="">-- Batch ይምረጡ (ግዴታ) --</option>
                <option value="SEM2-BATCH-1">SEM2-BATCH-1</option>
                <option value="SEM2-BATCH-2">SEM2-BATCH-2</option>
                {(batches || []).map((b, idx) => (
                  <option key={b.batch_id || b.batch_code || idx} value={b.batch_code || "SEM2-BATCH-1"}>
                    {b.batch_code || "SEM2-BATCH-1"}
                  </option>
                ))}
              </select>

            <input
              type="number"
              step="0.5"
              placeholder="Mid ውጤት"
              value={midScore}
              onChange={(e) => setMidScore(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <input
              type="number"
              step="0.5"
              placeholder="Assignment ውጤት"
              value={assignmentScore}
              onChange={(e) => setAssignmentScore(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <input
              type="number"
              step="0.5"
              placeholder="Final ውጤት"
              value={finalScore}
              onChange={(e) => setFinalScore(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <button
              type="submit"
              style={{ padding: "9px 14px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}
            >
              ውጤት አሳውቅ ለተማሪ
            </button>
          </form>

          {publishedGrades.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid #334155" }}>
                    <th style={{ padding: "8px" }}>Student ID</th>
                    <th style={{ padding: "8px" }}>Full Name</th>
                    <th style={{ padding: "8px" }}>Course</th>
                    <th style={{ padding: "8px" }}>Mid</th>
                    <th style={{ padding: "8px" }}>Assignment</th>
                    <th style={{ padding: "8px" }}>Final</th>
                    <th style={{ padding: "8px" }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {publishedGrades.map((g) => (
                    <tr key={g.id} style={{ borderBottom: "1px solid rgba(51,65,85,0.5)" }}>
                      <td style={{ padding: "8px" }}>{g.studentId}</td>
                      <td style={{ padding: "8px" }}>{g.fullName}</td>
                      <td style={{ padding: "8px" }}>{g.courseCode}</td>
                      <td style={{ padding: "8px" }}>{g.mid}</td>
                      <td style={{ padding: "8px" }}>{g.assignment}</td>
                      <td style={{ padding: "8px" }}>{g.final}</td>
                      <td style={{ padding: "8px", fontWeight: "700" }}>{g.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. Upload PPT, PDF & Assignment */}
      {activeSection === "materials" && (
        <div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(15, 23, 42, 0.85)" }}>
          <h3 style={{ marginTop: 0 }}>PPT፣ PDF እና Assignment ጫን</h3>
          <form onSubmit={handleUploadMaterial} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "14px" }}>
            <select
              value={materialType}
              onChange={(e) => setMaterialType(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            >
              <option value="PPT">PPT</option>
              <option value="PDF">PDF</option>
              <option value="Assignment">Assignment</option>
            </select>
            <input
              type="text"
              placeholder="Course Code (e.g. ITec3102)"
              value={materialCourseCode}
              onChange={(e) => setMaterialCourseCode(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <input
              type="text"
              placeholder="ርዕስ / Title"
              value={materialTitle}
              onChange={(e) => setMaterialTitle(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <input
              type="file"
              accept=".ppt,.pptx,.pdf,.doc,.docx"
              onChange={(e) => setMaterialFileName(e.target.files?.[0]?.name || "")}
              style={{ padding: "7px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <input
              type="text"
              placeholder="ማብራሪያ / Note (አማራጭ)"
              value={materialNote}
              onChange={(e) => setMaterialNote(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />
            <button
              type="submit"
              style={{ padding: "9px 14px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}
            >
              ፋይል ጫን
            </button>
          </form>

          {uploadedMaterials.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: "18px" }}>
              {uploadedMaterials.map((m) => (
                <li key={m.id} style={{ marginBottom: "6px" }}>
                  <strong>[{m.type}]</strong> {m.courseCode} — {m.title} ({m.fileName})
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* 4. Exam Preparation (T/F, Choice, Blankspace + Course Code + Verification + ሰዓት) */}
      {activeSection === "exam" && (
        <div style={{ padding: "16px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(15, 23, 42, 0.85)" }}>
          <h3 style={{ marginTop: 0 }}>ፈተና ማዘጋጀት (T/F, Choice, Blankspace + Course Code + Verification + ሰዓት)</h3>

          <form onSubmit={handleSaveExam} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
              <input
                type="text"
                placeholder="Course Code (e.g. ITec3102)"
                value={examCourseCode}
                onChange={(e) => setExamCourseCode(e.target.value)}
                style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              />
              <input
                type="text"
                placeholder="Verification Code (e.g. VER-2026)"
                value={examVerificationCode}
                onChange={(e) => setExamVerificationCode(e.target.value)}
                style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              />
              <input
                type="number"
                min="5"
                placeholder="ሰዓት / ቆይታ (በደቂቃ፣ ለምሳሌ 60)"
                value={examDurationMinutes}
                onChange={(e) => setExamDurationMinutes(e.target.value)}
                style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              />
              <select
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value)}
                style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              >
                <option value="T/F">True / False (T/F)</option>
                <option value="Choice">Multiple Choice (Choice)</option>
                <option value="Blankspace">Fill in the Blankspace (Blankspace)</option>
              </select>
            </div>

            <input
              type="text"
              placeholder="ጥያቄውን ያስገቡ..."
              value={questionPrompt}
              onChange={(e) => setQuestionPrompt(e.target.value)}
              style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            />

            {questionType === "Choice" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px" }}>
                <input type="text" placeholder="Option A" value={choiceA} onChange={(e) => setChoiceA(e.target.value)} style={{ padding: "8px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
                <input type="text" placeholder="Option B" value={choiceB} onChange={(e) => setChoiceB(e.target.value)} style={{ padding: "8px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
                <input type="text" placeholder="Option C" value={choiceC} onChange={(e) => setChoiceC(e.target.value)} style={{ padding: "8px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
                <input type="text" placeholder="Option D" value={choiceD} onChange={(e) => setChoiceD(e.target.value)} style={{ padding: "8px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
              </div>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
              <input
                type="text"
                placeholder="ትክክለኛ መልስ / Answer"
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                style={{ padding: "9px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", flex: "1 1 200px" }}
              />
              <button
                type="button"
                onClick={handleAddQuestion}
                style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer" }}
              >
                + ጥያቄ ጨምር
              </button>
              <button
                type="submit"
                style={{ padding: "9px 16px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
              >
                ፈተና አስቀምጥ
              </button>
            </div>
          </form>

          {examQuestions.length > 0 && (
            <div style={{ marginTop: "14px" }}>
              <strong>የተጨመሩ ጥያቄዎች ({examQuestions.length}):</strong>
              <ol style={{ marginTop: "6px" }}>
                {examQuestions.map((q) => (
                  <li key={q.id} style={{ marginBottom: "4px" }}>
                    [{q.type}] {q.prompt} — <em>Answer: {q.answer}</em>
                  </li>
                ))}
          <div style={{ marginTop: "16px", padding: "12px", borderRadius: "8px", border: "1px solid #334155", background: "rgba(30,41,59,0.5)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
              <div>
                <strong>የተካተተ የDistributed Systems የ30 ጥያቄ ባንክ (መልስ ለመምህሩ ብቻ ይታያል)</strong>
                <div style={{ fontSize: "0.85rem", opacity: 0.85 }}>
                  ተማሪዎች ፈተና ሲወስዱ መልስ አይታያቸውም፤ ውጤት ለመምህሩ ይመዘገባል፤ መምህሩ ሲለቅ ብቻ በ Student ID & Course Code ያያሉ።
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAnswersReleasedToStudents((prev) => {
      const nextVal = !prev;
      try {
        localStorage.setItem("ethio_uni_hub_answers_released_v1", JSON.stringify(nextVal));
      } catch {}
      fetch(`${baseUrl}/api/exams/release`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseCode: examCourseCode || "ITEC3102", released: nextVal }),
      }).catch(() => {});
      return nextVal;
    });
                  setStatusBanner(!answersReleasedToStudents ? "መልሶች እና ውጤቶች ለተማሪዎች ተለቀዋል (በ Student ID እና Course Code ማየት ይችላሉ)።" : "የተማሪዎች መልስ እይታ ተዘግቷል (ለመምህሩ ብቻ ይታያል)።");
                }}
                style={{ padding: "8px 14px", borderRadius: "8px", background: answersReleasedToStudents ? "#dc2626" : "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}
              >
                {answersReleasedToStudents ? "መልስ ለተማሪ መልቀቅ አቁም" : "መልስ እና ውጤት ለተማሪ ልቀቅ"}
              </button>
            </div>

            <div style={{ marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
              <input
                type="text"
                value={simStudentId}
                onChange={(e) => setSimStudentId(e.target.value)}
                placeholder="Student ID (e.g. INU1600702)"
                style={{ padding: "7px 10px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }}
              />
              <button
                type="button"
                onClick={() => {
                  const graded = gradeExamSubmission(examQuestions, simAnswers);
                  const rec = {
                    id: Date.now(),
                    studentId: simStudentId.trim() || "INU1600702",
                    courseCode: (examCourseCode || "ITec3102").trim().toUpperCase(),
                    scoreText: `${graded.correctCount} / ${graded.totalQuestions} (${graded.percentage}%)`,
                    details: graded.details,
                  };
                  setStudentSubmissions((prev) => [rec, ...prev]);
                  setStatusBanner(`የተማሪ ${rec.studentId} ውጤት (${rec.scoreText}) ለመምህሩ ተመዝግቧል።`);
                }}
                style={{ padding: "7px 12px", borderRadius: "6px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer" }}
              >
                የተማሪ ሙከራ አስገባ & ውጤት ለመምህር አሳውቅ
              </button>
            </div>

            {studentSubmissions.length > 0 && (
              <div style={{ marginTop: "10px" }}>
                <strong>ለመምህሩ የተመዘገቡ የተማሪ ውጤቶች:</strong>
                <ul style={{ marginTop: "6px" }}>
                  {studentSubmissions.map((sub) => (
                    <li key={sub.id}>
                      <strong>{sub.studentId}</strong> ({sub.courseCode}) — ውጤት: <strong>{sub.scoreText}</strong> | መልስ እይታ: {answersReleasedToStudents ? "ተለቋል" : "ለመምህሩ ብቻ"}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

              </ol>
            </div>
          )}

          {savedExams.length > 0 && (
            <div style={{ marginTop: "16px", borderTop: "1px solid #334155", paddingTop: "12px" }}>
              <strong>የተዘጋጁ ፈተናዎች ({savedExams.length}):</strong>
              <ul style={{ marginTop: "6px" }}>
                {savedExams.map((ex) => (
                  <li key={ex.id}>
                    <strong>{ex.courseCode} | Batch: {ex.batchCode || examBatchCode || "SEM2-BATCH-1"}</strong> | Verification: <code>{ex.verificationCode}</code> | ሰዓት/ቆይታ: {ex.durationMinutes} ደቂቃ | ጥያቄዎች: {ex.questions.length}
                  </li>
                ))}
          <div style={{ marginTop: "14px", padding: "12px", borderRadius: "8px", border: "1px solid #334155", background: "rgba(15,23,42,0.75)" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
              <strong>ለመላው Batch በአንድ ጊዜ ፈተና ላክ:</strong>
              <select
                aria-label="Exam Batch Selector"
                value={examTargetBatch}
                onChange={(e) => setExamTargetBatch(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
              >
                {batchListOptions.map((bc) => (
                  <option key={bc} value={bc}>{bc}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const batchCount = flatAssignedStudents.filter(
                    (s) => String(s.batchCode || "").toUpperCase() === String(examTargetBatch).toUpperCase()
                  ).length;
                  setStatusBanner(`ፈተና (${(examCourseCode || "ITEC3102").toUpperCase()}) ለ ${examTargetBatch} ውስጥ ላሉ ${batchCount || "ሁሉም"} ተማሪዎች በአንድ ጊዜ ተልኳል።`);
                }}
                style={{ padding: "8px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}
              >
                ለ Batch በአንድ ጊዜ ላክ
              </button>
            </div>

            <div style={{ marginTop: "10px" }}>
              <strong>የተፈተኑ ተማሪዎች እና መልሳቸው (በ Student ID ለመምህሩ ብቻ):</strong>
              <div style={{ overflowX: "auto", marginTop: "6px" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ textAlign: "left", borderBottom: "1px solid #334155" }}>
                      <th style={{ padding: "8px" }}>Student ID</th>
                      <th style={{ padding: "8px" }}>Full Name</th>
                      <th style={{ padding: "8px" }}>Batch</th>
                      <th style={{ padding: "8px" }}>Course Code</th>
                      <th style={{ padding: "8px" }}>ውጤት</th>
                      <th style={{ padding: "8px" }}>የተመለሱ መልሶች</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentExamAnswersById.map((item, i) => (
                      <tr key={`${item.studentId}-${i}`} style={{ borderBottom: "1px solid rgba(51,65,85,0.5)" }}>
                        <td style={{ padding: "8px", fontWeight: "700" }}>{item.studentId}</td>
                        <td style={{ padding: "8px" }}>{item.fullName}</td>
                        <td style={{ padding: "8px" }}>{item.batchCode}</td>
                        <td style={{ padding: "8px" }}>{item.courseCode}</td>
                        <td style={{ padding: "8px" }}>{item.score}</td>
                        <td style={{ padding: "8px" }}>{item.answersSummary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

              </ul>
            </div>
          )}
        </div>
      )}
    
      {/* Auto-received Student Exam ID & Score + Separate Mid/Assignment/Final + Auto Grade */}
      <div style={{ marginTop: "16px", padding: "14px", borderRadius: "10px", border: "1px solid #334155", background: "rgba(15,23,42,0.85)" }}>
        <h4 style={{ marginTop: 0 }}>የተፈተኑ ተማሪዎች ID እና Score (ከፈተና Submit በኋላ በራሱ የሚመጣ)</h4>
        {teacherAutoExamScores.length === 0 ? (
          <div style={{ opacity: 0.75, fontSize: "0.9rem" }}>እስካሁን ፈተና Submit ያደረገ ተማሪ የለም።</div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
            {teacherAutoExamScores.map((sc, i) => (
              <div key={sc.id || i} style={{ padding: "8px 12px", borderRadius: "8px", background: "#1e293b", border: "1px solid #475569", fontSize: "0.9rem" }}>
                <strong>ID:</strong> {sc.studentId || sc.student_id} | <strong>Course:</strong> {sc.courseCode || sc.course_code || "ITEC3102"} | <strong>Score:</strong> {sc.scoreText || sc.score_text}
              </div>
            ))}
          </div>
        )}

        
      {/* Configurable Weights & Grade Boundaries */}
      <div style={{ marginTop: "12px", padding: "12px", borderRadius: "8px", background: "#1e293b", border: "1px solid #475569" }}>
        <div style={{ fontWeight: "700", marginBottom: "8px" }}>የውጤት ክብደት (Weights) እና የ Grade ገደብ (Boundaries) ማስተካከያ</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "8px", marginBottom: "8px" }}>
          <label style={{ fontSize: "0.8rem" }}>
            Mid Weight (%)
            <input type="number" value={midWeight} onChange={(e) => setMidWeight(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
          <label style={{ fontSize: "0.8rem" }}>
            Assignment Weight (%)
            <input type="number" value={assignmentWeight} onChange={(e) => setAssignmentWeight(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
          <label style={{ fontSize: "0.8rem" }}>
            Final Weight (%)
            <input type="number" value={finalWeight} onChange={(e) => setFinalWeight(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
          <label style={{ fontSize: "0.8rem" }}>
            A+ Min
            <input type="number" value={gradeAPlusMin} onChange={(e) => setGradeAPlusMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
          <label style={{ fontSize: "0.8rem" }}>
            A Min
            <input type="number" value={gradeAMin} onChange={(e) => setGradeAMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
          <label style={{ fontSize: "0.8rem" }}>
            B+ Min
            <input type="number" value={gradeBPlusMin} onChange={(e) => setGradeBPlusMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
          <label style={{ fontSize: "0.8rem" }}>
            B Min
            <input type="number" value={gradeBMin} onChange={(e) => setGradeBMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
          <label style={{ fontSize: "0.8rem" }}>
            C Min
            <input type="number" value={gradeCMin} onChange={(e) => setGradeCMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
          <label style={{ fontSize: "0.8rem" }}>
            D Min
            <input type="number" value={gradeDMin} onChange={(e) => setGradeDMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "2px" }} />
          </label>
        </div>
        <div style={{ fontSize: "0.82rem", opacity: 0.85 }}>
          ጠቅላላ ክብደት: <strong>{Number(midWeight) + Number(assignmentWeight) + Number(finalWeight)}%</strong> (Mid: {midWeight}% • Assignment: {assignmentWeight}% • Final: {finalWeight}%)
        </div>
      </div>

        <h4 style={{ margin: "12px 0 8px 0" }}>Mid፣ Assignment እና Final ውጤት ለየብቻ መሙላትና Grade መስጠት</h4>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px" }}>
          <input
            type="number"
            min="0"
            max="100"
            placeholder="Mid ውጤት (ለምሳሌ 20)"
            value={midScoreInput}
            onChange={(e) => setMidScoreInput(e.target.value)}
            style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
          />
          <input
            type="number"
            min="0"
            max="100"
            placeholder="Assignment ውጤት (ለምሳሌ 15)"
            value={assignmentScoreInput}
            onChange={(e) => setAssignmentScoreInput(e.target.value)}
            style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
          />
          <input
            type="number"
            min="0"
            max="100"
            placeholder="Final ውጤት (ለምሳሌ 45)"
            value={finalScoreInput}
            onChange={(e) => setFinalScoreInput(e.target.value)}
            style={{ padding: "8px", borderRadius: "6px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
          />
          <button
            type="button"
            onClick={() => {
              if (midScoreInput === "" || assignmentScoreInput === "" || finalScoreInput === "") {
                setGradeNoticeMsg("እባክዎ Mid፣ Assignment እና Final ሶስቱንም ውጤት ለየብቻ ይሙሉ።");
                return;
              }
              const totalVal = Number(midScoreInput) + Number(assignmentScoreInput) + Number(finalScoreInput);
              const assignedGrade = computeLetterGrade(totalVal);
              setGradeNoticeMsg("ውጤት ተሞልቶ ተሳውቋል — ድምር: " + totalVal + " | የተሰጠ Grade: " + assignedGrade);
            }}
            style={{ padding: "8px 12px", borderRadius: "6px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
          >
            ውጤት አሳውቅ & Grade ስጥ
          </button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" }}>
        <button
          type="button"
          onClick={() => {
            if (midScoreInput === "" || Number.isNaN(Number(midScoreInput))) {
              setGradeNoticeMsg("እባክዎ መጀመሪያ የ Mid ውጤት በትክክል ያስገቡ።");
              return;
            }
            setGradeNoticeMsg("የ Mid ውጤት (" + Number(midScoreInput) + " / " + midWeight + ") ተሳውቋል። (Grade የሚሰጠው Mid፣ Assignment እና Final ሶስቱም ሲሞሉ ብቻ ነው)");
          }}
          style={{ padding: "8px 12px", borderRadius: "6px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
        >
          Mid ብቻ አሳውቅ
        </button>
        <button
          type="button"
          onClick={() => {
            const hasMid = midScoreInput !== "" && !Number.isNaN(Number(midScoreInput));
            const hasAssign = assignmentScoreInput !== "" && !Number.isNaN(Number(assignmentScoreInput));
            const hasFinal = finalScoreInput !== "" && !Number.isNaN(Number(finalScoreInput));
            if (!hasMid || !hasAssign || !hasFinal) {
              setGradeNoticeMsg("Grade ለመስጠት Mid፣ Assignment እና Final ሶስቱም ውጤቶች በትክክል መሞላት አለባቸው።");
              return;
            }
            const total = Number(midScoreInput) + Number(assignmentScoreInput) + Number(finalScoreInput);
            let ltr = "F";
            if (total >= gradeAPlusMin) ltr = "A+";
            else if (total >= gradeAMin) ltr = "A";
            else if (total >= gradeBPlusMin) ltr = "B+";
            else if (total >= gradeBMin) ltr = "B";
            else if (total >= gradeCMin) ltr = "C";
            else if (total >= gradeDMin) ltr = "D";
            setGradeNoticeMsg("Mid (" + Number(midScoreInput) + ") + Assignment (" + Number(assignmentScoreInput) + ") + Final (" + Number(finalScoreInput) + ") = " + total + " | የተሰጠ Grade: " + ltr + " (ተሳውቋል)");
          }}
          style={{ padding: "8px 12px", borderRadius: "6px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
        >
          ሁሉንም አሳውቅ & Grade ስጥ
        </button>
      </div>

        </div>

        {gradeNoticeMsg && (
          <div style={{ marginTop: "10px", padding: "8px 12px", borderRadius: "6px", background: "rgba(22,163,74,0.2)", color: "#bbf7d0", fontWeight: "600" }}>
            {gradeNoticeMsg}
          </div>
        )}
      </div>

</div>
  );
}
