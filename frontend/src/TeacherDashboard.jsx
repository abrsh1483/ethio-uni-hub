import { DISTRIBUTED_SYSTEMS_EXAM_BANK, gradeExamSubmission } from "./distributedSystemsExamBank";
import React, { useEffect, useMemo, useState } from "react";

const SENT_STUDENTS_KEYS = [
  "ethio_uni_hub_sent_batch_students_v1",
  "ethio_uni_hub_dept_sent_students_v1",
  "ethio_uni_hub_assigned_students_v1",
  "ethio_uni_hub_teacher_batches_v1",
  "ethio_uni_hub_dept_batches_v1",
];

const TEACHER_EXAMS_KEY = "ethio_uni_hub_teacher_exams_v1";
const STUDENT_EXAMS_KEY = "ethio_uni_hub_student_available_exams_v1";
const TEACHER_QUESTIONS_KEY = "ethio_uni_hub_teacher_questions_v1";
const TEACHER_UPLOADS_KEY = "ethio_uni_hub_teacher_uploads_v1";
const TEACHER_GRADES_KEY = "ethio_uni_hub_teacher_grades_v1";

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function readDepartmentHeadSentStudents(teacherUser) {
  const collected = [];
  const tName = String((teacherUser && (teacherUser.username || teacherUser.full_name)) || "").trim().toLowerCase();

  for (const k of SENT_STUDENTS_KEYS) {
    const parsed = safeReadJson(k, []);
    if (!Array.isArray(parsed)) continue;
    for (const item of parsed) {
      if (!item) continue;
      if (Array.isArray(item.students)) {
        for (const st of item.students) {
          if (!st) continue;
          collected.push({
            batch: String(st.batch || st.batchCode || st.batch_code || item.batch || item.batchCode || item.batch_code || "").trim(),
            course: String(st.course || st.courseCode || st.course_code || item.course || item.courseCode || item.course_code || "Assigned Course").trim(),
            studentId: String(st.studentId || st.student_id || st.id || "").trim(),
            fullName: String(st.fullName || st.full_name || st.name || "").trim(),
            teacher: String(st.teacher || item.teacher || item.teacherName || item.teacher_name || "").trim(),
          });
        }
      } else {
        collected.push({
          batch: String(item.batch || item.batchCode || item.batch_code || "").trim(),
          course: String(item.course || item.courseCode || item.course_code || "Assigned Course").trim(),
          studentId: String(item.studentId || item.student_id || item.id || "").trim(),
          fullName: String(item.fullName || item.full_name || item.name || "").trim(),
          teacher: String(item.teacher || item.teacherName || item.teacher_name || "").trim(),
        });
      }
    }
  }

  const filtered = collected.filter((s) => {
    const hasStudent = Boolean(s.studentId || s.fullName);
    if (!hasStudent) return false;
    if (!tName || !s.teacher) return true;
    const stLower = s.teacher.toLowerCase();
    return stLower.includes(tName) || tName.includes(stLower);
  });

  const seen = new Set();
  return filtered.filter((s) => {
    const key = (s.batch || "") + "|" + (s.studentId || "") + "|" + (s.fullName || "");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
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
  const [studentList, setStudentList] = useState(() => readDepartmentHeadSentStudents(user));
  const [selectedBatchFilter, setSelectedBatchFilter] = useState("ALL");
  const [gradeBatchCode, setGradeBatchCode] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [courseCodeInput, setCourseCodeInput] = useState("");
  const [gradeCourseSlot, setGradeCourseSlot] = useState("");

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

  const [examCourseCode, setExamCourseCode] = useState(DISTRIBUTED_SYSTEMS_EXAM_BANK.defaultCourseCode);
  const [examVerificationCode, setExamVerificationCode] = useState(DISTRIBUTED_SYSTEMS_EXAM_BANK.defaultVerificationCode);
  const [examDurationMinutes, setExamDurationMinutes] = useState(String(DISTRIBUTED_SYSTEMS_EXAM_BANK.defaultDurationMinutes));
  const [questionType, setQuestionType] = useState("True / False (T/F)");
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("True");

  const [examQuestions, setExamQuestions] = useState(() => {
    const saved = safeReadJson(TEACHER_QUESTIONS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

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

  const syncStudentsFromStorage = () => {
    const loaded = readDepartmentHeadSentStudents(user);
    setStudentList(loaded);
    if (loaded.length > 0) {
      if (!selectedStudentId) {
        setSelectedStudentId(loaded[0].studentId);
      }
      if (!gradeBatchCode && loaded[0].batch) {
        setGradeBatchCode(loaded[0].batch);
      }
      if (!courseCodeInput && loaded[0].course && loaded[0].course !== "Assigned Course") {
        setCourseCodeInput(loaded[0].course);
        if (!examCourseCode) setExamCourseCode(loaded[0].course);
      }
    }
  };

  useEffect(() => {
    syncStudentsFromStorage();
    const onStorage = () => syncStudentsFromStorage();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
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

  const handleBatchSelectForGrading = (bCode) => {
    setGradeBatchCode(bCode);
    const matching = bCode ? studentList.filter((s) => s.batch === bCode) : studentList;
    if (matching.length > 0) {
      setSelectedStudentId(matching[0].studentId);
    }
  };

  const upsertComponentScore = (componentKey, rawValue, labelText) => {
    if (!selectedStudent) {
      setGradeStatusMsg("እባክዎ መጀመሪያ ከ Batch ውስጥ ተማሪ ይምረጡ።");
      return;
    }
    if (rawValue === "" || Number.isNaN(Number(rawValue))) {
      setGradeStatusMsg("እባክዎ የ " + labelText + " ውጤት በትክክል ያስገቡ።");
      return;
    }
    const numVal = Number(rawValue);
    const courseVal = (gradeCourseSlot || courseCodeInput || selectedStudent.course || "Course").trim();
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
  };

  const handleAnnounceAllAndGrade = () => {
    if (!selectedStudent) {
      setGradeStatusMsg("እባክዎ መጀመሪያ ተማሪ ይምረጡ።");
      return;
    }
    const hasMid = midScoreInput !== "" && !Number.isNaN(Number(midScoreInput));
    const hasAssign = assignmentScoreInput !== "" && !Number.isNaN(Number(assignmentScoreInput));
    const hasFinal = finalScoreInput !== "" && !Number.isNaN(Number(finalScoreInput));

    if (!hasMid || !hasAssign || !hasFinal) {
      setGradeStatusMsg("Grade ለመስጠት Mid፣ Assignment እና Final ሶስቱም ውጤቶች መሞላት አለባቸው።");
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
    const courseVal = (gradeCourseSlot || courseCodeInput || selectedStudent.course || "Course").trim();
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
  };

  const handleAddQuestion = () => {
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
  };

  const handleSaveAndSendExamToAllStudents = () => {
    const cCode = (examCourseCode || courseCodeInput || "").trim().toUpperCase();
    const vCode = (examVerificationCode || "").trim().toUpperCase();
    const dur = Number(examDurationMinutes) || 60;
    const targetBatch = gradeBatchCode || selectedBatchFilter || "ALL";
    const questionsToSend = examQuestions;

    const newExam = {
      id: Date.now(),
      courseCode: cCode,
      batchCode: targetBatch,
      verificationCode: vCode,
      durationMinutes: dur,
      questionCount: questionsToSend.length,
      questions: questionsToSend,
      sentToAllStudents: true,
      sentAt: new Date().toISOString(),
    };

    setSavedExams((prev) => [newExam, ...prev]);

    const existingStudentExams = safeReadJson(STUDENT_EXAMS_KEY, []);
    const nextStudentExams = Array.isArray(existingStudentExams) ? [newExam, ...existingStudentExams] : [newExam];
    safeWriteJson(STUDENT_EXAMS_KEY, nextStudentExams);

    const targetStudents = targetBatch === "ALL" ? studentList : studentList.filter((s) => s.batch === targetBatch);
    setExamBannerMsg("ፈተና (" + cCode + " | Code: " + vCode + " | " + dur + " ደቂቃ | " + questionsToSend.length + " ጥያቄዎች) ለ " + targetStudents.length + " ተማሪዎች ተልኳል።");
  };

  const handleUploadMaterial = () => {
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
  };

  const handleRefresh = () => {
    syncStudentsFromStorage();
    if (activeTab === "exam") {
      handleSaveAndSendExamToAllStudents();
    }
  };

  return (
    <div style={{ maxWidth: "1180px", margin: "20px auto", padding: "16px", color: "#f8fafc" }}>
      <div style={{ padding: "18px 20px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: 0 }}>የመምህር ዳሽቦርድ (Teacher Dashboard)</h2>
          <div style={{ fontSize: "0.9rem", opacity: 0.85, marginTop: "4px" }}>
            {(user && (user.full_name || user.username)) || ""} • Batches: {availableBatches.length} • Students: {studentList.length}
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            style={{ padding: "9px 12px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", minWidth: "280px" }}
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
          {typeof onLogout === "function" && (
            <button type="button" onClick={onLogout} style={{ padding: "9px 14px", borderRadius: "8px", background: "#dc2626", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}>
              ውጣ
            </button>
          )}
        </div>
      </div>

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
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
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

          {filteredBatchStudents.length === 0 ? (
            <div style={{ padding: "12px", borderRadius: "8px", background: "#1e293b", fontSize: "0.9rem", opacity: 0.85 }}>
              ከ Department Head የተላከ ተማሪ እስካሁን አልተገኘም። Department Head ተማሪ ሲልክ እዚህ ይታያል።
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid #334155", color: "#cbd5e1" }}>
                    <th style={{ padding: "10px 8px" }}>Batch</th>
                    <th style={{ padding: "10px 8px" }}>Course</th>
                    <th style={{ padding: "10px 8px" }}>Student ID</th>
                    <th style={{ padding: "10px 8px" }}>Full Name</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatchStudents.map((st, idx) => (
                    <tr key={(st.batch || "") + "-" + (st.studentId || "") + "-" + idx} style={{ borderBottom: "1px solid #1e293b" }}>
                      <td style={{ padding: "10px 8px" }}>{st.batch}</td>
                      <td style={{ padding: "10px 8px" }}>{st.course}</td>
                      <td style={{ padding: "10px 8px", fontWeight: "700" }}>{st.studentId}</td>
                      <td style={{ padding: "10px 8px" }}>{st.fullName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "grades" && (
        <div style={{ marginTop: "16px", padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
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

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "10px" }}>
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
            <select
              value={(selectedStudent && selectedStudent.studentId) || ""}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            >
              <option value="">-- ተማሪ (ID & Name) ይምረጡ --</option>
              {studentsInSelectedGradeBatch.map((st, idx) => (
                <option key={(st.studentId || "") + "-" + idx} value={st.studentId}>
                  {st.studentId} — {st.fullName}
                </option>
              ))}
            </select>
            <input type="text" value={(selectedStudent && selectedStudent.studentId) || ""} readOnly placeholder="Student ID" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" value={(selectedStudent && selectedStudent.fullName) || ""} readOnly placeholder="Student Full Name" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" value={courseCodeInput} onChange={(e) => setCourseCodeInput(e.target.value)} placeholder="Course Code" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" value={gradeCourseSlot} onChange={(e) => setGradeCourseSlot(e.target.value)} placeholder="Exam / Course Slot" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "10px", marginBottom: "12px" }}>
            <div style={{ display: "flex", gap: "6px" }}>
              <input type="number" placeholder="Mid ውጤት" value={midScoreInput} onChange={(e) => setMidScoreInput(e.target.value)} style={{ flex: 1, padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <button type="button" onClick={() => upsertComponentScore("mid", midScoreInput, "Mid ውጤት")} style={{ padding: "9px 10px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700", whiteSpace: "nowrap" }}>Mid ጫን</button>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <input type="number" placeholder="Assignment ውጤት" value={assignmentScoreInput} onChange={(e) => setAssignmentScoreInput(e.target.value)} style={{ flex: 1, padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <button type="button" onClick={() => upsertComponentScore("assignment", assignmentScoreInput, "Assignment ውጤት")} style={{ padding: "9px 10px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700", whiteSpace: "nowrap" }}>Assign ጫን</button>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <input type="number" placeholder="Final ውጤት" value={finalScoreInput} onChange={(e) => setFinalScoreInput(e.target.value)} style={{ flex: 1, padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <button type="button" onClick={() => upsertComponentScore("final", finalScoreInput, "Final ውጤት")} style={{ padding: "9px 10px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700", whiteSpace: "nowrap" }}>Final ጫን</button>
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              <input type="number" placeholder="የፈተና ውጤት" value={examScoreInput} onChange={(e) => setExamScoreInput(e.target.value)} style={{ flex: 1, padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <button type="button" onClick={() => upsertComponentScore("examScore", examScoreInput, "የፈተና ውጤት")} style={{ padding: "9px 10px", borderRadius: "8px", background: "#7c3aed", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700", whiteSpace: "nowrap" }}>ፈተና ጫን</button>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", marginBottom: "14px" }}>
            <button type="button" onClick={handleAnnounceAllAndGrade} style={{ padding: "9px 18px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              ውጤት አሳውቅ ለተማሪ
            </button>
            <button type="button" onClick={() => upsertComponentScore("mid", midScoreInput, "Mid ውጤት")} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              Mid ብቻ አሳውቅ
            </button>
          </div>

          <div style={{ padding: "10px 12px", borderRadius: "8px", background: "#1e293b", marginBottom: "14px", fontSize: "0.85rem", display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
            <strong>Weights & Grade Boundaries:</strong>
            <span>Mid: <input type="number" value={midWeight} onChange={(e) => setMidWeight(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />%</span>
            <span>Assign: <input type="number" value={assignmentWeight} onChange={(e) => setAssignmentWeight(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />%</span>
            <span>Final: <input type="number" value={finalWeight} onChange={(e) => setFinalWeight(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />%</span>
            <span>A+: <input type="number" value={gradeAPlusMin} onChange={(e) => setGradeAPlusMin(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} /></span>
            <span>A: <input type="number" value={gradeAMin} onChange={(e) => setGradeAMin(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} /></span>
            <span>B+: <input type="number" value={gradeBPlusMin} onChange={(e) => setGradeBPlusMin(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} /></span>
            <span>B: <input type="number" value={gradeBMin} onChange={(e) => setGradeBMin(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} /></span>
            <span>C: <input type="number" value={gradeCMin} onChange={(e) => setGradeCMin(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} /></span>
            <span>D: <input type="number" value={gradeDMin} onChange={(e) => setGradeDMin(Number(e.target.value) || 0)} style={{ width: "52px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} /></span>
          </div>

          {teacherAutoExamScores.length > 0 && (
            <div style={{ marginBottom: "12px", fontSize: "0.85rem", color: "#93c5fd" }}>
              የተፈተኑ ተማሪዎች ውጤት: {teacherAutoExamScores.map((s, i) => ((s.studentName || "") + " (" + (s.studentId || "") + "): " + (s.scoreText || ((s.score ?? 0) + "/" + (s.total ?? 0))))).join(" • ")}
            </div>
          )}

          {gradeStatusMsg && (
            <div style={{ marginBottom: "12px", padding: "8px 12px", borderRadius: "8px", background: "rgba(22,163,74,0.2)", color: "#bbf7d0", fontSize: "0.88rem" }}>
              {gradeStatusMsg}
            </div>
          )}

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
              <input type="number" value={examDurationMinutes} onChange={(e) => setExamDurationMinutes(e.target.value)} placeholder="60" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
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
                <div style={{ fontWeight: "700", marginBottom: "4px" }}>የተጨመሩ ጥያቄዎች ({examQuestions.length}):</div>
                <ol style={{ margin: 0, paddingLeft: "20px" }}>
                  {examQuestions.map((q) => (
                    <li key={q.id} style={{ marginBottom: "3px" }}>
                      [{q.type}] {q.question} {q.answer ? ("— Ans: " + q.answer) : ""}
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
                  setAnswersReleasedToStudents((prev) => !prev);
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
