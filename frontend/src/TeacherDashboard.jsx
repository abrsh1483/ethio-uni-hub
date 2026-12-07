import React, { useMemo, useState } from "react";

const DEFAULT_STUDENTS = [
  { studentId: "INU1600702", fullName: "ABRHAM MINALE BELETE", batchCode: "SEM2-BATCH-1", courseCode: "ITEC3102" },
  { studentId: "INU1600703", fullName: "SELAMAWIT TADESSE ALEMU", batchCode: "SEM2-BATCH-1", courseCode: "ITEC3102" },
  { studentId: "INU1600704", fullName: "YOHANNES Kebede Girma", batchCode: "SEM2-BATCH-1", courseCode: "ITEC3102" },
  { studentId: "INU1600705", fullName: "MEKDES HAILE MARIAM", batchCode: "SEM2-BATCH-2", courseCode: "ITEC3102" },
  { studentId: "INU1600706", fullName: " Dawit Bekele Tesfaye", batchCode: "SEM2-BATCH-2", courseCode: "ITEC3102" },
];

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

function loadAllSentBatchStudents() {
  const fallback = [
    { batch: "SEM2-BATCH-2", course: "Assigned Course", studentId: "INU1600659", fullName: "ABEBAW YIHUN WORKNEH" },
    { batch: "SEM2-BATCH-2", course: "Assigned Course", studentId: "INU1600700", fullName: "ABRHAM BIRHAN GETAHUN" },
    { batch: "SEM2-BATCH-2", course: "Assigned Course", studentId: "INU1600702", fullName: "ABRHAM MINALE BELETE" },
    { batch: "SEM2-BATCH-2", course: "Assigned Course", studentId: "INU1600723", fullName: "ADDISU AYNIE BEYENE" },
    { batch: "SEM2-BATCH-1", course: "Assigned Course", studentId: "INU1600702", fullName: "ABRHAM MINALE BELETE" },
    { batch: "SEM2-BATCH-1", course: "Assigned Course", studentId: "INU1600703", fullName: "SELAMAWIT TADESSE ALEMU" },
  ];
  try {
    const keys = ["ethio_uni_hub_sent_batch_students_v1", "ethio_uni_hub_dept_sent_students_v1", "ethio_uni_hub_assigned_students_v1"];
    const collected = [];
    for (const k of keys) {
      const raw = JSON.parse(localStorage.getItem(k) || "[]");
      if (Array.isArray(raw)) collected.push(...raw);
    }
    if (collected.length === 0) return fallback;
    return collected.map((item) => ({
      batch: item.batch || item.batchCode || item.batch_code || "SEM2-BATCH-2",
      course: item.course || item.courseCode || item.course_code || "Assigned Course",
      studentId: item.studentId || item.student_id || item.id || "INU1600702",
      fullName: item.fullName || item.full_name || item.name || "ABRHAM MINALE BELETE",
    }));
  } catch {
    return fallback;
  }
}

export default function TeacherDashboard({ user, onLogout }) {
  const sentStudentsList = useMemo(() => loadAllSentBatchStudents(), []);
  const [activeTab, setActiveTab] = useState("batches");
  const [selectedBatchFilter, setSelectedBatchFilter] = useState("ALL");
  const [gradeBatchCode, setGradeBatchCode] = useState("SEM2-BATCH-1");
  const [selectedStudentId, setSelectedStudentId] = useState("INU1600702");
  const [courseCodeInput, setCourseCodeInput] = useState("ITEC3102");
  const [batchNotice, setBatchNotice] = useState("");

  const [midScoreInput, setMidScoreInput] = useState("");
  const [assignmentScoreInput, setAssignmentScoreInput] = useState("");
  const [finalScoreInput, setFinalScoreInput] = useState("");
  const [gradeNoticeMsg, setGradeNoticeMsg] = useState("");

  const [midWeight, setMidWeight] = useState(20);
  const [assignmentWeight, setAssignmentWeight] = useState(20);
  const [finalWeight, setFinalWeight] = useState(60);

  const [gradeAPlusMin, setGradeAPlusMin] = useState(90);
  const [gradeAMin, setGradeAMin] = useState(85);
  const [gradeBPlusMin, setGradeBPlusMin] = useState(75);
  const [gradeBMin, setGradeBMin] = useState(70);
  const [gradeCMin, setGradeCMin] = useState(50);
  const [gradeDMin, setGradeDMin] = useState(40);

  // Exam Creator state
  const [examCourseCode, setExamCourseCode] = useState("ITEC3102");
  const [examVerificationCode, setExamVerificationCode] = useState("DS2026");
  const [examBatchCode, setExamBatchCode] = useState("SEM2-BATCH-1");
  const [questionType, setQuestionType] = useState("Choice");
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [examQuestions, setExamQuestions] = useState([]);
  const [examSavedMsg, setExamSavedMsg] = useState("");

  // Materials state
  const [materialType, setMaterialType] = useState("PPT");
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialNote, setMaterialNote] = useState("");
  const [materialMsg, setMaterialMsg] = useState("");

  const [teacherAutoExamScores] = useState(() => {
    try {
      const a = JSON.parse(localStorage.getItem("ethio_uni_hub_teacher_exam_scores_v1") || "[]");
      const b = JSON.parse(localStorage.getItem("ethio_uni_hub_exam_submissions_v1") || "[]");
      return [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])];
    } catch {
      return [];
    }
  });

  const batchStudents = useMemo(() => {
    if (selectedBatchFilter === "ALL") return DEFAULT_STUDENTS;
    return DEFAULT_STUDENTS.filter((s) => s.batchCode === selectedBatchFilter);
  }, [selectedBatchFilter]);

  const studentsForGradeBatch = useMemo(() => {
    return DEFAULT_STUDENTS.filter((s) => s.batchCode === gradeBatchCode);
  }, [gradeBatchCode]);

  const selectedStudentObj = useMemo(() => {
    return (
      DEFAULT_STUDENTS.find((s) => s.studentId === selectedStudentId) ||
      studentsForGradeBatch[0] ||
      DEFAULT_STUDENTS[0]
    );
  }, [selectedStudentId, studentsForGradeBatch]);

  const navItems = [
    { key: "batches", label: "ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር" },
    { key: "grades", label: "Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ" },
    { key: "materials", label: "PPT፣ PDF እና Assignment ጫን" },
    { key: "exam", label: "ፈተና ማዘጋጀት (T/F, Choice, Blankspace)" },
  ];

  const totalWeight = useMemo(
    () => Number(midWeight || 0) + Number(assignmentWeight || 0) + Number(finalWeight || 0),
    [midWeight, assignmentWeight, finalWeight]
  );

  const handleSelectBatchForGrading = (batchVal) => {
    setGradeBatchCode(batchVal);
    const list = DEFAULT_STUDENTS.filter((s) => s.batchCode === batchVal);
    if (list.length > 0) {
      setSelectedStudentId(list[0].studentId);
    }
    setGradeNoticeMsg("Batch " + batchVal + " ተመርጧል — የተማሪዎች ID እና ስም ዝርዝር ታድሷል።");
  };

  const handleAnnounceMidOnly = () => {
    if (midScoreInput === "" || Number.isNaN(Number(midScoreInput))) {
      setGradeNoticeMsg("እባክዎ መጀመሪያ የ Mid ውጤት በትክክል ያስገቡ።");
      return;
    }
    const midVal = Number(midScoreInput);
    setGradeNoticeMsg(
      "የ Mid ውጤት (" + midVal + " / " + midWeight + ") ለተማሪ " + selectedStudentObj.studentId + " (" + selectedStudentObj.fullName.trim() + ") ተሳውቋል። (Grade የሚሰጠው Mid፣ Assignment እና Final ሶስቱም ሲሞሉ ብቻ ነው)"
    );
  };

  const handleAnnounceAllAndGrade = () => {
    const hasMid = midScoreInput !== "" && !Number.isNaN(Number(midScoreInput));
    const hasAssign = assignmentScoreInput !== "" && !Number.isNaN(Number(assignmentScoreInput));
    const hasFinal = finalScoreInput !== "" && !Number.isNaN(Number(finalScoreInput));

    if (!hasMid || !hasAssign || !hasFinal) {
      setGradeNoticeMsg("Grade ለመስጠት Mid፣ Assignment እና Final ሶስቱም ውጤቶች በትክክል መሞላት አለባቸው።");
      return;
    }

    const totalVal = Number(midScoreInput) + Number(assignmentScoreInput) + Number(finalScoreInput);
    const assignedGrade = computeGradeFromBoundaries(totalVal, {
      aPlus: gradeAPlusMin,
      a: gradeAMin,
      bPlus: gradeBPlusMin,
      b: gradeBMin,
      c: gradeCMin,
      d: gradeDMin,
    });

    setGradeNoticeMsg(
      "ተማሪ: " + selectedStudentObj.studentId + " (" + selectedStudentObj.fullName.trim() + ") | Mid (" + Number(midScoreInput) + ") + Assignment (" + Number(assignmentScoreInput) + ") + Final (" + Number(finalScoreInput) + ") = " + totalVal + " | የተሰጠ Grade: " + assignedGrade + " (ተሳውቋል)"
    );
  };

  const handleAddQuestion = () => {
    if (!questionText.trim()) {
      setExamSavedMsg("እባክዎ የጥያቄውን ጽሑፍ ያስገቡ።");
      return;
    }
    const nextQ = {
      id: Date.now(),
      type: questionType,
      question: questionText.trim(),
      options: questionType === "Choice" ? [optionA, optionB, optionC, optionD].filter(Boolean) : questionType === "T/F" ? ["True", "False"] : [],
      answer: correctAnswer.trim() || (questionType === "T/F" ? "True" : "")
    };
    setExamQuestions((prev) => [...prev, nextQ]);
    setQuestionText("");
    setOptionA("");
    setOptionB("");
    setOptionC("");
    setOptionD("");
    setCorrectAnswer("");
    setExamSavedMsg("ጥያቄ ተጨምሯል (ጠቅላላ: " + (examQuestions.length + 1) + ")።");
  };

  const handleSaveExam = () => {
    try {
      const key = "ethio_uni_hub_teacher_exams_v1";
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      const payload = {
        id: Date.now(),
        courseCode: (examCourseCode || "ITEC3102").trim().toUpperCase(),
        verificationCode: (examVerificationCode || "DS2026").trim().toUpperCase(),
        batchCode: examBatchCode,
        questions: examQuestions,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(key, JSON.stringify([payload, ...(Array.isArray(existing) ? existing : [])]));
      setExamSavedMsg("ፈተና ለ " + payload.courseCode + " (" + payload.batchCode + " | Code: " + payload.verificationCode + ") ተቀምጧል።");
    } catch {
      setExamSavedMsg("ፈተና ማስቀመጥ አልተቻለም።");
    }
  };

  return (
    <div style={{ maxWidth: "1180px", margin: "20px auto", padding: "16px", color: "#f8fafc" }}>
      <div style={{ padding: "18px 20px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: 0 }}>የመምህር ዳሽቦርድ (Teacher Dashboard)</h2>
          <div style={{ fontSize: "0.9rem", opacity: 0.85, marginTop: "4px" }}>
            {(user && (user.full_name || user.username)) || "Agerie B. (T_AGERIE)"} • Assigned Batches: 2 • Students: 37
          </div>
        </div>
        {typeof onLogout === "function" && (
          <button type="button" onClick={onLogout} style={{ padding: "8px 14px", borderRadius: "8px", background: "#dc2626", color: "#fff", border: "none", cursor: "pointer", fontWeight: "600" }}>
            ውጣ
          </button>
        )}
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
        <div style={{ marginTop: "16px", padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር</h3>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginBottom: "12px" }}>
            {["ALL", "SEM2-BATCH-1", "SEM2-BATCH-2"].map((bCode) => (
              <button
                key={bCode}
                type="button"
                onClick={() => {
                  setSelectedBatchFilter(bCode);
                  setBatchNotice("የተመረጠ Batch: " + bCode);
                }}
                style={{
                  padding: "8px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "700",
                  border: selectedBatchFilter === bCode ? "1px solid #60a5fa" : "1px solid #475569",
                  background: selectedBatchFilter === bCode ? "#2563eb" : "#1e293b",
                  color: "#fff",
                }}
              >
                {bCode === "ALL" ? "ሁሉም Batch (ALL)" : bCode}
              </button>
            ))}
            <span style={{ fontSize: "0.9rem", opacity: 0.85 }}>Course: ITEC3102 • Students Shown: {batchStudents.length} / 37</span>
          </div>
          {batchNotice && <div style={{ marginBottom: "10px", fontSize: "0.85rem", color: "#93c5fd" }}>{batchNotice}</div>}
          <div style={{ display: "grid", gap: "8px" }}>
            {batchStudents.map((st) => (
              <div key={st.studentId} style={{ padding: "10px 12px", borderRadius: "8px", background: "#1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", fontSize: "0.9rem" }}>
                <div>
                  <strong>{st.studentId}</strong> — {st.fullName.trim()} ({st.courseCode} | {st.batchCode})
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGradeBatchCode(st.batchCode);
                    setSelectedStudentId(st.studentId);
                    setActiveTab("grades");
                  }}
                  style={{ padding: "6px 10px", borderRadius: "6px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700", fontSize: "0.8rem" }}
                >
                  ውጤት ሙላ
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "grades" && (
        <div style={{ marginTop: "16px", padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ</h3>

          <div style={{ marginBottom: "12px" }}>
            <div style={{ fontSize: "0.85rem", fontWeight: "700", marginBottom: "6px" }}>1) Batch ይምረጡ (በButton):</div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
              {["SEM2-BATCH-1", "SEM2-BATCH-2"].map((bVal) => (
                <button
                  key={bVal}
                  type="button"
                  onClick={() => handleSelectBatchForGrading(bVal)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "700",
                    border: gradeBatchCode === bVal ? "1px solid #60a5fa" : "1px solid #475569",
                    background: gradeBatchCode === bVal ? "#2563eb" : "#1e293b",
                    color: "#fff",
                  }}
                >
                  {bVal}
                </button>
              ))}
            </div>

            <div style={{ fontSize: "0.85rem", fontWeight: "700", marginBottom: "6px" }}>2) የተማሪ ID እና ስም ይምረጡ (በButton):</div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
              {studentsForGradeBatch.map((st) => (
                <button
                  key={st.studentId}
                  type="button"
                  onClick={() => setSelectedStudentId(st.studentId)}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "700",
                    fontSize: "0.85rem",
                    border: selectedStudentObj.studentId === st.studentId ? "1px solid #34d399" : "1px solid #475569",
                    background: selectedStudentObj.studentId === st.studentId ? "#059669" : "#1e293b",
                    color: "#fff",
                  }}
                >
                  {st.studentId} — {st.fullName.trim()}
                </button>
              ))}
            </div>

            <div style={{ padding: "8px 12px", borderRadius: "8px", background: "#1e293b", fontSize: "0.88rem" }}>
              የተመረጠ ተማሪ: <strong>{selectedStudentObj.studentId}</strong> — <strong>{selectedStudentObj.fullName.trim()}</strong> | Batch: <strong>{gradeBatchCode}</strong> | Course: <strong>{courseCodeInput}</strong>
            </div>
          </div>

          <div style={{ padding: "12px", borderRadius: "10px", background: "#1e293b", border: "1px solid #334155", marginBottom: "14px" }}>
            <div style={{ fontWeight: "700", marginBottom: "8px" }}>የተፈተኑ ተማሪዎች ስም፣ ID እና Score (ከፈተና Submit በኋላ በራሱ ወደ መምህሩ የሚመጣ)</div>
            {teacherAutoExamScores.length === 0 ? (
              <div style={{ fontSize: "0.88rem", opacity: 0.85 }}>እስካሁን ፈተና Submit ያደረገ ተማሪ የለም። (ለምሳሌ፡ ስም: ABRHAM MINALE BELETE | ID: INU1600702 | Course: ITEC3102 | Score: 6 / 30)</div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {teacherAutoExamScores.map((sc, idx) => (
                  <div key={sc.id || idx} style={{ padding: "8px 12px", borderRadius: "8px", background: "#0f172a", border: "1px solid #475569", fontSize: "0.88rem" }}>
                    <strong>ስም:</strong> {sc.studentName || sc.student_name || "ABRHAM MINALE BELETE"} | <strong>ID:</strong> {sc.studentId || sc.student_id || "INU1600702"} | <strong>Course:</strong> {sc.courseCode || sc.course_code || courseCodeInput} | <strong>Score:</strong> {sc.scoreText || sc.score_text || ((sc.score != null ? sc.score : 0) + " / " + (sc.total != null ? sc.total : 30))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ padding: "12px", borderRadius: "10px", background: "#1e293b", border: "1px solid #334155", marginBottom: "14px" }}>
            <div style={{ fontWeight: "700", marginBottom: "8px" }}>የውጤት ክብደት (Weights) እና የ Grade ገደብ (Boundaries) ማስተካከያ</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))", gap: "8px" }}>
              <label style={{ fontSize: "0.8rem" }}>Mid Weight (%)<input type="number" value={midWeight} onChange={(e) => setMidWeight(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
              <label style={{ fontSize: "0.8rem" }}>Assignment Weight (%)<input type="number" value={assignmentWeight} onChange={(e) => setAssignmentWeight(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
              <label style={{ fontSize: "0.8rem" }}>Final Weight (%)<input type="number" value={finalWeight} onChange={(e) => setFinalWeight(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
              <label style={{ fontSize: "0.8rem" }}>A+ Min<input type="number" value={gradeAPlusMin} onChange={(e) => setGradeAPlusMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
              <label style={{ fontSize: "0.8rem" }}>A Min<input type="number" value={gradeAMin} onChange={(e) => setGradeAMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
              <label style={{ fontSize: "0.8rem" }}>B+ Min<input type="number" value={gradeBPlusMin} onChange={(e) => setGradeBPlusMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
              <label style={{ fontSize: "0.8rem" }}>B Min<input type="number" value={gradeBMin} onChange={(e) => setGradeBMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
              <label style={{ fontSize: "0.8rem" }}>C Min<input type="number" value={gradeCMin} onChange={(e) => setGradeCMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
              <label style={{ fontSize: "0.8rem" }}>D Min<input type="number" value={gradeDMin} onChange={(e) => setGradeDMin(Number(e.target.value) || 0)} style={{ width: "100%", padding: "6px", borderRadius: "6px", background: "#0f172a", color: "#fff", border: "1px solid #475569", marginTop: "3px" }} /></label>
            </div>
            <div style={{ fontSize: "0.82rem", opacity: 0.85, marginTop: "8px" }}>
              ጠቅላላ ክብደት: <strong>{totalWeight}%</strong> (Mid: {midWeight}% • Assignment: {assignmentWeight}% • Final: {finalWeight}%)
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "10px", marginBottom: "12px" }}>
            <input type="number" min="0" max="100" placeholder="Mid ውጤት" value={midScoreInput} onChange={(e) => setMidScoreInput(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="number" min="0" max="100" placeholder="Assignment ውጤት" value={assignmentScoreInput} onChange={(e) => setAssignmentScoreInput(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="number" min="0" max="100" placeholder="Final ውጤት" value={finalScoreInput} onChange={(e) => setFinalScoreInput(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <button type="button" onClick={handleAnnounceMidOnly} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              Mid ብቻ አሳውቅ
            </button>
            <button type="button" onClick={handleAnnounceAllAndGrade} style={{ padding: "9px 14px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              ሁሉንም አሳውቅ & Grade ስጥ
            </button>
          </div>

          {gradeNoticeMsg && (
            <div style={{ marginTop: "12px", padding: "10px 12px", borderRadius: "8px", background: "rgba(22,163,74,0.2)", color: "#bbf7d0", fontWeight: "600" }}>
              {gradeNoticeMsg}
            </div>
          )}
        </div>
      )}

      {activeTab === "materials" && (
        <div style={{ marginTop: "16px", padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>PPT፣ PDF እና Assignment ጫን</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "10px" }}>
            {["PPT", "PDF", "Assignment"].map((mType) => (
              <button
                key={mType}
                type="button"
                onClick={() => setMaterialType(mType)}
                style={{
                  padding: "8px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "700",
                  border: materialType === mType ? "1px solid #60a5fa" : "1px solid #475569",
                  background: materialType === mType ? "#2563eb" : "#1e293b",
                  color: "#fff",
                }}
              >
                {mType}
              </button>
            ))}
            <input type="text" value={courseCodeInput} onChange={(e) => setCourseCodeInput(e.target.value)} placeholder="Course Code (e.g. ITEC3102)" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            <input type="text" value={materialTitle} onChange={(e) => setMaterialTitle(e.target.value)} placeholder="ርዕስ / Title" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            <input type="text" value={materialNote} onChange={(e) => setMaterialNote(e.target.value)} placeholder="ማብራሪያ / Note" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            <button type="button" onClick={() => setMaterialMsg(materialType + " (" + (materialTitle || "Untitled") + ") ለ " + courseCodeInput + " ተጭኗል።")} style={{ padding: "8px 14px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              ፋይል ጫን
            </button>
          </div>
          {materialMsg && <div style={{ color: "#93c5fd", fontWeight: "600" }}>{materialMsg}</div>}
        </div>
      )}

      {activeTab === "exam" && (
        <div style={{ marginTop: "16px", padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>ፈተና ማዘጋጀት (T/F, Choice, Blankspace)</h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "12px" }}>
            <input type="text" value={examCourseCode} onChange={(e) => setExamCourseCode(e.target.value)} placeholder="Course Code (e.g. ITEC3102)" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            <input type="text" value={examVerificationCode} onChange={(e) => setExamVerificationCode(e.target.value)} placeholder="Verification Code (e.g. DS2026)" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            <div style={{ display: "flex", gap: "6px" }}>
              {["SEM2-BATCH-1", "SEM2-BATCH-2"].map((eb) => (
                <button
                  key={eb}
                  type="button"
                  onClick={() => setExamBatchCode(eb)}
                  style={{
                    flex: 1,
                    padding: "8px 10px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "700",
                    border: examBatchCode === eb ? "1px solid #60a5fa" : "1px solid #475569",
                    background: examBatchCode === eb ? "#2563eb" : "#1e293b",
                    color: "#fff",
                  }}
                >
                  {eb}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
            {["T/F", "Choice", "Blankspace"].map((qt) => (
              <button
                key={qt}
                type="button"
                onClick={() => setQuestionType(qt)}
                style={{
                  padding: "7px 12px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "700",
                  border: questionType === qt ? "1px solid #34d399" : "1px solid #475569",
                  background: questionType === qt ? "#059669" : "#1e293b",
                  color: "#fff",
                }}
              >
                {qt}
              </button>
            ))}
          </div>

          <input type="text" value={questionText} onChange={(e) => setQuestionText(e.target.value)} placeholder="ጥያቄ ያስገቡ (Question text)" style={{ width: "100%", padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", marginBottom: "8px" }} />

          {questionType === "Choice" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px", marginBottom: "8px" }}>
              <input type="text" value={optionA} onChange={(e) => setOptionA(e.target.value)} placeholder="አማራጭ A" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
              <input type="text" value={optionB} onChange={(e) => setOptionB(e.target.value)} placeholder="አማራጭ B" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
              <input type="text" value={optionC} onChange={(e) => setOptionC(e.target.value)} placeholder="አማራጭ C" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
              <input type="text" value={optionD} onChange={(e) => setOptionD(e.target.value)} placeholder="አማራጭ D" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            </div>
          )}

          <input type="text" value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} placeholder="ትክክለኛ መልስ (Correct Answer)" style={{ width: "100%", padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569", marginBottom: "10px" }} />

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button type="button" onClick={handleAddQuestion} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              ጥያቄ ጨምር ({examQuestions.length})
            </button>
            <button type="button" onClick={handleSaveExam} style={{ padding: "9px 14px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              ፈተና አስቀምጥ
            </button>
          </div>

          {examSavedMsg && (
            <div style={{ marginTop: "10px", padding: "10px 12px", borderRadius: "8px", background: "rgba(37,99,235,0.2)", color: "#bfdbfe", fontWeight: "600" }}>
              {examSavedMsg}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
