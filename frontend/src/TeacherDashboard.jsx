import React, { useEffect, useMemo, useState } from "react";
import { DISTRIBUTED_SYSTEMS_EXAM_BANK } from "./distributedSystemsExamBank";

const TEACHER_EXAMS_KEY = "ethio_uni_hub_teacher_exams_v1";
const STUDENT_EXAMS_KEY = "ethio_uni_hub_student_available_exams_v1";
const PUBLISHED_EXAMS_KEY = "ethio_uni_hub_published_exams_v1";
const TEACHER_QUESTIONS_KEY = "ethio_uni_hub_teacher_questions_v1";
const TEACHER_UPLOADS_KEY = "ethio_uni_hub_teacher_uploads_v1";
const TEACHER_GRADES_KEY = "ethio_uni_hub_teacher_grades_v1";
const CLEAN_STUDENTS_KEY = "ethio_uni_hub_clean_students_v1";

const KNOWN_TEACHER_NAME_PATTERNS = [
  /^dr\.?\s/i,
  /agerie/i,
  /nigusu/i,
  /bitew/i,
  /anteneh/i,
  /simachew/i,
  /yirga/i,
  /t_/i,
  /teacher/i,
  /department head/i
];

const DEFAULT_CLEAN_STUDENTS = [];

const CANDIDATE_BATCH_ENDPOINTS = [
  "/api/sent-batches",
  "/api/department/sent-batches",
  "/api/department-head/batches",
  "/api/department-head/students",
  "/api/teacher/batches",
  "/api/teacher/students",
  "/api/course-assignments",
  "/api/batch-assignments",
  "/api/batches",
  "/api/students"
];

function safeReadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function isLikelyTeacherOrInvalidEntry(studentId, fullName) {
  const idStr = String(studentId || "").trim();
  const nameStr = String(fullName || "").trim();
  if (!idStr || idStr.toUpperCase() === "N/A") return true;
  if (!nameStr) return true;
  for (const pat of KNOWN_TEACHER_NAME_PATTERNS) {
    if (pat.test(nameStr) || pat.test(idStr)) {
      return true;
    }
  }
  return false;
}

function allowOnlyNumberKeyDown(e) {
  const allowed = [
    "Backspace",
    "Delete",
    "Tab",
    "Escape",
    "Enter",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
    ".",
    "-"
  ];
  if (allowed.includes(e.key)) return;
  if (e.ctrlKey || e.metaKey) return;
  if (/^[0-9]$/.test(e.key)) return;
  e.preventDefault();
}

function sanitizeNumericInput(val) {
  const str = String(val ?? "");
  return str.replace(/[^0-9.-]/g, "");
}

function resolveTeacherDisplayName(teacherUser) {
  if (teacherUser && typeof teacherUser === "object") {
    const direct = String(
      teacherUser.full_name ||
      teacherUser.fullName ||
      teacherUser.name ||
      teacherUser.teacher_name ||
      teacherUser.username ||
      ""
    ).trim();
    if (direct && direct.toLowerCase() !== "department head") return direct;
  }
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      const val = safeReadJson(k, null);
      if (val && typeof val === "object" && !Array.isArray(val)) {
        const candidate = String(
          val.selectedTeacher || val.teacherName || val.teacher_name || val.teacher || ""
        ).trim();
        if (candidate) return candidate;
      }
    }
  } catch {}
  return "Agerie B. (T_AGERIE)";
}

function extractStudentsDeep(val, inheritedMeta, outList) {
  if (!val) return;
  const meta = inheritedMeta || {};

  if (typeof val === "string") {
    const trimmed = val.trim();
    if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
      try {
        extractStudentsDeep(JSON.parse(trimmed), meta, outList);
      } catch {}
    }
    return;
  }

  if (Array.isArray(val)) {
    for (const item of val) {
      extractStudentsDeep(item, meta, outList);
    }
    return;
  }

  if (typeof val !== "object") return;

  const nextMeta = {
    batch: String(
      val.batch ||
      val.batchCode ||
      val.batch_code ||
      val.semesterBatch ||
      val.semester_batch ||
      val.batchName ||
      val.batch_name ||
      meta.batch ||
      ""
    ).trim(),
    course: String(
      val.course ||
      val.courseCode ||
      val.course_code ||
      val.assignedCourse ||
      val.assigned_course ||
      val.courseName ||
      val.course_name ||
      meta.course ||
      ""
    ).trim(),
    teacher: String(
      val.teacher ||
      val.teacherName ||
      val.teacher_name ||
      val.instructor ||
      val.assignedTeacher ||
      val.assigned_teacher ||
      meta.teacher ||
      ""
    ).trim(),
  };

  const sid = String(
    val.studentId ||
    val.student_id ||
    val.institution_student_id ||
    val.idNumber ||
    val.id_no ||
    ""
  ).trim();

  const fname = String(
    val.fullName ||
    val.full_name ||
    val.studentName ||
    val.student_name ||
    val.name ||
    ""
  ).trim();

  if (sid && fname && !isLikelyTeacherOrInvalidEntry(sid, fname)) {
    outList.push({
      batch: nextMeta.batch || "SEM2-BATCH-2",
      course: nextMeta.course || "ITEC3102",
      studentId: sid,
      fullName: fname,
      teacher: nextMeta.teacher,
    });
  }

  for (const propKey of Object.keys(val)) {
    const child = val[propKey];
    if (Array.isArray(child) || (child && typeof child === "object") || typeof child === "string") {
      extractStudentsDeep(child, nextMeta, outList);
    }
  }
}

function cleanAndDedupeStudents(list) {
  const seen = new Set();
  return list.filter((s) => {
    if (!s || !s.studentId || !s.fullName) return false;
    if (isLikelyTeacherOrInvalidEntry(s.studentId, s.fullName)) return false;
    const key = (s.batch || "") + "|" + s.studentId.toUpperCase() + "|" + s.fullName.toUpperCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function readStudentsFromWebStorages() {
  const collected = [];
  const storages = [];
  try { if (window.localStorage) storages.push(window.localStorage); } catch {}
  try { if (window.sessionStorage) storages.push(window.sessionStorage); } catch {}

  for (const st of storages) {
    try {
      for (let i = 0; i < st.length; i += 1) {
        const k = st.key(i);
        if (!k) continue;
        const raw = st.getItem(k);
        if (!raw) continue;
        extractStudentsDeep(raw, {}, collected);
      }
    } catch {}
  }
  return cleanAndDedupeStudents(collected);
}

async function fetchStudentsFromBackendApi() {
  if (typeof fetch !== "function") return [];
  const collected = [];
  for (const endpoint of CANDIDATE_BATCH_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, { credentials: "include" });
      if (!res || !res.ok) continue;
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const data = await res.json();
        extractStudentsDeep(data, {}, collected);
      } else {
        const txt = await res.text();
        extractStudentsDeep(txt, {}, collected);
      }
    } catch {}
  }
  return cleanAndDedupeStudents(collected);
}

function resolveInitialStudentList() {
  const stored = readStudentsFromWebStorages();
  if (stored.length > 0) return stored;
  return DEFAULT_CLEAN_STUDENTS;
}

function buildInitialQuestionBank() {
  const saved = safeReadJson(TEACHER_QUESTIONS_KEY, []);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  const bankQuestions = DISTRIBUTED_SYSTEMS_EXAM_BANK && Array.isArray(DISTRIBUTED_SYSTEMS_EXAM_BANK.questions)
    ? DISTRIBUTED_SYSTEMS_EXAM_BANK.questions
    : [];
  return bankQuestions.map((q, idx) => ({
    id: q.id || (idx + 1),
    type: q.type === "T/F" ? "True / False (T/F)" : (q.type || "True / False (T/F)"),
    question: q.prompt || q.question || "",
    options: Array.isArray(q.choices) ? q.choices : [],
    answer: q.answer || "",
  }));
}

function computeGradeFromBoundaries(total, bounds) {
  const n = Number(total);
  if (Number.isNaN(n)) return "-";
  if (n >= Number(bounds.aPlus)) return "A+";
  if (n >= Number(bounds.a)) return "A";
  if (n >= Number(bounds.bPlus)) return "B+";
  if (n >= Number(bounds.b)) return "B";
  if (n >= Number(bounds.c)) return "C";
  if (n >= Number(bounds.d)) return "D";
  return "F";
}

export default function TeacherDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("batches");
  const [teacherName] = useState(() => resolveTeacherDisplayName(user));
  const [studentList, setStudentList] = useState(() => resolveInitialStudentList());
  const [selectedBatchFilter, setSelectedBatchFilter] = useState("ALL");
  const [gradeBatchCode, setGradeBatchCode] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [courseCodeInput, setCourseCodeInput] = useState("ITEC3102");
  const [gradeCourseSlot, setGradeCourseSlot] = useState("");
  const [cleanNoticeMsg, setCleanNoticeMsg] = useState("");

  const [midScoreInput, setMidScoreInput] = useState("");
  const [assignmentScoreInput, setAssignmentScoreInput] = useState("");
  const [finalScoreInput, setFinalScoreInput] = useState("");
  const [examScoreInput, setExamScoreInput] = useState("");
  const [gradeStatusMsg, setGradeStatusMsg] = useState("");

  const [gradeRows, setGradeRows] = useState(() => {
    const saved = safeReadJson(TEACHER_GRADES_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [midWeight, setMidWeight] = useState(20);
  const [assignmentWeight, setAssignmentWeight] = useState(20);
  const [finalWeight, setFinalWeight] = useState(60);

  const [gradeAPlusMin, setGradeAPlusMin] = useState(90);
  const [gradeAMin, setGradeAMin] = useState(85);
  const [gradeBPlusMin, setGradeBPlusMin] = useState(75);
  const [gradeBMin, setGradeBMin] = useState(70);
  const [gradeCMin, setGradeCMin] = useState(50);
  const [gradeDMin, setGradeDMin] = useState(40);

  const [examCourseCode, setExamCourseCode] = useState("ITEC3102");
  const [examVerificationCode, setExamVerificationCode] = useState("");
  const [examDurationMinutes, setExamDurationMinutes] = useState(60);
  const [questionType, setQuestionType] = useState("True / False (T/F)");
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("True");

  const [examQuestions, setExamQuestions] = useState(() => buildInitialQuestionBank());
  const [examBannerMsg, setExamBannerMsg] = useState("");

  const [savedExams, setSavedExams] = useState(() => {
    const saved = safeReadJson(TEACHER_EXAMS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [materialType, setMaterialType] = useState("PPT");
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialFileName, setMaterialFileName] = useState("");
  const [materialMsg, setMaterialMsg] = useState("");
  const [uploadedMaterials, setUploadedMaterials] = useState(() => {
    const saved = safeReadJson(TEACHER_UPLOADS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [teacherAutoExamScores] = useState(() => {
    const a = safeReadJson("ethio_uni_hub_teacher_exam_scores_v1", []);
    const b = safeReadJson("ethio_uni_hub_exam_submissions_v1", []);
    return [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])];
  });

  async function syncAllSentStudents() {
    const storageStudents = readStudentsFromWebStorages();
    const apiStudents = await fetchStudentsFromBackendApi();
    const merged = cleanAndDedupeStudents([...storageStudents, ...apiStudents]);
    setStudentList(merged);
    safeWriteJson(CLEAN_STUDENTS_KEY, merged);
    if (merged.length > 0) {
      setSelectedStudentId((prev) => prev || merged[0].studentId);
      setGradeBatchCode((prev) => prev || merged[0].batch || "");
    } else {
      setSelectedStudentId("");
      setGradeBatchCode("");
    }
  }

  function handlePurgeAllTeachersAndStudents() {
    const storages = [];
    try { if (window.localStorage) storages.push(window.localStorage); } catch {}
    try { if (window.sessionStorage) storages.push(window.sessionStorage); } catch {}

    for (const st of storages) {
      try {
        const keysToRemove = [];
        for (let i = 0; i < st.length; i += 1) {
          const k = st.key(i);
          if (!k) continue;
          const lk = k.toLowerCase();
          if (
            lk.includes("batch") ||
            lk.includes("student") ||
            lk.includes("assign") ||
            lk.includes("head") ||
            lk.includes("teacher") ||
            lk.includes("course")
          ) {
            keysToRemove.push(k);
          }
        }
        for (const k of keysToRemove) {
          st.removeItem(k);
        }
      } catch {}
    }

    setStudentList([]);
    safeWriteJson(CLEAN_STUDENTS_KEY, []);
    setSelectedStudentId("");
    setGradeBatchCode("");
    setCleanNoticeMsg("በDepartment Head ስር ያሉ መምህራን እና ተማሪዎች በሙሉ ተወግደዋል/ጸድተዋል።");
  }

  useEffect(() => {
    syncAllSentStudents();
    const onStorage = () => { syncAllSentStudents(); };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
    };
  }, [user]);

  useEffect(() => {
    safeWriteJson(TEACHER_GRADES_KEY, gradeRows);
  }, [gradeRows]);

  useEffect(() => {
    safeWriteJson(TEACHER_QUESTIONS_KEY, examQuestions);
  }, [examQuestions]);

  useEffect(() => {
    safeWriteJson(TEACHER_EXAMS_KEY, savedExams);
  }, [savedExams]);

  useEffect(() => {
    safeWriteJson(TEACHER_UPLOADS_KEY, uploadedMaterials);
  }, [uploadedMaterials]);

  const availableBatches = useMemo(() => {
    const set = new Set();
    for (const s of studentList) {
      if (s.batch) set.add(s.batch);
    }
    return Array.from(set);
  }, [studentList]);

  const filteredBatchStudents = useMemo(() => {
    if (selectedBatchFilter === "ALL") return studentList;
    return studentList.filter((s) => s.batch === selectedBatchFilter);
  }, [studentList, selectedBatchFilter]);

  const groupedByBatch = useMemo(() => {
    const map = new Map();
    for (const s of filteredBatchStudents) {
      const bName = s.batch || "SEM2-BATCH-2";
      if (!map.has(bName)) {
        map.set(bName, []);
      }
      map.get(bName).push(s);
    }
    return Array.from(map.entries()).map(([batchName, students]) => ({
      batchName,
      students,
    }));
  }, [filteredBatchStudents]);

  const studentsInSelectedGradeBatch = useMemo(() => {
    if (!gradeBatchCode) return studentList;
    const list = studentList.filter((s) => s.batch === gradeBatchCode);
    return list.length > 0 ? list : studentList;
  }, [studentList, gradeBatchCode]);

  const selectedStudent = useMemo(() => {
    return (
      studentsInSelectedGradeBatch.find((s) => s.studentId === selectedStudentId) ||
      studentList.find((s) => s.studentId === selectedStudentId) ||
      studentsInSelectedGradeBatch[0] ||
      null
    );
  }, [studentsInSelectedGradeBatch, studentList, selectedStudentId]);

  const navItems = [
    { key: "batches", label: "ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር" },
    { key: "grades", label: "Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ" },
    { key: "materials", label: "PPT፣ PDF እና Assignment ጫን" },
    { key: "exam", label: "ፈተና ማዘጋጀት (T/F, Choice, Blankspace)" },
  ];

  function handleBatchSelectForGrading(bCode) {
    setGradeBatchCode(bCode);
    const matching = bCode ? studentList.filter((s) => s.batch === bCode) : studentList;
    if (matching.length > 0) {
      setSelectedStudentId(matching[0].studentId);
    }
  }

  function upsertComponentScore(componentKey, rawValue, labelText) {
    if (!selectedStudent) {
      setGradeStatusMsg("እባክዎ መጀመሪያ ከ Batch ውስጥ ተማሪ ይምረጡ።");
      return;
    }
    if (rawValue === "" || Number.isNaN(Number(rawValue))) {
      setGradeStatusMsg("እባክዎ የ " + labelText + " ውጤት በቁጥር በትክክል ያስገቡ።");
      return;
    }
    const numVal = Number(rawValue);
    const courseVal = (gradeCourseSlot || courseCodeInput || selectedStudent.course || "ITEC3102").trim();
    const batchVal = (gradeBatchCode || selectedStudent.batch || "").trim();

    setGradeRows((prev) => {
      const idx = prev.findIndex(
        (r) => r.studentId === selectedStudent.studentId && r.course === courseVal && r.batch === batchVal
      );
      if (idx >= 0) {
        const current = prev[idx];
        const nextRow = {
          ...current,
          batch: batchVal,
          course: courseVal,
          [componentKey]: numVal,
        };
        nextRow.total = Number(nextRow.mid || 0) + Number(nextRow.assignment || 0) + Number(nextRow.final || 0);
        const copy = [...prev];
        copy[idx] = nextRow;
        return copy;
      }
      const freshRow = {
        studentId: selectedStudent.studentId,
        fullName: selectedStudent.fullName,
        batch: batchVal,
        course: courseVal,
        mid: componentKey === "mid" ? numVal : 0,
        assignment: componentKey === "assignment" ? numVal : 0,
        final: componentKey === "final" ? numVal : 0,
        examScore: componentKey === "examScore" ? numVal : "",
        total: componentKey === "examScore" ? 0 : numVal,
        grade: "",
      };
      return [freshRow, ...prev];
    });

    setGradeStatusMsg(labelText + " (" + numVal + ") ለተማሪ " + selectedStudent.studentId + " — " + selectedStudent.fullName + " ተጭኗል።");
  }

  function handleAnnounceAllAndGrade() {
    if (!selectedStudent) {
      setGradeStatusMsg("እባክዎ መጀመሪያ ተማሪ ይምረጡ።");
      return;
    }
    const hasMid = midScoreInput !== "" && !Number.isNaN(Number(midScoreInput));
    const hasAssign = assignmentScoreInput !== "" && !Number.isNaN(Number(assignmentScoreInput));
    const hasFinal = finalScoreInput !== "" && !Number.isNaN(Number(finalScoreInput));

    if (!hasMid || !hasAssign || !hasFinal) {
      setGradeStatusMsg("Grade ለመስጠት Mid፣ Assignment እና Final ሶስቱም ውጤቶች በቁጥር መሞላት አለባቸው።");
      return;
    }

    const m = Number(midScoreInput);
    const a = Number(assignmentScoreInput);
    const f = Number(finalScoreInput);
    const total = m + a + f;
    const assignedGrade = computeGradeFromBoundaries(total, {
      aPlus: gradeAPlusMin,
      a: gradeAMin,
      bPlus: gradeBPlusMin,
      b: gradeBMin,
      c: gradeCMin,
      d: gradeDMin,
    });
    const courseVal = (gradeCourseSlot || courseCodeInput || selectedStudent.course || "ITEC3102").trim();
    const batchVal = (gradeBatchCode || selectedStudent.batch || "").trim();

    setGradeRows((prev) => [
      {
        studentId: selectedStudent.studentId,
        fullName: selectedStudent.fullName,
        batch: batchVal,
        course: courseVal,
        mid: m,
        assignment: a,
        final: f,
        examScore: examScoreInput !== "" ? Number(examScoreInput) : "",
        total,
        grade: assignedGrade,
      },
      ...prev,
    ]);

    setGradeStatusMsg("ውጤት እና Grade (" + assignedGrade + ") ለ " + selectedStudent.studentId + " (" + selectedStudent.fullName + ") ተሳውቋል።");
  }

  function handleAddQuestion() {
    if (!questionText.trim()) {
      setExamBannerMsg("እባክዎ ጥያቄውን ያስገቡ።");
      return;
    }
    const options = questionType === "Choice" ? [optionA, optionB, optionC, optionD].map((x) => x.trim()).filter(Boolean) : [];
    const newQ = {
      id: Date.now(),
      type: questionType,
      question: questionText.trim(),
      options,
      answer: correctAnswer.trim() || (questionType === "True / False (T/F)" ? "True" : ""),
    };
    setExamQuestions((prev) => [...prev, newQ]);
    setQuestionText("");
    setOptionA("");
    setOptionB("");
    setOptionC("");
    setOptionD("");
    setExamBannerMsg("ጥያቄ ተጨምሯል (ጠቅላላ የተዘጋጁ ጥያቄዎች: " + (examQuestions.length + 1) + ")።");
  }

  function handleSaveAndSendExamToAllStudents() {
    const cCode = (examCourseCode || courseCodeInput || "ITEC3102").trim().toUpperCase();
    const vCode = (examVerificationCode || "").trim().toUpperCase();
    const dur = Number(examDurationMinutes) || 60;
    const targetBatch = gradeBatchCode || selectedBatchFilter || "ALL";
    const questionsToSend = examQuestions;
    const nowIso = new Date().toISOString();
    const expiresAtMs = Date.now() + dur * 60 * 1000;

    const normalizedQs = questionsToSend.map((q, i) => ({
      id: q.id || (i + 1),
      type: q.type && q.type.includes("Choice") ? "Choice" : (q.type && q.type.includes("Blank") ? "Blankspace" : "T/F"),
      prompt: q.question || q.prompt || "",
      choices: Array.isArray(q.options) ? q.options : (Array.isArray(q.choices) ? q.choices : []),
      answer: q.answer || "",
    }));

    const newExam = {
      id: Date.now(),
      courseCode: cCode,
      batchCode: targetBatch,
      verificationCode: vCode,
      durationMinutes: dur,
      questionCount: normalizedQs.length,
      questions: normalizedQs,
      sentToAllStudents: true,
      createdAt: nowIso,
      expiresAt: expiresAtMs,
      sentAt: nowIso,
    };

    setSavedExams((prev) => [newExam, ...prev]);

    const existingStudentExams = safeReadJson(STUDENT_EXAMS_KEY, []);
    safeWriteJson(
      STUDENT_EXAMS_KEY,
      Array.isArray(existingStudentExams) ? [newExam, ...existingStudentExams] : [newExam]
    );

    const existingPublished = safeReadJson(PUBLISHED_EXAMS_KEY, []);
    safeWriteJson(
      PUBLISHED_EXAMS_KEY,
      Array.isArray(existingPublished) ? [newExam, ...existingPublished] : [newExam]
    );

    if (typeof fetch === "function") {
      fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newExam),
      }).catch(() => {});
    }

    const targetStudents = targetBatch === "ALL" ? studentList : studentList.filter((s) => s.batch === targetBatch);
    setExamBannerMsg("ፈተና (" + cCode + " | Code: " + vCode + " | " + dur + " ደቂቃ | " + normalizedQs.length + " ጥያቄዎች) ለ " + targetStudents.length + " ተማሪዎች ተልኳል።");
  }

  function handleUploadMaterial() {
    const newUpload = {
      id: Date.now(),
      type: materialType,
      title: materialTitle.trim() || materialFileName || materialType + " Material",
      fileName: materialFileName || "",
      course: (courseCodeInput || examCourseCode || "").trim().toUpperCase(),
      batch: gradeBatchCode || selectedBatchFilter || "ALL",
      uploadedAt: new Date().toISOString(),
    };
    setUploadedMaterials((prev) => [newUpload, ...prev]);
    setMaterialMsg(newUpload.type + " (" + newUpload.title + ") ተጭኗል።");
    setMaterialTitle("");
    setMaterialFileName("");
  }

  function handleRefresh() {
    syncAllSentStudents();
    if (activeTab === "exam") {
      handleSaveAndSendExamToAllStudents();
    }
  }

  const totalWeight = Number(midWeight || 0) + Number(assignmentWeight || 0) + Number(finalWeight || 0);

  return (
    <div style={{ maxWidth: "1180px", margin: "20px auto", padding: "16px", color: "#f8fafc" }}>
      <div style={{ padding: "18px 22px", borderRadius: "14px", background: "linear-gradient(135deg, #1d4ed8 0%, #0f172a 65%, #1e293b 100%)", border: "1px solid #3b82f6", marginBottom: "14px", boxShadow: "0 10px 25px rgba(15, 23, 42, 0.45)" }}>
        <div style={{ fontSize: "1.35rem", fontWeight: "800", color: "#ffffff", letterSpacing: "0.2px" }}>
          እንኳን ወደ እንጅባራ ዩኒቨርሲቲ በደህና መጡ
        </div>
        <div style={{ fontSize: "0.92rem", color: "#dbeafe", marginTop: "4px" }}>
          የመምህራን እና የኮርስ አስተዳደር ማዕከል • {teacherName}
        </div>
      </div>

      <div style={{ padding: "18px 20px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: 0 }}>የመምህር ዳሽቦርድ (Teacher Dashboard)</h2>
          <div style={{ fontSize: "0.92rem", color: "#e2e8f0", marginTop: "4px", fontWeight: "600" }}>
            {teacherName} • Batches: {availableBatches.length} • Students: {studentList.length}
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            style={{ padding: "9px 12px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", minWidth: "260px" }}
          >
            <option value="batches">ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር</option>
            <option value="grades">Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ</option>
            <option value="materials">PPT፣ PDF እና Assignment ጫን</option>
            <option value="exam">ፈተና ማዘጋጀት (T/F, Choice, Blankspace)</option>
          </select>
          <button
            type="button"
            onClick={handleRefresh}
            style={{ padding: "9px 16px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
          >
            አድስ
          </button>
          <button
            type="button"
            onClick={handlePurgeAllTeachersAndStudents}
            style={{ padding: "9px 14px", borderRadius: "8px", background: "#d97706", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}
          >
            ሁሉንም አጽዳ
          </button>
          {typeof onLogout === "function" && (
            <button type="button" onClick={onLogout} style={{ padding: "9px 14px", borderRadius: "8px", background: "#dc2626", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}>
              ውጣ
            </button>
          )}
        </div>
      </div>

      {cleanNoticeMsg && (
        <div style={{ marginTop: "10px", padding: "10px 14px", borderRadius: "8px", background: "rgba(217,119,6,0.2)", border: "1px solid #d97706", color: "#fde68a", fontSize: "0.9rem", fontWeight: "600" }}>
          {cleanNoticeMsg}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "10px", marginTop: "14px" }}>
        {navItems.map((item) => {
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              style={{
                padding: "12px 14px",
                borderRadius: "10px",
                textAlign: "left",
                cursor: "pointer",
                fontWeight: "700",
                border: isActive ? "1px solid #3b82f6" : "1px solid #334155",
                background: isActive ? "#2563eb" : "#0f172a",
                color: "#fff",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {activeTab === "batches" && (
        <div style={{ marginTop: "16px", padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" }}>
            <h3 style={{ margin: 0 }}>ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር ({teacherName})</h3>
            <select
              value={selectedBatchFilter}
              onChange={(e) => setSelectedBatchFilter(e.target.value)}
              style={{ padding: "7px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}
            >
              <option value="ALL">ሁሉም Batch ({studentList.length})</option>
              {availableBatches.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {groupedByBatch.length === 0 ? (
            <div style={{ padding: "12px", borderRadius: "8px", background: "#1e293b", fontSize: "0.9rem", opacity: 0.85 }}>
              ከ Department Head የተላከ ተማሪ እስካሁን አልተገኘም። Department Head ተማሪ ሲልክ እዚህ ይታያል።
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {groupedByBatch.map((grp) => (
                <div
                  key={grp.batchName}
                  style={{ padding: "14px", borderRadius: "10px", background: "#111827", border: "1px solid #334155" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
                    <div style={{ fontWeight: "700", fontSize: "1rem", color: "#93c5fd" }}>
                      Batch: {grp.batchName}
                    </div>
                    <div style={{ fontSize: "0.85rem", padding: "3px 10px", borderRadius: "999px", background: "#1e3a8a", color: "#dbeafe", fontWeight: "700" }}>
                      ተማሪዎች: {grp.students.length}
                    </div>
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
                      <thead>
                        <tr style={{ textAlign: "left", borderBottom: "1px solid #334155", color: "#cbd5e1" }}>
                          <th style={{ padding: "8px" }}>#</th>
                          <th style={{ padding: "8px" }}>Batch</th>
                          <th style={{ padding: "8px" }}>Course</th>
                          <th style={{ padding: "8px" }}>Student ID</th>
                          <th style={{ padding: "8px" }}>Full Name</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(Array.isArray(grp.students) ? grp.students : []).map((st, idx) => (
                          <tr key={(st.batch || "") + "-" + (st.studentId || "") + "-" + idx} style={{ borderBottom: "1px solid #1e293b" }}>
                            <td style={{ padding: "8px", color: "#94a3b8" }}>{idx + 1}</td>
                            <td style={{ padding: "8px" }}>{st.batch}</td>
                            <td style={{ padding: "8px" }}>{st.course}</td>
                            <td style={{ padding: "8px", fontWeight: "700" }}>{st.studentId}</td>
                            <td style={{ padding: "8px" }}>{st.fullName}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "grades" && (
        <div style={{ marginTop: "16px", padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ</h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "12px" }}>
            <select
              value={(selectedStudent && selectedStudent.studentId) || ""}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            >
              <option value="">-- ተማሪ ይምረጡ --</option>
              {studentsInSelectedGradeBatch.map((st, idx) => (
                <option key={(st.studentId || "") + "-" + idx} value={st.studentId}>
                  {st.studentId} — {st.fullName}
                </option>
              ))}
            </select>
            <input type="text" value={(selectedStudent && selectedStudent.studentId) || ""} readOnly placeholder="Student ID" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" value={courseCodeInput} onChange={(e) => setCourseCodeInput(e.target.value)} placeholder="Course Code" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <select
              value={gradeBatchCode}
              onChange={(e) => handleBatchSelectForGrading(e.target.value)}
              style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            >
              <option value="">-- Batch ይምረጡ --</option>
              {availableBatches.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div style={{ padding: "12px 14px", borderRadius: "8px", background: "#1e293b", marginBottom: "14px", fontSize: "0.88rem" }}>
            <div style={{ fontWeight: "700", marginBottom: "6px" }}>የተፈተኑ ተማሪዎች ID እና Score (ከፈተና Submit በኋላ በራሱ ወደ መምህሩ የሚመጣ)</div>
            {teacherAutoExamScores.length > 0 ? (
              <div style={{ color: "#93c5fd" }}>
                {teacherAutoExamScores.map((s) => ((s.studentId || "") + " | " + (s.courseCode || "") + " | Score: " + (s.scoreText || ((s.score ?? 0) + " / " + (s.total ?? 30))))).join(" • ")}
              </div>
            ) : (
              <div style={{ opacity: 0.8 }}>እስካሁን ፈተና Submit ያደረገ ተማሪ የለም። (ለምሳሌ: INU1600702 | ITEC3102 | Score: 6 / 30)</div>
            )}
          </div>

          <div style={{ padding: "14px", borderRadius: "8px", background: "#1e293b", marginBottom: "14px" }}>
            <div style={{ fontWeight: "700", marginBottom: "10px", fontSize: "0.92rem" }}>የውጤት ክብደት (Weights) እና የGrade ገደብ (Boundaries) ማስተካከያ</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "10px", marginBottom: "10px" }}>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>Mid Weight (%)</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={midWeight} onChange={(e) => setMidWeight(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>Assignment Weight (%)</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={assignmentWeight} onChange={(e) => setAssignmentWeight(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>Final Weight (%)</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={finalWeight} onChange={(e) => setFinalWeight(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>A+ Min</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={gradeAPlusMin} onChange={(e) => setGradeAPlusMin(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>A Min</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={gradeAMin} onChange={(e) => setGradeAMin(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>B+ Min</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={gradeBPlusMin} onChange={(e) => setGradeBPlusMin(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>B Min</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={gradeBMin} onChange={(e) => setGradeBMin(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>C Min</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={gradeCMin} onChange={(e) => setGradeCMin(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
              <div>
                <div style={{ fontSize: "0.78rem", color: "#cbd5e1", marginBottom: "4px" }}>D Min</div>
                <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={gradeDMin} onChange={(e) => setGradeDMin(Number(sanitizeNumericInput(e.target.value)) || 0)} style={{ width: "100%", padding: "7px 8px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569" }} />
              </div>
            </div>
            <div style={{ fontSize: "0.82rem", color: "#cbd5e1" }}>
              ጠቅላላ ክብደት: {totalWeight}% (Mid: {midWeight}% • Assignment: {assignmentWeight}% • Final: {finalWeight}%)
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "12px" }}>
            <input type="text" inputMode="decimal" onKeyDown={allowOnlyNumberKeyDown} placeholder="Mid ውጤት (ቁጥር)" value={midScoreInput} onChange={(e) => setMidScoreInput(sanitizeNumericInput(e.target.value))} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" inputMode="decimal" onKeyDown={allowOnlyNumberKeyDown} placeholder="Assignment ውጤት (ቁጥር)" value={assignmentScoreInput} onChange={(e) => setAssignmentScoreInput(sanitizeNumericInput(e.target.value))} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" inputMode="decimal" onKeyDown={allowOnlyNumberKeyDown} placeholder="Final ውጤት (ቁጥር)" value={finalScoreInput} onChange={(e) => setFinalScoreInput(sanitizeNumericInput(e.target.value))} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" inputMode="decimal" onKeyDown={allowOnlyNumberKeyDown} placeholder="የፈተና ውጤት (ቁጥር)" value={examScoreInput} onChange={(e) => setExamScoreInput(sanitizeNumericInput(e.target.value))} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" placeholder="Exam / Course Slot" value={gradeCourseSlot} onChange={(e) => setGradeCourseSlot(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "14px" }}>
            <button type="button" onClick={() => upsertComponentScore("mid", midScoreInput, "Mid ውጤት")} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Mid ጫን</button>
            <button type="button" onClick={() => upsertComponentScore("assignment", assignmentScoreInput, "Assignment ውጤት")} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Assign ጫን</button>
            <button type="button" onClick={() => upsertComponentScore("final", finalScoreInput, "Final ውጤት")} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Final ጫን</button>
            <button type="button" onClick={() => upsertComponentScore("examScore", examScoreInput, "የፈተና ውጤት")} style={{ padding: "9px 14px", borderRadius: "8px", background: "#7c3aed", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>ፈተና ጫን</button>
            <button type="button" onClick={handleAnnounceAllAndGrade} style={{ padding: "9px 18px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>ውጤት አሳውቅ ለተማሪ</button>
          </div>

          {gradeStatusMsg && (
            <div style={{ marginBottom: "12px", padding: "8px 12px", borderRadius: "8px", background: "rgba(22,163,74,0.2)", color: "#bbf7d0", fontSize: "0.88rem" }}>
              {gradeStatusMsg}
            </div>
          )}

          {gradeRows.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid #334155", color: "#cbd5e1" }}>
                    <th style={{ padding: "10px 8px" }}>Student ID</th>
                    <th style={{ padding: "10px 8px" }}>Full Name</th>
                    <th style={{ padding: "10px 8px" }}>Batch</th>
                    <th style={{ padding: "10px 8px" }}>Course</th>
                    <th style={{ padding: "10px 8px" }}>Mid</th>
                    <th style={{ padding: "10px 8px" }}>Assignment</th>
                    <th style={{ padding: "10px 8px" }}>Final</th>
                    <th style={{ padding: "10px 8px" }}>Exam</th>
                    <th style={{ padding: "10px 8px" }}>Total</th>
                    <th style={{ padding: "10px 8px" }}>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {gradeRows.map((row, idx) => (
                    <tr key={(row.studentId || "") + "-" + idx} style={{ borderBottom: "1px solid #1e293b" }}>
                      <td style={{ padding: "10px 8px" }}>{row.studentId}</td>
                      <td style={{ padding: "10px 8px" }}>{row.fullName}</td>
                      <td style={{ padding: "10px 8px" }}>{row.batch || ""}</td>
                      <td style={{ padding: "10px 8px" }}>{row.course}</td>
                      <td style={{ padding: "10px 8px" }}>{row.mid}</td>
                      <td style={{ padding: "10px 8px" }}>{row.assignment}</td>
                      <td style={{ padding: "10px 8px" }}>{row.final}</td>
                      <td style={{ padding: "10px 8px" }}>{row.examScore !== "" && row.examScore !== undefined ? row.examScore : "-"}</td>
                      <td style={{ padding: "10px 8px", fontWeight: "700" }}>{row.total}</td>
                      <td style={{ padding: "10px 8px", fontWeight: "700" }}>{row.grade || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "materials" && (
        <div style={{ marginTop: "16px", padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>PPT፣ PDF እና Assignment ጫን (Uploads)</h3>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", marginBottom: "12px" }}>
            <select value={materialType} onChange={(e) => setMaterialType(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}>
              <option value="PPT">PPT</option>
              <option value="PDF">PDF</option>
              <option value="Assignment">Assignment</option>
            </select>
            <input type="text" value={materialTitle} onChange={(e) => setMaterialTitle(e.target.value)} placeholder="ርዕስ / Title" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            <input type="file" onChange={(e) => setMaterialFileName((e.target.files && e.target.files[0] && e.target.files[0].name) || "")} style={{ padding: "7px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            <button type="button" onClick={handleUploadMaterial} style={{ padding: "8px 16px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>ጫን</button>
          </div>
          {materialMsg && <div style={{ marginBottom: "10px", color: "#93c5fd", fontWeight: "600" }}>{materialMsg}</div>}
          {uploadedMaterials.length > 0 && (
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.9rem" }}>
              {uploadedMaterials.map((up) => (
                <li key={up.id} style={{ marginBottom: "4px" }}>
                  <strong>{up.type}</strong> — {up.title} {up.fileName ? ("(" + up.fileName + ")") : ""} {up.course ? ("• " + up.course) : ""} {up.batch ? ("• " + up.batch) : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activeTab === "exam" && (
        <div style={{ marginTop: "16px" }}>
          {examBannerMsg && (
            <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(22,101,52,0.45)", border: "1px solid #15803d", color: "#dcfce7", marginBottom: "14px", fontWeight: "600" }}>
              {examBannerMsg}
            </div>
          )}

          <div style={{ padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
            <h3 style={{ marginTop: 0 }}>ፈተና ማዘጋጀት (T/F, Choice, Blankspace + Course Code + Verification + ሰዓት)</h3>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "10px" }}>
              <input type="text" value={examCourseCode} onChange={(e) => setExamCourseCode(e.target.value)} placeholder="Course Code" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <input type="text" value={examVerificationCode} onChange={(e) => setExamVerificationCode(e.target.value)} placeholder="Verification Code" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <input type="text" inputMode="numeric" onKeyDown={allowOnlyNumberKeyDown} value={examDurationMinutes} onChange={(e) => setExamDurationMinutes(sanitizeNumericInput(e.target.value))} placeholder="60" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <select value={questionType} onChange={(e) => setQuestionType(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}>
                <option value="True / False (T/F)">True / False (T/F)</option>
                <option value="Choice">Choice</option>
                <option value="Blankspace">Blankspace</option>
              </select>
            </div>

            <input type="text" value={questionText} onChange={(e) => setQuestionText(e.target.value)} placeholder="ጥያቄውን ያስገቡ..." style={{ width: "100%", padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155", marginBottom: "10px" }} />

            {questionType === "Choice" && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "8px", marginBottom: "10px" }}>
                <input type="text" value={optionA} onChange={(e) => setOptionA(e.target.value)} placeholder="Option A" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
                <input type="text" value={optionB} onChange={(e) => setOptionB(e.target.value)} placeholder="Option B" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
                <input type="text" value={optionC} onChange={(e) => setOptionC(e.target.value)} placeholder="Option C" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
                <input type="text" value={optionD} onChange={(e) => setOptionD(e.target.value)} placeholder="Option D" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              </div>
            )}

            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", marginBottom: "14px" }}>
              <input type="text" value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} placeholder="Correct Answer" style={{ flex: 1, minWidth: "220px", padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <button type="button" onClick={handleAddQuestion} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
                + ጥያቄ ጨምር
              </button>
              <button type="button" onClick={handleSaveAndSendExamToAllStudents} style={{ padding: "9px 16px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
                ፈተና አስቀምጥ & ለሁሉም ተማሪ ላክ
              </button>
            </div>

            {examQuestions.length > 0 && (
              <div style={{ marginBottom: "12px", fontSize: "0.88rem" }}>
                <div style={{ fontWeight: "700", marginBottom: "4px" }}>የቀደሙ እና የተጨመሩ ጥያቄዎች ({examQuestions.length}):</div>
                <ol style={{ margin: 0, paddingLeft: "20px" }}>
                  {examQuestions.map((q, idx) => (
                    <li key={(q.id || idx) + "-" + idx} style={{ marginBottom: "3px" }}>
                      [{q.type}] {q.question} {q.answer ? ("— Ans: " + q.answer) : ""}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div style={{ fontWeight: "700", marginBottom: "6px" }}>የተዘጋጁ እና የተላኩ ፈተናዎች ({savedExams.length}):</div>
            <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.9rem" }}>
              {savedExams.map((ex) => (
                <li key={ex.id} style={{ marginBottom: "4px" }}>
                  <strong>{ex.courseCode}</strong> | Batch: {ex.batchCode} | Verification: <span style={{ padding: "2px 6px", borderRadius: "4px", background: "#1e3a8a", color: "#93c5fd", fontWeight: "700" }}>{ex.verificationCode}</span> | ሰዓት/ደቂቃ: {ex.durationMinutes} ደቂቃ | ጥያቄዎች: {ex.questionCount}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
