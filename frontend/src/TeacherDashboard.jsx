import React from "react";
import { useEffect, useMemo, useState } from "react";

function __enforceNumbersOnly(val, allowDecimal = true) {
  const raw = String(val ?? "");
  if (!allowDecimal) return raw.replace(/[^0-9]/g, "");
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  return parts.length > 1 ? parts[0] + "." + parts.slice(1).join("") : cleaned;
}

function __enforceLettersOnly(val) {
  const raw = String(val ?? "");
  // Allow Latin letters, Ethiopic letters, spaces, apostrophes, and hyphens; block digits
  return raw.replace(/[0-9]/g, "").replace(/[^A-Za-zሀ-፿s'-]/g, "");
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



function BatchButtonSelector({ students = [], courses = [], onSendBatchStudents }) {
  const normalizedStudents = useMemo(() => {
    const rawList = Array.isArray(students) && students.length > 0 ? students : [];
    const seen = new Set();
    const out = [];

    for (let i = 0; i < rawList.length; i++) {
      const s = rawList[i];
      if (!s) continue;
      if (typeof s === "string" || typeof s === "number") continue;

      const sid = String(
        s.studentId || s.student_id || s.institution_student_id || s.sid || s.rollNo || s.code || ""
      ).trim();
      const name = String(
        s.fullName || s.full_name || s.studentName || s.student_name || s.name || ""
      ).trim();
      const batch = String(
        s.batch || s.batchName || s.batch_name || s.semBatch || s.section || "General Batch"
      ).trim();
      const course = String(
        s.course || s.courseName || s.course_name || s.courseCode || s.subject || ""
      ).trim();

      if (!sid && !name) continue;
      if (/^[A-Za-zሀ-፿]{1,2}$/.test(name)) continue;
      const key = (sid || name).toLowerCase() + "::" + batch.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      out.push({
        id: sid || ("STU-" + (i + 1)),
        studentId: sid || ("STU-" + (i + 1)),
        fullName: name || sid || ("Student " + (i + 1)),
        batch,
        course,
      });
    }

    // Fallback to localStorage student collections only if props have no real named/ID students
    if (out.length === 0 && typeof window !== "undefined") {
      try {
        for (let idx = 0; idx < window.localStorage.length; idx++) {
          const k = window.localStorage.key(idx);
          if (!k || !/student/i.test(k)) continue;
          const parsed = JSON.parse(window.localStorage.getItem(k) || "null");
          const arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.students) ? parsed.students : []);
          for (let j = 0; j < arr.length; j++) {
            const item = arr[j];
            if (!item || typeof item !== "object") continue;
            const sid = String(item.studentId || item.student_id || item.institution_student_id || item.id || "").trim();
            const name = String(item.fullName || item.full_name || item.name || "").trim();
            const batch = String(item.batch || item.batchName || item.batch_name || item.semBatch || "General Batch").trim();
            if (!sid && !name) continue;
      if (/^[A-Za-zሀ-፿]{1,2}$/.test(name)) continue;
            const uKey = (sid || name).toLowerCase() + "::" + batch.toLowerCase();
            if (seen.has(uKey)) continue;
            seen.add(uKey);
            out.push({
              id: sid || ("STU-" + (j + 1)),
              studentId: sid || ("STU-" + (j + 1)),
              fullName: name || sid,
              batch,
              course: String(item.course || item.courseName || "").trim(),
            });
          }
        }
      } catch (_) {}
    }

    return out;
  }, [students]);

  const batchList = useMemo(() => {
    const map = new Map();
    for (const st of normalizedStudents) {
      const b = st.batch || "General Batch";
      map.set(b, (map.get(b) || 0) + 1);
    }
    return Array.from(map.entries()).map(([batch, count]) => ({ batch, count }));
  }, [normalizedStudents]);

  const [activeBatch, setActiveBatch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [sentNotice, setSentNotice] = useState("");

  const filteredStudents = useMemo(() => {
    if (!activeBatch) return normalizedStudents;
    return normalizedStudents.filter((s) => s.batch.toLowerCase() === activeBatch.toLowerCase());
  }, [normalizedStudents, activeBatch]);

  const toggleStudent = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectAllFiltered = () => {
    const ids = filteredStudents.map((s) => s.id);
    const allChosen = ids.length > 0 && ids.every((id) => selectedIds.includes(id));
    setSelectedIds(allChosen ? [] : ids);
  };

  const handleSendToBatch = () => {
    const chosen = filteredStudents.filter((s) => selectedIds.includes(s.id));
    const finalList = chosen.length > 0 ? chosen : filteredStudents;
    const targetLabel = activeBatch || "All Batches";
    if (typeof onSendBatchStudents === "function") {
      onSendBatchStudents(finalList, targetLabel);
    }
    setSentNotice("ለ " + targetLabel + " (" + finalList.length + " ተማሪ) ተልኳል።");
  };

  return (
    <div style={{ marginTop: 18, padding: 14, borderRadius: 10, border: "1px solid rgba(148,163,184,0.35)", background: "rgba(15,23,42,0.65)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 12 }}>
        <strong>Batch በ Button ምረጥ እና የተማሪ ስም + ID ላክ</strong>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            onClick={() => {
              setActiveBatch("");
              setSelectedIds([]);
              setSentNotice("");
            }}
            style={{
              padding: "7px 12px",
              borderRadius: 7,
              cursor: "pointer",
              fontWeight: activeBatch === "" ? 700 : 500,
              border: activeBatch === "" ? "2px solid #38bdf8" : "1px solid #64748b",
            }}
          >
            ሁሉም Batch ({normalizedStudents.length})
          </button>

          {batchList.map((bItem) => {
            const isSelected = activeBatch === bItem.batch;
            return (
              <button
                key={bItem.batch}
                type="button"
                onClick={() => {
                  setActiveBatch(bItem.batch);
                  setSelectedIds([]);
                  setSentNotice("");
                }}
                style={{
                  padding: "7px 12px",
                  borderRadius: 7,
                  cursor: "pointer",
                  fontWeight: isSelected ? 700 : 500,
                  border: isSelected ? "2px solid #22c55e" : "1px solid #64748b",
                }}
              >
                {bItem.batch} ({bItem.count})
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
        <button type="button" onClick={selectAllFiltered} style={{ padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>
          {filteredStudents.length > 0 && filteredStudents.every((s) => selectedIds.includes(s.id))
            ? "ምርጫ አንሳ"
            : "ተማሪዎችን ምረጥ (" + filteredStudents.length + ")"}
        </button>
        <button type="button" onClick={handleSendToBatch} style={{ padding: "6px 14px", borderRadius: 6, cursor: "pointer", fontWeight: 700 }}>
          የተመረጡትን ወደ Batch ላክ ({selectedIds.length || filteredStudents.length})
        </button>
      </div>

      {sentNotice && (
        <div style={{ marginBottom: 10, padding: "8px 12px", borderRadius: 6, background: "rgba(34,197,94,0.18)", fontSize: 13 }}>
          {sentNotice}
        </div>
      )}

      {filteredStudents.length === 0 ? (
        <div style={{ fontSize: 13, opacity: 0.85 }}>
          በዚህ Batch የተመዘገቡ የተማሪ ስም እና ID records ገና አልተጫኑም።
        </div>
      ) : (
        <div style={{ maxHeight: 260, overflowY: "auto", display: "grid", gap: 6 }}>
          {filteredStudents.map((st) => (
            <label
              key={st.id + "-" + st.batch}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 8px",
                borderRadius: 6,
                border: "1px solid rgba(148,163,184,0.2)",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(st.id)}
                onChange={() => toggleStudent(st.id)}
              />
              <span>
                <strong>ID: {st.studentId}</strong> — <strong>{st.fullName}</strong>{" "}
                <span style={{ opacity: 0.8 }}>[{st.batch}{st.course ? " • " + st.course : ""}]</span>
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}


if (typeof window !== "undefined" && !window.__FIELD_TYPE_GUARDS_INSTALLED__) {
  window.__FIELD_TYPE_GUARDS_INSTALLED__ = true;
  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el || (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA")) return;
    if (el.type === "password" || el.type === "checkbox" || el.type === "radio" || el.type === "file") return;

    const meta = [
      el.name || "",
      el.id || "",
      el.placeholder || "",
      el.getAttribute("aria-label") || "",
      (el.closest && el.closest("label") ? el.closest("label").textContent : "") || "",
      (el.parentElement ? el.parentElement.textContent : "") || "",
    ].join(" ").toLowerCase();

    const isScoreOrNumber =
      el.type === "number" ||
      el.inputMode === "numeric" ||
      el.inputMode === "decimal" ||
      /\b(mid|assignment|asg|final|score|mark|grade|total|min|minutes|count|age|phone|tel|qty|quantity|amount|price|year|semester|sem|verification)\b/.test(meta);

    const isNameField =
      !isScoreOrNumber &&
      /\b(name|fullname|full_name|studentname|teachername|headname|ስም|ሙሉ ስም)\b/.test(meta);

    if (isScoreOrNumber) {
      const next = __enforceNumbersOnly(el.value, !/\b(min|minutes|year|semester|sem|count|qty|age)\b/.test(meta));
      if (next !== el.value) {
        el.value = next;
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } else if (isNameField) {
      const next = __enforceLettersOnly(el.value);
      if (next !== el.value) {
        el.value = next;
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  }, true);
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
                    <option key={s.student_id} value={s.student_id}>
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

      <BatchButtonSelector
        students={Array.isArray(students) ? students : []}
        courses={Array.isArray(courses) ? courses : []}
        onSendBatchStudents={(chosen, batchName) => {
          if (typeof setStatusMsg === "function") {
            setStatusMsg("Sent " + chosen.length + " student(s) to " + batchName);
          }
        }}
      />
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