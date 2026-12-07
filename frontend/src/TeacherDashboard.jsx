import React, { useEffect, useMemo, useState } from "react";

function readDepartmentHeadSentStudents(teacherUser) {
  try {
    const keys = [
      "ethio_uni_hub_sent_batch_students_v1",
      "ethio_uni_hub_dept_sent_students_v1",
      "ethio_uni_hub_assigned_students_v1",
      "ethio_uni_hub_teacher_batches_v1",
      "ethio_uni_hub_dept_batches_v1",
    ];
    const collected = [];
    const tName = String((teacherUser && (teacherUser.username || teacherUser.full_name)) || "").toLowerCase();
    for (const k of keys) {
      const parsed = JSON.parse(localStorage.getItem(k) || "[]");
      if (!Array.isArray(parsed)) continue;
      for (const item of parsed) {
        if (!item) continue;
        if (Array.isArray(item.students)) {
          for (const st of item.students) {
            collected.push({
              batch: st.batch || st.batchCode || st.batch_code || item.batch || item.batchCode || item.batch_code || "",
              course: st.course || st.courseCode || st.course_code || item.course || item.courseCode || item.course_code || "Assigned Course",
              studentId: st.studentId || st.student_id || st.id || "",
              fullName: st.fullName || st.full_name || st.name || "",
              teacher: st.teacher || item.teacher || item.teacherName || item.teacher_name || "",
            });
          }
        } else {
          collected.push({
            batch: item.batch || item.batchCode || item.batch_code || "",
            course: item.course || item.courseCode || item.course_code || "Assigned Course",
            studentId: item.studentId || item.student_id || item.id || "",
            fullName: item.fullName || item.full_name || item.name || "",
            teacher: item.teacher || item.teacherName || item.teacher_name || "",
          });
        }
      }
    }
    const filtered = collected.filter((s) => {
      const hasStudent = Boolean(String(s.studentId || "").trim() || String(s.fullName || "").trim());
      if (!hasStudent) return false;
      if (!tName || !s.teacher) return true;
      return String(s.teacher).toLowerCase().includes(tName) || tName.includes(String(s.teacher).toLowerCase());
    });
    const seen = new Set();
    return filtered.filter((s) => {
      const key = String(s.batch || "") + "|" + String(s.studentId || "") + "|" + String(s.fullName || "");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  } catch {
    return [];
  }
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
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [courseCodeInput, setCourseCodeInput] = useState("");
  const [gradeCourseSlot, setGradeCourseSlot] = useState("");
  const [gradeBatchCode, setGradeBatchCode] = useState("");

  const [midScoreInput, setMidScoreInput] = useState("");
  const [assignmentScoreInput, setAssignmentScoreInput] = useState("");
  const [finalScoreInput, setFinalScoreInput] = useState("");
  const [gradeStatusMsg, setGradeStatusMsg] = useState("");
  const [gradeRows, setGradeRows] = useState([]);

  const [midWeight, setMidWeight] = useState(20);
  const [assignmentWeight, setAssignmentWeight] = useState(20);
  const [finalWeight, setFinalWeight] = useState(60);

  const [gradeAPlusMin, setGradeAPlusMin] = useState(90);
  const [gradeAMin, setGradeAMin] = useState(85);
  const [gradeBPlusMin, setGradeBPlusMin] = useState(75);
  const [gradeBMin, setGradeBMin] = useState(70);
  const [gradeCMin, setGradeCMin] = useState(50);
  const [gradeDMin, setGradeDMin] = useState(40);

  const [examCourseCode, setExamCourseCode] = useState("");
  const [examVerificationCode, setExamVerificationCode] = useState("");
  const [examDurationMinutes, setExamDurationMinutes] = useState(60);
  const [questionType, setQuestionType] = useState("True / False (T/F)");
  const [questionText, setQuestionText] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("True");
  const [examQuestions, setExamQuestions] = useState([]);
  const [examBannerMsg, setExamBannerMsg] = useState("");
  const [savedExams, setSavedExams] = useState([]);

  const [materialType, setMaterialType] = useState("PPT");
  const [materialTitle, setMaterialTitle] = useState("");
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

  useEffect(() => {
    const loaded = readDepartmentHeadSentStudents(user);
    setStudentList(loaded);
    if (loaded.length > 0 && !selectedStudentId) {
      setSelectedStudentId(loaded[0].studentId);
      if (!gradeBatchCode && loaded[0].batch) setGradeBatchCode(loaded[0].batch);
      if (!courseCodeInput && loaded[0].course && loaded[0].course !== "Assigned Course") {
        setCourseCodeInput(loaded[0].course);
      }
    }
  }, [user]);

  const navItems = [
    { key: "batches", label: "ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር" },
    { key: "grades", label: "Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ" },
    { key: "materials", label: "PPT፣ PDF እና Assignment ጫን" },
    { key: "exam", label: "ፈተና ማዘጋጀት (T/F, Choice, Blankspace)" },
  ];

  const selectedStudent = useMemo(() => {
    return studentList.find((s) => s.studentId === selectedStudentId) || studentList[0] || null;
  }, [studentList, selectedStudentId]);

  const handleRefresh = () => {
    const loaded = readDepartmentHeadSentStudents(user);
    setStudentList(loaded);
    if (loaded.length > 0 && !selectedStudentId) {
      setSelectedStudentId(loaded[0].studentId);
    }
    if (activeTab === "exam") handleSaveExam();
    else if (activeTab === "grades") handleAnnounceGradeToStudent();
  };

  const handleAnnounceMidOnly = () => {
    if (!selectedStudent) {
      setGradeStatusMsg("ከ Department Head የተላከ ተማሪ አልተገኘም።");
      return;
    }
    if (midScoreInput === "" || Number.isNaN(Number(midScoreInput))) {
      setGradeStatusMsg("እባክዎ መጀመሪያ የ Mid ውጤት ያስገቡ።");
      return;
    }
    const midVal = Number(midScoreInput);
    setGradeRows((prev) => {
      const exists = prev.some((r) => r.studentId === selectedStudent.studentId && r.course === gradeCourseSlot);
      if (exists) {
        return prev.map((r) =>
          r.studentId === selectedStudent.studentId && r.course === gradeCourseSlot
            ? { ...r, mid: midVal, total: midVal + Number(r.assignment || 0) + Number(r.final || 0) }
            : r
        );
      }
      return [
        {
          studentId: selectedStudent.studentId,
          fullName: selectedStudent.fullName,
          course: gradeCourseSlot || courseCodeInput || selectedStudent.course,
          mid: midVal,
          assignment: 0,
          final: 0,
          total: midVal,
          grade: "",
        },
        ...prev,
      ];
    });
    setGradeStatusMsg("የ Mid ውጤት (" + midVal + ") ለ " + selectedStudent.studentId + " ተሳውቋል። (Grade ሶስቱም ሲሞሉ ብቻ ነው)");
  };

  const handleAnnounceGradeToStudent = () => {
    if (!selectedStudent) {
      setGradeStatusMsg("ከ Department Head የተላከ ተማሪ አልተገኘም።");
      return;
    }
    const hasMid = midScoreInput !== "" && !Number.isNaN(Number(midScoreInput));
    const hasAssign = assignmentScoreInput !== "" && !Number.isNaN(Number(assignmentScoreInput));
    const hasFinal = finalScoreInput !== "" && !Number.isNaN(Number(finalScoreInput));

    if (!hasMid || !hasAssign || !hasFinal) {
      setGradeStatusMsg("Grade ለመስጠት Mid፣ Assignment እና Final ሶስቱም ውጤቶች በትክክል መሞላት አለባቸው።");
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

    setGradeRows((prev) => [
      {
        studentId: selectedStudent.studentId,
        fullName: selectedStudent.fullName,
        course: gradeCourseSlot || courseCodeInput || selectedStudent.course,
        mid: m,
        assignment: a,
        final: f,
        total,
        grade: assignedGrade,
      },
      ...prev,
    ]);
    setGradeStatusMsg("ውጤት እና Grade (" + assignedGrade + ") ለ " + selectedStudent.studentId + " ተሳውቋል።");
  };

  const handleAddQuestion = () => {
    if (!questionText.trim()) {
      setExamBannerMsg("እባክዎ ጥያቄውን ያስገቡ።");
      return;
    }
    setExamQuestions((prev) => [
      ...prev,
      { id: Date.now(), type: questionType, question: questionText.trim(), answer: correctAnswer.trim() || "True" },
    ]);
    setQuestionText("");
    setExamBannerMsg("ጥያቄ ተጨምሯል (ጠቅላላ: " + (examQuestions.length + 1) + ")።");
  };

  const handleSaveExam = () => {
    const cCode = (examCourseCode || courseCodeInput || "").trim().toUpperCase();
    const vCode = (examVerificationCode || "").trim().toUpperCase();
    const dur = Number(examDurationMinutes) || 60;
    const qCount = examQuestions.length;
    const newExam = {
      id: Date.now(),
      courseCode: cCode,
      batchCode: gradeBatchCode,
      verificationCode: vCode,
      durationMinutes: dur,
      questionCount: qCount,
    };
    setSavedExams((prev) => [newExam, ...prev]);
    setExamBannerMsg("ፈተና ለ " + cCode + " (" + dur + " ደቂቃ / ሰዓት) ተዘጋጅቷል።");
  };

  return (
    <div style={{ maxWidth: "1180px", margin: "20px auto", padding: "16px", color: "#f8fafc" }}>
      <div style={{ padding: "18px 20px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: 0 }}>የመምህር ዳሽቦርድ (Teacher Dashboard)</h2>
          <div style={{ fontSize: "0.9rem", opacity: 0.85, marginTop: "4px" }}>
            {(user && (user.full_name || user.username)) || ""} • Students: {studentList.length}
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
          <h3 style={{ marginTop: 0 }}>ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር</h3>
          {studentList.length === 0 ? (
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
                  {studentList.map((st, idx) => (
                    <tr key={st.studentId + "-" + idx} style={{ borderBottom: "1px solid #1e293b" }}>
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
          <h3 style={{ marginTop: 0 }}>Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ</h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "10px", marginBottom: "10px" }}>
            <input type="text" value={(selectedStudent && selectedStudent.studentId) || ""} readOnly placeholder="Student ID" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" value={courseCodeInput} onChange={(e) => setCourseCodeInput(e.target.value)} placeholder="Course Code" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "10px", marginBottom: "10px" }}>
            <select
              value={(selectedStudent && selectedStudent.studentId) || ""}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            >
              <option value="">-- ተማሪ ይምረጡ --</option>
              {studentList.map((st, idx) => (
                <option key={st.studentId + "-" + idx} value={st.studentId}>
                  {st.studentId} — {st.fullName}
                </option>
              ))}
            </select>
            <input type="text" value={gradeCourseSlot} onChange={(e) => setGradeCourseSlot(e.target.value)} placeholder="Exam / Course" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" value={gradeBatchCode} onChange={(e) => setGradeBatchCode(e.target.value)} placeholder="Batch" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="number" placeholder="Mid ውጤት" value={midScoreInput} onChange={(e) => setMidScoreInput(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="number" placeholder="Assignment ውጤት" value={assignmentScoreInput} onChange={(e) => setAssignmentScoreInput(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", marginBottom: "14px" }}>
            <input type="number" placeholder="Final ውጤት" value={finalScoreInput} onChange={(e) => setFinalScoreInput(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155", minWidth: "180px" }} />
            <button type="button" onClick={handleAnnounceGradeToStudent} style={{ padding: "9px 18px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              ውጤት አሳውቅ ለተማሪ
            </button>
            <button type="button" onClick={handleAnnounceMidOnly} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
              Mid ብቻ አሳውቅ
            </button>
          </div>

          <div style={{ padding: "10px 12px", borderRadius: "8px", background: "#1e293b", marginBottom: "14px", fontSize: "0.85rem" }}>
            <strong>Weights & Grade Boundaries:</strong> Mid ({midWeight}%) • Assign ({assignmentWeight}%) • Final ({finalWeight}%) | A+ ({gradeAPlusMin}+), A ({gradeAMin}+), B+ ({gradeBPlusMin}+), B ({gradeBMin}+), C ({gradeCMin}+), D ({gradeDMin}+)
            <span style={{ marginLeft: "8px" }}>
              <input type="number" value={gradeAPlusMin} onChange={(e) => setGradeAPlusMin(Number(e.target.value) || 0)} style={{ width: "54px", padding: "2px 4px", background: "#0f172a", color: "#fff", border: "1px solid #475569", borderRadius: "4px" }} />
            </span>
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
                  <th style={{ padding: "10px 8px" }}>Course</th>
                  <th style={{ padding: "10px 8px" }}>Mid</th>
                  <th style={{ padding: "10px 8px" }}>Assignment</th>
                  <th style={{ padding: "10px 8px" }}>Final</th>
                  <th style={{ padding: "10px 8px" }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {gradeRows.map((row, idx) => (
                  <tr key={row.studentId + "-" + idx} style={{ borderBottom: "1px solid #1e293b" }}>
                    <td style={{ padding: "10px 8px" }}>{row.studentId}</td>
                    <td style={{ padding: "10px 8px" }}>{row.fullName}</td>
                    <td style={{ padding: "10px 8px" }}>{row.course}</td>
                    <td style={{ padding: "10px 8px" }}>{row.mid}</td>
                    <td style={{ padding: "10px 8px" }}>{row.assignment}</td>
                    <td style={{ padding: "10px 8px" }}>{row.final}</td>
                    <td style={{ padding: "10px 8px", fontWeight: "700" }}>{row.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "materials" && (
        <div style={{ marginTop: "16px", padding: "18px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>PPT፣ PDF እና Assignment ጫን</h3>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <select value={materialType} onChange={(e) => setMaterialType(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}>
              <option value="PPT">PPT</option>
              <option value="PDF">PDF</option>
              <option value="Assignment">Assignment</option>
            </select>
            <input type="text" value={materialTitle} onChange={(e) => setMaterialTitle(e.target.value)} placeholder="ርዕስ / Title" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }} />
            <button type="button" onClick={() => setMaterialMsg(materialType + " (" + (materialTitle || "File") + ") ተጭኗል።")} style={{ padding: "8px 14px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>ጫን</button>
          </div>
          {materialMsg && <div style={{ marginTop: "10px", color: "#93c5fd" }}>{materialMsg}</div>}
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

            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", marginBottom: "14px" }}>
              <input type="text" value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} placeholder="True" style={{ flex: 1, minWidth: "220px", padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <button type="button" onClick={handleAddQuestion} style={{ padding: "9px 14px", borderRadius: "8px", background: "#0284c7", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
                + ጥያቄ ጨምር
              </button>
              <button type="button" onClick={handleSaveExam} style={{ padding: "9px 16px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>
                ፈተና አስቀምጥ
              </button>
            </div>

            <div style={{ fontWeight: "700", marginBottom: "6px" }}>የተዘጋጁ ፈተናዎች ({savedExams.length}):</div>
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
