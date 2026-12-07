import React, { useMemo, useState } from "react";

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
  const [activeTab, setActiveTab] = useState("grades");
  const [selectedBatchFilter, setSelectedBatchFilter] = useState("ALL");
  const [selectedStudentId, setSelectedStudentId] = useState("INU1600702");
  const [courseCodeInput, setCourseCodeInput] = useState("ITEC3102");
  const [batchCodeInput, setBatchCodeInput] = useState("SEM2-BATCH-1");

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

  const handleAnnounceMidOnly = () => {
    if (midScoreInput === "" || Number.isNaN(Number(midScoreInput))) {
      setGradeNoticeMsg("እባክዎ መጀመሪያ የ Mid ውጤት በትክክል ያስገቡ።");
      return;
    }
    const midVal = Number(midScoreInput);
    setGradeNoticeMsg(
      "የ Mid ውጤት (" + midVal + " / " + midWeight + ") ለተማሪ " + selectedStudentId + " ተሳውቋል። (Grade የሚሰጠው Mid፣ Assignment እና Final ሶስቱም ሲሞሉ ብቻ ነው)"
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
      "ተማሪ: " + selectedStudentId + " | Mid (" + Number(midScoreInput) + ") + Assignment (" + Number(assignmentScoreInput) + ") + Final (" + Number(finalScoreInput) + ") = " + totalVal + " | የተሰጠ Grade: " + assignedGrade + " (ተሳውቋል)"
    );
  };

  return (
    <div style={{ maxWidth: "1160px", margin: "20px auto", padding: "16px", color: "#f8fafc" }}>
      <div style={{ padding: "18px 20px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: 0 }}>የመምህር ዳሽቦርድ (Teacher Dashboard)</h2>
          <div style={{ fontSize: "0.9rem", opacity: 0.85, marginTop: "4px" }}>
            {(user && (user.full_name || user.username)) || "Agerie B. (T_AGERIE)"} • Assigned Batches: 1 • Students: 37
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
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap", marginBottom: "12px" }}>
            <select value={selectedBatchFilter} onChange={(e) => setSelectedBatchFilter(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}>
              <option value="ALL">ALL BATCHES</option>
              <option value="SEM2-BATCH-1">SEM2-BATCH-1</option>
              <option value="SEM2-BATCH-2">SEM2-BATCH-2</option>
            </select>
            <span style={{ fontSize: "0.9rem", opacity: 0.85 }}>Course: ITEC3102 • Total Students: 37</span>
          </div>
          <div style={{ padding: "10px 12px", borderRadius: "8px", background: "#1e293b", fontSize: "0.9rem" }}>
            INU1600702 — ABRHAM MINALE BELETE (Course: ITEC3102 | Batch: {selectedBatchFilter === "ALL" ? "SEM2-BATCH-1" : selectedBatchFilter})
          </div>
        </div>
      )}

      {activeTab === "grades" && (
        <div style={{ marginTop: "16px", padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ</h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px", marginBottom: "14px" }}>
            <input type="text" value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} placeholder="Student ID (e.g. INU1600702)" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="text" value={courseCodeInput} onChange={(e) => setCourseCodeInput(e.target.value)} placeholder="Course Code (e.g. ITEC3102)" style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <select value={batchCodeInput} onChange={(e) => setBatchCodeInput(e.target.value)} style={{ padding: "9px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}>
              <option value="SEM2-BATCH-1">SEM2-BATCH-1</option>
              <option value="SEM2-BATCH-2">SEM2-BATCH-2</option>
            </select>
          </div>

          <div style={{ padding: "12px", borderRadius: "10px", background: "#1e293b", border: "1px solid #334155", marginBottom: "14px" }}>
            <div style={{ fontWeight: "700", marginBottom: "8px" }}>የተፈተኑ ተማሪዎች ID እና Score (ከፈተና Submit በኋላ በራሱ ወደ መምህሩ የሚመጣ)</div>
            {teacherAutoExamScores.length === 0 ? (
              <div style={{ fontSize: "0.88rem", opacity: 0.8 }}>እስካሁን ፈተና Submit ያደረገ ተማሪ የለም። (ለምሳሌ፡ INU1600702 | ITEC3102 | Score: 6 / 30)</div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {teacherAutoExamScores.map((sc, idx) => (
                  <div key={sc.id || idx} style={{ padding: "8px 12px", borderRadius: "8px", background: "#0f172a", border: "1px solid #475569", fontSize: "0.88rem" }}>
                    <strong>ID:</strong> {sc.studentId || sc.student_id || "INU1600702"} | <strong>Course:</strong> {sc.courseCode || sc.course_code || courseCodeInput} | <strong>Score:</strong> {sc.scoreText || sc.score_text || ((sc.score != null ? sc.score : 0) + " / " + (sc.total != null ? sc.total : 30))}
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
            <select value={materialType} onChange={(e) => setMaterialType(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #475569" }}>
              <option value="PPT">PPT</option>
              <option value="PDF">PDF</option>
              <option value="Assignment">Assignment</option>
            </select>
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
          <div style={{ fontSize: "0.9rem", opacity: 0.85 }}>
            Course Code: <strong>{courseCodeInput}</strong> • Verification Code: <strong>DS2026</strong> • Batch: <strong>{batchCodeInput}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
