import { useEffect, useMemo, useState } from "react";

const ROSTER_BY_KEY = new Map();
[
  { student_id: 1, institution_student_id: "INU1600659", full_name: "ABEBAW YIHUN WORKNEH" },
  { student_id: 2, institution_student_id: "INU1600700", full_name: "ABRHAM BIRHAN GETAHUN" },
  { student_id: 3, institution_student_id: "INU1600702", full_name: "ABRHAM MINALE BELETE" },
  { student_id: 4, institution_student_id: "INU1600723", full_name: "ADDISU AYNIE BEYENE" },
  { student_id: 5, institution_student_id: "INU1600734", full_name: "ADDISU WOLELAW KASSAHUN" },
  { student_id: 6, institution_student_id: "INU1600775", full_name: "ALEMNEH TECHANE KEBEDE" },
  { student_id: 7, institution_student_id: "INU1600826", full_name: "ANTENEH TILAHUN ANILEY" },
  { student_id: 8, institution_student_id: "INU1600918", full_name: "BELAYNEW NEGA DEMSSIE" },
  { student_id: 9, institution_student_id: "INU1600969", full_name: "BIRHANAU WORKAYEHU TILAHUN" },
  { student_id: 10, institution_student_id: "INU1601023", full_name: "DAMTIE ALEBACHEW CHERIE" },
  { student_id: 11, institution_student_id: "INU1601026", full_name: "DANIEL BERIE TAREKEGN" },
  { student_id: 12, institution_student_id: "INU1601071", full_name: "DEREJE GETACHEW AYALEW" },
  { student_id: 13, institution_student_id: "INU1702047", full_name: "ELIAS HIMANOT MENGIST" },
  { student_id: 14, institution_student_id: "INU1601118", full_name: "EMEBET MELESE MOLLA" },
  { student_id: 15, institution_student_id: "INU1601150", full_name: "ESUBALEW AGEDEW AGAJE" },
  { student_id: 16, institution_student_id: "INU1601187", full_name: "FIKADU WASIE ABEBE" },
  { student_id: 17, institution_student_id: "INU1702046", full_name: "Getent Dessie Chekol" },
  { student_id: 18, institution_student_id: "INU1601871", full_name: "GIRMAW BELAYNEH MULUALEM" },
  { student_id: 19, institution_student_id: "INU1601269", full_name: "HABITAMU BELAY KEBEDE" },
  { student_id: 20, institution_student_id: "INU1601305", full_name: "HANNA YENEW TSEDALU" },
  { student_id: 21, institution_student_id: "INU1601478", full_name: "MOLLA TESSEMA KASSAHUN" },
  { student_id: 22, institution_student_id: "INU1601498", full_name: "MULUSEW LAKE TEMESGEN" },
  { student_id: 23, institution_student_id: "INU1601525", full_name: "NIGUSSIE BIRHAN ALEBEL" },
  { student_id: 24, institution_student_id: "INU1601572", full_name: "SEWASEW ASSEFA WOLDE" },
  { student_id: 25, institution_student_id: "INU1601587", full_name: "SIMR NEGA AKANAW" },
  { student_id: 26, institution_student_id: "INU1601595", full_name: "SNEWERK YASAB MEKONEN" },
  { student_id: 27, institution_student_id: "INU1601617", full_name: "TAYE YESHIWAS DAGNE" },
  { student_id: 28, institution_student_id: "INU1601915", full_name: "TIRUDIL TADDESE KEBEDE" },
  { student_id: 29, institution_student_id: "INU1601692", full_name: "TSION ABEL LULU" },
  { student_id: 30, institution_student_id: "INU1601731", full_name: "YALEMTSEHAY ABEBE DEMEKE" },
  { student_id: 31, institution_student_id: "INU1601921", full_name: "YESHALEM WORKNEH TEFERA" },
  { student_id: 32, institution_student_id: "INU1601776", full_name: "YIBELTAL MELKAMU WUBALE" },
  { student_id: 33, institution_student_id: "INU1601783", full_name: "YIGERMAL ALEMU MELESE" },
  { student_id: 34, institution_student_id: "INU1601797", full_name: "YIRGALEM AGALU KASSIE" },
  { student_id: 35, institution_student_id: "INU1601802", full_name: "YITAYAL MELAK MELESE" },
  { student_id: 36, institution_student_id: "INU1601810", full_name: "YOHANNIS MELKAMU BELAY" },
  { student_id: 37, institution_student_id: "INU1601856", full_name: "ZEWUDU DERSOLIGN GUADIE" },
].forEach((item) => {
  ROSTER_BY_KEY.set(String(item.student_id), item);
  ROSTER_BY_KEY.set(String(item.institution_student_id).toUpperCase(), item);
});

function resolveStudentIdentity(entry, allStudents = []) {
  if (entry && typeof entry === "object") {
    const rawId = String(entry.institution_student_id || entry.student_code || entry.student_id || entry.id || "").trim();
    const matchedProp = allStudents.find(
      (st) => String(st.student_id) === String(entry.student_id) ||
              String(st.institution_student_id || "").toUpperCase() === rawId.toUpperCase()
    );
    const matchedRoster = ROSTER_BY_KEY.get(String(entry.student_id)) || ROSTER_BY_KEY.get(rawId.toUpperCase());
    const idText =
      matchedProp?.institution_student_id ||
      matchedRoster?.institution_student_id ||
      entry.institution_student_id ||
      rawId ||
      "N/A";
    const nameText =
      entry.full_name ||
      entry.student_name ||
      entry.name ||
      matchedProp?.full_name ||
      matchedRoster?.full_name ||
      "Student";
    return { idText, nameText, label: `${idText} — ${nameText}` };
  }
  const keyStr = String(entry ?? "").trim();
  const matchedProp = allStudents.find(
    (st) => String(st.student_id) === keyStr || String(st.institution_student_id || "").toUpperCase() === keyStr.toUpperCase()
  );
  const matchedRoster = ROSTER_BY_KEY.get(keyStr) || ROSTER_BY_KEY.get(keyStr.toUpperCase());
  const idText = matchedProp?.institution_student_id || matchedRoster?.institution_student_id || keyStr || "N/A";
  const nameText = matchedProp?.full_name || matchedRoster?.full_name || "Student";
  return { idText, nameText, label: `${idText} — ${nameText}` };
}


const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

function getStoredToken() {
  return (
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("inu_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

function normalizeStr(val) {
  return String(val || "").trim().toLowerCase();
}

function parseBulkQuestionsText(rawText) {
  const lines = String(rawText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed = [];
  for (const line of lines) {
    // Format: TYPE | Question | OptA | OptB | OptC | OptD | Answer
    const parts = line.split("|").map((p) => p.trim());
    if (parts.length < 2) continue;

    const rawType = String(parts[0] || "choice").toLowerCase();
    let qType = "choice";
    if (rawType === "tf" || rawType === "true_false" || rawType === "t/f") {
      qType = "tf";
    } else if (
      rawType === "blank" ||
      rawType === "blankspace" ||
      rawType === "fill"
    ) {
      qType = "blank";
    }

    const prompt = parts[1];
    if (!prompt) continue;

    if (qType === "tf") {
      parsed.push({
        type: "tf",
        prompt,
        option_a: parts[2] || "True",
        option_b: parts[3] || "False",
        option_c: "",
        option_d: "",
        correct_option: (parts[6] || parts[2] || "A").toUpperCase(),
      });
    } else if (qType === "blank") {
      parsed.push({
        type: "blank",
        prompt,
        option_a: "",
        option_b: "",
        option_c: "",
        option_d: "",
        correct_answer: parts[6] || parts[2] || "",
      });
    } else {
      parsed.push({
        type: "choice",
        prompt,
        option_a: parts[2] || "Option A",
        option_b: parts[3] || "Option B",
        option_c: parts[4] || "Option C",
        option_d: parts[5] || "Option D",
        correct_option: (parts[6] || "A").toUpperCase(),
      });
    }
  }
  return parsed;
}

function isExamTimeReached(exam) {
  if (!exam?.start_at) return true;
  const startMs = new Date(exam.start_at).getTime();
  if (Number.isNaN(startMs)) return true;
  return Date.now() >= startMs;
}

export default function TeacherDashboard({
  staffUser,
  courses = [],
  students = [],
  grades = [],
  pdfs = [],
  exams = [],
  lang = "am",
  onSubmitGrade,
  onAddPdf,
  onCreateExam,
  onRefresh,
}) {
  const isAm = lang === "am";
  const token = getStoredToken();
  const teacherDept = String(staffUser?.department || "").trim();
  const myCode = normalizeStr(
    staffUser?.staff_code || staffUser?.teacher_code || ""
  );
  const myName = normalizeStr(
    staffUser?.full_name || staffUser?.teacher_full_name || ""
  );

  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeStudents = Array.isArray(students) ? students : [];
  const safePdfs = Array.isArray(pdfs) ? pdfs : [];
  const safeExams = Array.isArray(exams) ? exams : [];

  const [myAssignments, setMyAssignments] = useState([]);
  const [gradeRows, setGradeRows] = useState(Array.isArray(grades) ? grades : []);

  useEffect(() => {
    if (Array.isArray(grades)) setGradeRows(grades);
  }, [grades]);

  // Strictly scoped courses & students sent by Head to this Teacher
  const assignedCourses = useMemo(() => {
    const allowedIds = new Set(
      myAssignments.map((a) => Number(a.course_id)).filter(Boolean)
    );
    const allowedCodes = new Set(
      myAssignments
        .map((a) => normalizeStr(a.course_code || a.code))
        .filter(Boolean)
    );

    const matched = safeCourses.filter((c) => {
      const idMatch = allowedIds.has(Number(c.course_id));
      const codeMatch = allowedCodes.has(normalizeStr(c.code));
      const directCode =
        myCode && normalizeStr(c.assigned_teacher_code) === myCode;
      const directName =
        myName && normalizeStr(c.assigned_teacher_name) === myName;
      return idMatch || codeMatch || directCode || directName;
    });

    if (matched.length > 0) return matched;
    if (myAssignments.length > 0) {
      return Array.from(allowedCodes).map((codeVal, idx) => {
        const rec = myAssignments.find(
          (r) => normalizeStr(r.course_code || r.code) === codeVal
        );
        return {
          course_id: rec?.course_id || idx + 1,
          code: (rec?.course_code || codeVal).toUpperCase(),
          title: rec?.course_title || rec?.course_name || codeVal.toUpperCase(),
          credit_hours: 3,
        };
      });
    }
    return [];
  }, [safeCourses, myAssignments, myCode, myName]);

  const assignedStudents = useMemo(() => {
    const batchByStudentId = new Map();
    for (const a of myAssignments) {
      if (a.student_id) {
        batchByStudentId.set(
          Number(a.student_id),
          a.batch_code || a.batch_label || "BATCH-1"
        );
      }
    }
    if (batchByStudentId.size === 0) return [];
    return safeStudents
      .filter((s) => batchByStudentId.has(Number(s.student_id)))
      .map((s) => ({
        ...s,
        batch_code: s.batch_code || batchByStudentId.get(Number(s.student_id)),
      }));
  }, [safeStudents, myAssignments]);

  // Grade entry state (Mid + Assignment + Final -> notify/announce & send grade to Head)
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [midScore, setMidScore] = useState("");
  const [assignmentScore, setAssignmentScore] = useState("");
  const [finalScore, setFinalScore] = useState("");
  const [savingGrade, setSavingGrade] = useState(false);

  // Material upload state (PPT, PDF, Assignment, Handout)
  const [matTitle, setMatTitle] = useState("");
  const [matType, setMatType] = useState("PPT");
  const [matCourseId, setMatCourseId] = useState("");
  const [matFileName, setMatFileName] = useState("");
  const [matFileBase64, setMatFileBase64] = useState("");
  const [savingMat, setSavingMat] = useState(false);

  // Exam preparation state (T/F, Choice, Blankspace + Course Code + Verification + Exam Time)
  const [examTitle, setExamTitle] = useState("");
  const [examCourseId, setExamCourseId] = useState("");
  const [examCourseCode, setExamCourseCode] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("45");
  const [examStartAt, setExamStartAt] = useState("");
  const [verificationCode, setVerificationCode] = useState("INU-EXAM-2026");

  const [qType, setQType] = useState("choice"); // "choice" | "tf" | "blank"
  const [qPrompt, setQPrompt] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctOpt, setCorrectOpt] = useState("A");
  const [blankAnswer, setBlankAnswer] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [draftQuestions, setDraftQuestions] = useState([]);
  const [savingExam, setSavingExam] = useState(false);

  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (assignedCourses.length > 0) {
      const first = assignedCourses[0];
      const firstId = String(first.course_id);
      if (!selectedCourseId) setSelectedCourseId(firstId);
      if (!matCourseId) setMatCourseId(firstId);
      if (!examCourseId) {
        setExamCourseId(firstId);
        setExamCourseCode(first.code || "");
      }
    }
  }, [assignedCourses, selectedCourseId, matCourseId, examCourseId]);

  useEffect(() => {
    if (assignedStudents.length > 0 && !selectedStudentId) {
      setSelectedStudentId(String(assignedStudents[0].student_id));
    }
  }, [assignedStudents, selectedStudentId]);

  async function loadTeacherExtras() {
    const activeToken = getStoredToken();
    if (!activeToken) return;
    const headers = { Authorization: `Bearer ${activeToken}` };
    try {
      const [asRes, grRes] = await Promise.all([
        fetch(`${API_BASE}/head/teacher-assignments`, { headers }),
        fetch(`${API_BASE}/staff/grades`, { headers }),
      ]);
      if (asRes.ok) {
        const list = await asRes.json().catch(() => []);
        setMyAssignments(Array.isArray(list) ? list : []);
      }
      if (grRes.ok) {
        const gList = await grRes.json().catch(() => []);
        if (Array.isArray(gList)) setGradeRows(gList);
      }
    } catch {
      // Ignore transient error
    }
  }

  useEffect(() => {
    loadTeacherExtras();
  }, [token, staffUser]);

  function handleMaterialFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMatFileName(file.name);
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".ppt") || lower.endsWith(".pptx")) setMatType("PPT");
    else if (lower.endsWith(".pdf")) setMatType("PDF");
    const reader = new FileReader();
    reader.onload = () => setMatFileBase64(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  const handleAddSingleQuestion = (e) => {
    e.preventDefault();
    if (!qPrompt.trim()) return;

    if (qType === "tf") {
      setDraftQuestions((prev) => [
        ...prev,
        {
          type: "tf",
          prompt: qPrompt.trim(),
          option_a: "True",
          option_b: "False",
          option_c: "",
          option_d: "",
          correct_option: correctOpt,
        },
      ]);
    } else if (qType === "blank") {
      if (!blankAnswer.trim()) return;
      setDraftQuestions((prev) => [
        ...prev,
        {
          type: "blank",
          prompt: qPrompt.trim(),
          option_a: "",
          option_b: "",
          option_c: "",
          option_d: "",
          correct_answer: blankAnswer.trim(),
        },
      ]);
    } else {
      if (!optA.trim() || !optB.trim()) return;
      setDraftQuestions((prev) => [
        ...prev,
        {
          type: "choice",
          prompt: qPrompt.trim(),
          option_a: optA.trim(),
          option_b: optB.trim(),
          option_c: optC.trim() || "N/A",
          option_d: optD.trim() || "N/A",
          correct_option: correctOpt,
        },
      ]);
    }

    setQPrompt("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setBlankAnswer("");
  };

  const handleBulkImportQuestions = () => {
    const parsed = parseBulkQuestionsText(bulkText);
    if (parsed.length === 0) {
      setNotice("Use TYPE | Question | A | B | C | D | Answer.");
      return;
    }
    setDraftQuestions((prev) => [...prev, ...parsed]);
    setBulkText("");
    setNotice(`Imported ${parsed.length} question(s)!`);
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) return;
    setSavingGrade(true);
    setNotice("");
    const payload = {
      student_id: Number(selectedStudentId),
      course_id: Number(selectedCourseId),
      mid_score: Number(midScore || 0),
      assignment_score: Number(assignmentScore || 0),
      final_score: Number(finalScore || 0),
      forward_to_head: true,
    };
    try {
      let ok = false;
      if (onSubmitGrade) {
        ok = await onSubmitGrade(payload);
      } else if (token) {
        const res = await fetch(`${API_BASE}/teacher/grades/save`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
      }

      if (ok) {
        setMidScore("");
        setAssignmentScore("");
        setFinalScore("");
        setNotice(
          isAm
            ? "የተማሪ Mid፣ Assignment እና Final ውጤት ተቀምጦ ለ Department Head ተልኳል።"
            : "Mid, Assignment, and Final scores saved and sent to Department Head!"
        );
        await loadTeacherExtras();
      }
    } finally {
      setSavingGrade(false);
    }
  };

  async function handleAnnounceAllMidAssignmentFinal() {
    if (!token) return;
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/teacher/grades/notify-results`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          publish: true,
          notify_students: true,
          forward_to_head: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      setNotice(
        data.message ||
          data.error ||
          (isAm
            ? "የሁሉም ተማሪዎች Mid፣ Assignment እና Final ውጤት ተሳውቋል እንዲሁም Grade ለ Head ተልኳል።"
            : "All students' Mid, Assignment & Final scores announced and grades sent to Head!")
      );
      await loadTeacherExtras();
    } catch {
      setNotice("Network error while announcing results.");
    }
  }

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    if (!matTitle.trim() || !matCourseId) return;
    setSavingMat(true);
    setNotice("");
    const chosenCourse = assignedCourses.find(
      (c) => String(c.course_id) === String(matCourseId)
    );
    const payload = {
      course_id: Number(matCourseId),
      course_code: chosenCourse?.code || "",
      title: matTitle.trim(),
      doc_type: matType,
      file_name: matFileName,
      file_base64: matFileBase64,
      file_path: matFileName
        ? `/uploads/${matFileName}`
        : "/uploads/lecture-material.pdf",
    };
    try {
      let ok = false;
      if (onAddPdf) {
        ok = await onAddPdf(payload);
      } else if (token) {
        const res = await fetch(`${API_BASE}/teacher/materials`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
      }

      if (ok) {
        setMatTitle("");
        setMatFileName("");
        setMatFileBase64("");
        setNotice(
          `${matType} material uploaded for ${chosenCourse?.code || "course"}!`
        );
        if (onRefresh) await onRefresh();
      }
    } finally {
      setSavingMat(false);
    }
  };

  const handlePublishExam = async (e) => {
    e.preventDefault();
    if (!examTitle.trim() || !examCourseId || draftQuestions.length === 0) return;
    setSavingExam(true);
    setNotice("");
    const chosenCourse = assignedCourses.find(
      (c) => String(c.course_id) === String(examCourseId)
    );
    const payload = {
      course_id: Number(examCourseId),
      course_code: (examCourseCode || chosenCourse?.code || "")
        .trim()
        .toUpperCase(),
      title: examTitle.trim(),
      duration_minutes: Number(durationMinutes || 45),
      start_at: examStartAt || null,
      verification_code: verificationCode.trim() || "INU-EXAM-2026",
      questions: draftQuestions,
    };
    try {
      let ok = false;
      if (onCreateExam) {
        ok = await onCreateExam(payload);
      } else if (token) {
        const res = await fetch(`${API_BASE}/teacher/courses-with-questions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        ok = res.ok;
      }

      if (ok) {
        setExamTitle("");
        setDraftQuestions([]);
        setNotice(
          isAm
            ? "ፈተና ከ Course Code፣ Verification ቁጥር እና የፈተና ሰዓት ጋር ተዘጋጅቷል።"
            : "Exam prepared with Course Code, Verification Number & Exam Schedule!"
        );
        if (onRefresh) await onRefresh();
      }
    } finally {
      setSavingExam(false);
    }
  };

  const visibleExamsForTime = safeExams.filter((ex) => isExamTimeReached(ex));

  return (
    <div style={pageWrapStyle}>
      {/* Header Card */}
      <div style={cardStyle}>
        <div style={headerRowStyle}>
          <div>
            <span style={roleBadgeStyle}>ROLE: TEACHER</span>
            <h3 style={titleStyle}>
              {isAm
                ? "የመምህር ዳሽቦርድ (Teacher Dashboard)"
                : "Teacher Dashboard"}
            </h3>
            <div style={mutedStyle}>
              {staffUser?.full_name} ({staffUser?.staff_code})
              {teacherDept ? ` • ${teacherDept}` : ""} • Assigned Courses:{" "}
              {assignedCourses.length} • Assigned Students:{" "}
              {assignedStudents.length}
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await loadTeacherExtras();
              if (onRefresh) await onRefresh();
            }}
            style={secondaryBtn}
          >
            {isAm ? "አድስ" : "Refresh"}
          </button>
        </div>

        <div style={infoBoxStyle}>
          {isAm
            ? "የትላከላቸውን ተማሪ እና ኮርስ ብቻ ያያሉ/ያስተምራሉ። ፈተና የፈተና ሰዓት ሲደርስ ብቻ ይታያል።"
            : "You only view and teach students and courses sent to you. Exams appear once the scheduled exam time arrives."}
        </div>

        {notice && <div style={noticeBannerStyle}>{notice}</div>}
      </div>

      {/* Assigned Courses & Student Batches from Head */}
      <div style={cardStyle}>
        <h5 style={sectionHeading}>
          {isAm
            ? "ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር"
            : "Courses & Students Sent by Department Head"}
        </h5>
        <div style={{ overflowX: "auto", maxHeight: 220, overflowY: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Batch</th>
                <th style={thStyle}>Course</th>
                <th style={thStyle}>Student</th>
              </tr>
            </thead>
            <tbody>
              {myAssignments.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}
                  >
                    No courses or students sent to you yet.
                  </td>
                </tr>
              ) : (
                myAssignments.map((a) => (
                  <tr key={a.assignment_id}>
                    <td style={tdStyle}>
                      <span style={batchPillStyle}>{a.batch_code}</span>
                    </td>
                    <td style={tdStyle}>
                      {a.course_code_join ||
                        a.course_code ||
                        a.course_id ||
                        "Assigned"}
                    </td>
                    <td style={tdStyle}>
                      {a.student_full_name
                        ? `${a.student_full_name} (${
                            a.institution_student_id || a.student_id
                          })`
                        : a.student_id}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scores (Mid + Assignment + Final -> Announce & Send to Head) + PPT/PDF/Assignment Upload */}
      <div style={twoColGrid}>
        <div style={cardStyle}>
          <div style={{ ...headerRowStyle, marginBottom: 12 }}>
            <h5 style={{ ...sectionHeading, margin: 0 }}>
              {isAm
                ? "Mid፣ Assignment እና Final ውጤት • አሳውቅ & ለ Head ላክ"
                : "Mid, Assignment & Final Scores • Announce & Send Grade to Head"}
            </h5>
            <button
              type="button"
              onClick={handleAnnounceAllMidAssignmentFinal}
              style={greenBtn}
            >
              {isAm
                ? "የሁሉንም ውጤት አሳውቅ & ለ Head ላክ"
                : "Announce All & Send Grade to Head"}
            </button>
          </div>

          <form onSubmit={handleSaveGrade} style={{ display: "grid", gap: 10 }}>
            <div style={grid2}>
              <div>
                <label style={labelStyle}>Assigned Student</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  style={inputStyle}
                  required
                >
                  <option value="">-- Select Assigned Student --</option>
                  {assignedStudents.map((s) => (
                    <option key={resolveStudentIdentity(s.student_id, typeof students !== "undefined" ? students : []).label} value={resolveStudentIdentity(s.student_id, typeof students !== "undefined" ? students : []).label}>
                      [{s.batch_code}] {s.full_name} ({s.institution_student_id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Assigned Course</label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  style={inputStyle}
                  required
                >
                  <option value="">-- Select Assigned Course --</option>
                  {assignedCourses.map((c) => (
                    <option key={c.course_id} value={c.course_id}>
                      {c.code} - {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={grid3}>
              <div>
                <label style={labelStyle}>Mid</label>
                <input
                  type="number"
                  step="0.01"
                  value={midScore}
                  onChange={(e) => setMidScore(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>
              <div>
                <label style={labelStyle}>Assignment</label>
                <input
                  type="number"
                  step="0.01"
                  value={assignmentScore}
                  onChange={(e) => setAssignmentScore(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>
              <div>
                <label style={labelStyle}>Final</label>
                <input
                  type="number"
                  step="0.01"
                  value={finalScore}
                  onChange={(e) => setFinalScore(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={
                savingGrade ||
                assignedStudents.length === 0 ||
                assignedCourses.length === 0
              }
              style={primaryBtn}
            >
              {savingGrade
                ? "Saving..."
                : isAm
                ? "ውጤት አስቀምጥ እና ለ Head ላክ"
                : "Save Score & Send to Head"}
            </button>
          </form>

          <div style={{ overflowX: "auto", maxHeight: 190, overflowY: "auto", marginTop: 14 }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Student</th>
                  <th style={thStyle}>Course</th>
                  <th style={thStyle}>Mid / Asg / Final</th>
                  <th style={thStyle}>Total &amp; Grade</th>
                </tr>
              </thead>
              <tbody>
                {gradeRows.map((g) => (
                  <tr key={g.grade_id}>
                    <td style={tdStyle}>{g.full_name}</td>
                    <td style={tdStyle}>{g.code}</td>
                    <td style={tdStyle}>
                      {g.mid_score ?? 0} / {g.assignment_score ?? 0} /{" "}
                      {g.final_score ?? 0}
                    </td>
                    <td style={tdStyle}>
                      <strong>{g.score}</strong> ({g.grade})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={cardStyle}>
          <h5 style={sectionHeading}>
            {isAm
              ? "PPT፣ PDF እና Assignment ጫን"
              : "Upload PPT, PDF & Assignment"}
          </h5>
          <form onSubmit={handleSaveMaterial} style={{ display: "grid", gap: 10 }}>
            <div style={grid2}>
              <input
                type="text"
                placeholder="Title (e.g. Ch. 2 Slides / Assignment 1)"
                value={matTitle}
                onChange={(e) => setMatTitle(e.target.value)}
                style={inputStyle}
                required
              />
              <select
                value={matType}
                onChange={(e) => setMatType(e.target.value)}
                style={inputStyle}
              >
                <option value="PPT">PPT</option>
                <option value="PDF">PDF</option>
                <option value="Assignment">Assignment</option>
                <option value="Handout">Handout</option>
              </select>
            </div>

            <select
              value={matCourseId}
              onChange={(e) => setMatCourseId(e.target.value)}
              style={inputStyle}
              required
            >
              <option value="">-- Select Assigned Course --</option>
              {assignedCourses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>

            <input
              type="file"
              accept=".ppt,.pptx,.pdf,.doc,.docx,.zip"
              onChange={handleMaterialFile}
              style={inputStyle}
            />

            <button
              type="submit"
              disabled={savingMat || assignedCourses.length === 0}
              style={darkBtn}
            >
              {savingMat
                ? "Uploading..."
                : isAm
                ? "ፋይል ጫን"
                : "Upload Material"}
            </button>
          </form>
          <div style={{ ...mutedStyle, marginTop: 12 }}>
            Uploaded materials: {safePdfs.length}
          </div>
        </div>
      </div>

      {/* Prepare Exam (T/F, Choice, Blankspace + Course Code + Verification + Exam Time) */}
      <div style={cardStyle}>
        <h5 style={sectionHeading}>
          {isAm
            ? "ፈተና ማዘጋጀት (T/F, Choice, Blankspace + Course Code + Verification + ሰዓት)"
            : "Prepare Exam (T/F, Choice, Blankspace + Course Code, Verification & Exam Time)"}
        </h5>

        <div style={{ ...grid5, marginBottom: 14 }}>
          <div>
            <label style={labelStyle}>Exam Title *</label>
            <input
              type="text"
              placeholder="e.g. Midterm Exam"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Assigned Course *</label>
            <select
              value={examCourseId}
              onChange={(e) => {
                setExamCourseId(e.target.value);
                const found = assignedCourses.find(
                  (c) => String(c.course_id) === String(e.target.value)
                );
                if (found) setExamCourseCode(found.code || "");
              }}
              style={inputStyle}
            >
              <option value="">-- Select Assigned Course --</option>
              {assignedCourses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Course Code *</label>
            <input
              type="text"
              value={examCourseCode}
              onChange={(e) => setExamCourseCode(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Verification No. *</label>
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Exam Time &amp; Min</label>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="datetime-local"
                value={examStartAt}
                onChange={(e) => setExamStartAt(e.target.value)}
                style={inputStyle}
              />
              <input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                style={{ ...inputStyle, width: 70 }}
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleAddSingleQuestion} style={subBoxStyle}>
          <div style={{ ...grid4, marginBottom: 10 }}>
            <div>
              <label style={labelStyle}>Question Type</label>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value)}
                style={inputStyle}
              >
                <option value="choice">Choice (Multiple Choice)</option>
                <option value="tf">T/F (True / False)</option>
                <option value="blank">Blankspace</option>
              </select>
            </div>
            <div style={{ gridColumn: "span 3" }}>
              <label style={labelStyle}>Question *</label>
              <input
                type="text"
                placeholder={
                  qType === "blank"
                    ? "e.g. TCP provides ____ delivery."
                    : "Enter question..."
                }
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
          </div>

          {qType === "choice" && (
            <div style={{ ...grid5, marginBottom: 10 }}>
              <input
                type="text"
                placeholder="Option A"
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
                style={inputStyle}
                required
              />
              <input
                type="text"
                placeholder="Option B"
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
                style={inputStyle}
                required
              />
              <input
                type="text"
                placeholder="Option C"
                value={optC}
                onChange={(e) => setOptC(e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Option D"
                value={optD}
                onChange={(e) => setOptD(e.target.value)}
                style={inputStyle}
              />
              <select
                value={correctOpt}
                onChange={(e) => setCorrectOpt(e.target.value)}
                style={inputStyle}
              >
                <option value="A">Ans: A</option>
                <option value="B">Ans: B</option>
                <option value="C">Ans: C</option>
                <option value="D">Ans: D</option>
              </select>
            </div>
          )}

          {qType === "tf" && (
            <div style={{ maxWidth: 240, marginBottom: 10 }}>
              <select
                value={correctOpt}
                onChange={(e) => setCorrectOpt(e.target.value)}
                style={inputStyle}
              >
                <option value="A">True (A)</option>
                <option value="B">False (B)</option>
              </select>
            </div>
          )}

          {qType === "blank" && (
            <div style={{ maxWidth: 360, marginBottom: 10 }}>
              <input
                type="text"
                placeholder="Blankspace Answer *"
                value={blankAnswer}
                onChange={(e) => setBlankAnswer(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
          )}

          <button type="submit" style={secondaryBtn}>
            + Add Question ({draftQuestions.length})
          </button>
        </form>

        <div style={subBoxStyle}>
          <label style={labelStyle}>
            Bulk Questions (TYPE | Question | A | B | C | D | Answer)
          </label>
          <textarea
            rows={3}
            placeholder={`CHOICE | 2 + 2 = ? | 3 | 4 | 5 | 6 | B\nTF | HTTP is stateless. | True | False | | | A\nBLANK | Default HTTPS port is ____. | 443 | | | | 443`}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            style={{ ...inputStyle, marginBottom: 10 }}
          />
          <button
            type="button"
            onClick={handleBulkImportQuestions}
            style={secondaryBtn}
          >
            Import Questions
          </button>
        </div>

        <button
          type="button"
          disabled={
            savingExam ||
            !examTitle.trim() ||
            !examCourseId ||
            draftQuestions.length === 0
          }
          onClick={handlePublishExam}
          style={greenBtn}
        >
          {savingExam
            ? "Publishing..."
            : isAm
            ? "ፈተና አዘጋጅ (Save Exam)"
            : "Save & Schedule Exam"}
        </button>

        <div style={{ ...mutedStyle, marginTop: 10 }}>
          Active exams visible at scheduled time: {visibleExamsForTime.length} /{" "}
          {safeExams.length}
        </div>
      </div>
    </div>
  );
}

const pageWrapStyle = {
  maxWidth: 1160,
  margin: "0 auto",
  padding: "8px 0 40px",
  color: "#f8fafc",
};

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 20,
  marginBottom: 18,
};

const subBoxStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 12,
  padding: 14,
  marginBottom: 14,
};

const infoBoxStyle = {
  background: "#061529",
  border: "1px solid #1e3a5f",
  color: "#cbd5e1",
  padding: "10px 14px",
  borderRadius: 10,
  fontSize: 13,
  lineHeight: 1.6,
  marginTop: 14,
};

const noticeBannerStyle = {
  background: "#0c2544",
  border: "1px solid #38bdf8",
  color: "#e0f2fe",
  padding: "10px 14px",
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 600,
  marginTop: 12,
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
  fontSize: 13,
  color: "#94a3b8",
};

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 700,
  color: "#cbd5e1",
  marginBottom: 5,
};

const inputStyle = {
  width: "100%",
  padding: "9px 11px",
  borderRadius: 10,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 13,
  boxSizing: "border-box",
};

const headerRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 12,
};

const twoColGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
  gap: 18,
};

const grid2 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: 10,
};

const grid3 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: 10,
};

const grid4 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
  gap: 10,
};

const grid5 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: 10,
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
};

const thStyle = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "1px solid #17355c",
  background: "#061529",
  color: "#facc15",
};

const tdStyle = {
  padding: "8px 10px",
  borderBottom: "1px solid #122947",
  color: "#e2e8f0",
};

const batchPillStyle = {
  display: "inline-block",
  background: "#0284c7",
  color: "#fff",
  padding: "2px 8px",
  borderRadius: 6,
  fontSize: 11,
  fontWeight: 800,
};

const primaryBtn = {
  background: "#0284c7",
  color: "#fff",
  border: "none",
  borderRadius: 9,
  padding: "9px 14px",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

const greenBtn = {
  background: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: 9,
  padding: "9px 14px",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

const darkBtn = {
  background: "#1e293b",
  color: "#fff",
  border: "1px solid #334155",
  borderRadius: 9,
  padding: "9px 14px",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

const secondaryBtn = {
  background: "#0c2544",
  color: "#f8fafc",
  border: "1px solid #2b4c7e",
  borderRadius: 9,
  padding: "8px 12px",
  fontWeight: 600,
  fontSize: 12,
  cursor: "pointer",
};