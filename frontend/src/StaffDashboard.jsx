import React, { useEffect, useMemo, useState } from "react";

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

function safeParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (_) {
    return fallback;
  }
}

function isPureNumberToken(val) {
  return /^\d+$/.test(String(val || "").trim());
}

function extractStudentRecord(obj, fallbackBatch = "", fallbackCourse = "") {
  if (!obj || typeof obj !== "object") return null;

  const candidateIds = [
    obj.student_id,
    obj.studentId,
    obj.stuId,
    obj.sid,
    obj.id,
    obj.code,
    obj.studentCode,
    obj.roll_no,
    obj.rollNo
  ]
    .map((v) => String(v || "").trim())
    .filter((v) => v && v.toLowerCase() !== "assigned" && v.toLowerCase() !== "n/a");

  const candidateNames = [
    obj.full_name,
    obj.fullName,
    obj.student_name,
    obj.studentName,
    obj.name
  ]
    .map((v) => String(v || "").trim())
    .filter((v) => v && v.toLowerCase() !== "assigned" && v.toLowerCase() !== "student");

  const id = candidateIds.find((v) => !isPureNumberToken(v)) || "";
  const name = candidateNames.find((v) => !isPureNumberToken(v)) || "";

  // Must have a real student ID or real full name (not just "Assigned" or a row number like "1".."37")
  if (!id && !name) return null;

  const batch = String(
    obj.batch || obj.batchName || obj.batch_name || obj.batch_code || fallbackBatch || ""
  ).trim();

  const course = String(
    obj.course || obj.courseName || obj.course_name || obj.course_title || obj.title || fallbackCourse || ""
  ).trim();

  return {
    id: id || name,
    name: name || id,
    batch: batch || "Assigned Batch",
    course: course || "Assigned Course"
  };
}

function readAssignedDataForTeacher(staffUser) {
  const code = String(staffUser?.staff_code || staffUser?.code || staffUser?.id || "")
    .trim()
    .toUpperCase();
  const fullName = String(staffUser?.full_name || staffUser?.name || "")
    .trim()
    .toLowerCase();

  const coursesMap = new Map();
  const studentsMap = new Map();
  const batchesSet = new Set();
  const matchedKeys = [];

  const matchesTeacher = (item) => {
    if (!item || typeof item !== "object") return false;
    const tCode = String(
      item.teacherCode ||
        item.teacher_code ||
        item.staffCode ||
        item.staff_code ||
        item.instructorCode ||
        item.assignedToCode ||
        item.assigned_teacher_code ||
        item.targetTeacher ||
        item.target_teacher ||
        ""
    )
      .trim()
      .toUpperCase();

    const tName = String(
      item.teacherName ||
        item.teacher_name ||
        item.instructorName ||
        item.assignedTo ||
        item.assigned_teacher ||
        ""
    )
      .trim()
      .toLowerCase();

    if (!tCode && !tName) return false;
    if (code && tCode && (tCode === code || tCode.includes(code) || code.includes(tCode))) return true;
    if (fullName && tName && (tName.includes(fullName) || fullName.includes(tName))) return true;
    return false;
  };

  const addCourse = (c, fallbackBatch) => {
    if (!c) return;
    if (typeof c === "string") {
      const title = c.trim();
      if (!title || title.toLowerCase() === "assigned" || isPureNumberToken(title)) return;
      const b = String(fallbackBatch || "Assigned Batch").trim();
      batchesSet.add(b);
      coursesMap.set(title.toLowerCase() + "::" + b.toLowerCase(), { code: title, title, batch: b });
      return;
    }
    if (typeof c === "object") {
      const title = String(
        c.course_title || c.courseName || c.course_name || c.title || c.course || c.name || c.course_code || c.code || ""
      ).trim();
      if (!title || title.toLowerCase() === "assigned" || isPureNumberToken(title)) return;
      const b = String(c.batch || c.batchName || c.batch_code || fallbackBatch || "Assigned Batch").trim();
      batchesSet.add(b);
      coursesMap.set(title.toLowerCase() + "::" + b.toLowerCase(), {
        code: String(c.course_code || c.code || title).trim(),
        title,
        batch: b
      });
    }
  };

  const addStudent = (st, fallbackBatch, fallbackCourse) => {
    const rec = extractStudentRecord(st, fallbackBatch, fallbackCourse);
    if (!rec) return;
    batchesSet.add(rec.batch);
    const k = rec.id.toLowerCase() + "::" + rec.name.toLowerCase() + "::" + rec.batch.toLowerCase();
    if (!studentsMap.has(k)) {
      studentsMap.set(k, rec);
    }
  };

  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (!key) continue;
    if (/grade|exam|material|notification|wipe|clean|theme|lang/i.test(key)) continue;

    const rawVal = window.localStorage.getItem(key);
    const parsed = safeParse(rawVal, null);
    if (!parsed) continue;

    let keyHit = false;

    const walk = (node, batchCtx = "", courseCtx = "") => {
      if (!node) return;
      if (Array.isArray(node)) {
        node.forEach((entry) => {
          if (!entry || typeof entry !== "object") return;
          const b = String(entry.batch || entry.batchName || entry.batch_code || batchCtx || "").trim();
          const c = String(
            entry.course || entry.courseName || entry.course_name || entry.course_title || entry.title || courseCtx || ""
          ).trim();

          if (matchesTeacher(entry)) {
            keyHit = true;
            if (b) batchesSet.add(b);
            if (c) addCourse(entry, b);
            if (Array.isArray(entry.courses)) entry.courses.forEach((crs) => addCourse(crs, b));
            if (Array.isArray(entry.assignedCourses)) entry.assignedCourses.forEach((crs) => addCourse(crs, b));
            if (Array.isArray(entry.students)) entry.students.forEach((s) => addStudent(s, b, c));
            if (Array.isArray(entry.assignedStudents)) entry.assignedStudents.forEach((s) => addStudent(s, b, c));
            addStudent(entry, b, c);
          }

          if (entry.students && Array.isArray(entry.students)) {
            entry.students.forEach((s) => {
              if (matchesTeacher(s)) {
                keyHit = true;
                addStudent(s, b, c);
              }
            });
          }

          if (entry.batches && typeof entry.batches === "object") {
            walk(entry.batches, b, c);
          }
        });
      } else if (typeof node === "object") {
        for (const prop of Object.keys(node)) {
          const val = node[prop];
          if (!val || typeof val !== "object") continue;
          const propUpper = prop.toUpperCase();
          if (code && (propUpper === code || propUpper.includes(code))) {
            keyHit = true;
            const b = String(val.batch || val.batchName || batchCtx || "").trim();
            const c = String(val.course || val.courseName || val.course_title || courseCtx || "").trim();
            if (Array.isArray(val.batches)) val.batches.forEach((bt) => bt && batchesSet.add(String(bt)));
            if (Array.isArray(val.courses)) val.courses.forEach((crs) => addCourse(crs, b));
            if (Array.isArray(val.students)) val.students.forEach((st) => addStudent(st, b, c));
            walk(val, b, c);
          } else {
            walk(val, batchCtx, courseCtx);
          }
        }
      }
    };

    walk(parsed);
    if (keyHit) matchedKeys.push(key);
  }

  return {
    batches: Array.from(batchesSet),
    courses: Array.from(coursesMap.values()),
    students: Array.from(studentsMap.values()),
    matchedKeys
  };
}

export default function StaffDashboard({ staffUser, lang = "am" }) {
  const isAm = lang !== "en";
  const teacherCode = String(staffUser?.staff_code || staffUser?.code || staffUser?.id || "T_AGERIE").trim();
  const teacherName = String(staffUser?.full_name || staffUser?.name || "Agerie B.").trim();

  const [assigned, setAssigned] = useState(() => readAssignedDataForTeacher(staffUser));
  const [selectedSection, setSelectedSection] = useState("overview");
  const [selectedBatch, setSelectedBatch] = useState("ALL");

  const [gradeStudentKey, setGradeStudentKey] = useState("");
  const [gradeCourseKey, setGradeCourseKey] = useState("");
  const [midScore, setMidScore] = useState("");
  const [assignmentScore, setAssignmentScore] = useState("");
  const [finalScore, setFinalScore] = useState("");
  const [gradeRecords, setGradeRecords] = useState(() => {
    const key = "ethio_uni_hub_teacher_grades_" + teacherCode;
    return safeParse(window.localStorage.getItem(key), []);
  });
  const [statusMsg, setStatusMsg] = useState("");

  const [matTitle, setMatTitle] = useState("");
  const [matType, setMatType] = useState("PPT");
  const [matCourse, setMatCourse] = useState("");
  const [matBatch, setMatBatch] = useState("ALL");
  const [materials, setMaterials] = useState(() => {
    const key = "ethio_uni_hub_teacher_materials_" + teacherCode;
    return safeParse(window.localStorage.getItem(key), []);
  });

  const [examTitle, setExamTitle] = useState("");
  const [examCourse, setExamCourse] = useState("");
  const [examBatch, setExamBatch] = useState("ALL");
  const [examCode, setExamCode] = useState("");
  const [verificationNo, setVerificationNo] = useState("INU-EXAM-2026");
  const [examDateTime, setExamDateTime] = useState("");
  const [examDuration, setExamDuration] = useState("45");
  const [qType, setQType] = useState("CHOICE");
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [qAnswer, setQAnswer] = useState("A");
  const [questions, setQuestions] = useState([]);
  const [bulkText, setBulkText] = useState(
    "CHOICE | 2 + 2 = ? | 3 | 4 | 5 | 6 | B\nTF | HTTP is stateless. | True | False | | | A\nBLANK | Default HTTPS port is ____. | 443 | | | | 443"
  );
  const [savedExams, setSavedExams] = useState(() => {
    const key = "ethio_uni_hub_teacher_exams_" + teacherCode;
    return safeParse(window.localStorage.getItem(key), []);
  });

  const refreshAssigned = () => {
    const fresh = readAssignedDataForTeacher(staffUser);
    setAssigned(fresh);
    setStatusMsg(
      isAm
        ? `የተላኩ ኮርሶች: ${fresh.courses.length} • ስም እና ID ያላቸው ተማሪዎች: ${fresh.students.length}`
        : `Assigned Courses: ${fresh.courses.length} • Students with Name & ID: ${fresh.students.length}`
    );
  };

  useEffect(() => {
    setAssigned(readAssignedDataForTeacher(staffUser));
    const onSync = () => setAssigned(readAssignedDataForTeacher(staffUser));
    window.addEventListener("storage", onSync);
    window.addEventListener("focus", onSync);
    return () => {
      window.removeEventListener("storage", onSync);
      window.removeEventListener("focus", onSync);
    };
  }, [staffUser]);

  useEffect(() => {
    try {
      window.localStorage.setItem("ethio_uni_hub_teacher_grades_" + teacherCode, JSON.stringify(gradeRecords));
    } catch (_) {}
  }, [gradeRecords, teacherCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem("ethio_uni_hub_teacher_materials_" + teacherCode, JSON.stringify(materials));
    } catch (_) {}
  }, [materials, teacherCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem("ethio_uni_hub_teacher_exams_" + teacherCode, JSON.stringify(savedExams));
    } catch (_) {}
  }, [savedExams, teacherCode]);

  const filteredStudents = useMemo(() => {
    if (selectedBatch === "ALL") return assigned.students;
    return assigned.students.filter((s) => s.batch === selectedBatch);
  }, [assigned.students, selectedBatch]);

  const filteredCourses = useMemo(() => {
    if (selectedBatch === "ALL") return assigned.courses;
    return assigned.courses.filter((c) => c.batch === selectedBatch);
  }, [assigned.courses, selectedBatch]);

  const computeGrade = (total) => {
    if (total >= 85) return "A";
    if (total >= 75) return "B";
    if (total >= 60) return "C";
    if (total >= 50) return "D";
    return "F";
  };

  const notifyComponent = (componentName) => {
    const st = filteredStudents.find((s) => `${s.id}__${s.batch}` === gradeStudentKey) || filteredStudents[0];
    const crs = filteredCourses.find((c) => `${c.title}__${c.batch}` === gradeCourseKey)?.title || st?.course || "Course";
    if (!st) {
      setStatusMsg(isAm ? "መጀመሪያ ስም እና ID ያለው የተላከ ተማሪ መኖሩን ያረጋግጡ።" : "No assigned student with Name & ID found.");
      return;
    }

    const mVal = midScore === "" ? null : Number(midScore);
    const aVal = assignmentScore === "" ? null : Number(assignmentScore);
    const fVal = finalScore === "" ? null : Number(finalScore);
    const sum = (Number(midScore) || 0) + (Number(assignmentScore) || 0) + (Number(finalScore) || 0);
    const grade = computeGrade(sum);

    const record = {
      id: Date.now() + "_" + componentName,
      studentId: st.id,
      studentName: st.name,
      batch: st.batch,
      course: crs,
      component: componentName,
      mid: mVal,
      assignment: aVal,
      final: fVal,
      total: sum,
      grade,
      sentToHead: true,
      notifiedAt: new Date().toLocaleString()
    };

    setGradeRecords((prev) => [record, ...prev]);

    try {
      const headInboxKey = "ethio_uni_hub_head_grade_notifications_v1";
      const existing = safeParse(window.localStorage.getItem(headInboxKey), []);
      existing.unshift({ ...record, teacherCode, teacherName });
      window.localStorage.setItem(headInboxKey, JSON.stringify(existing));
    } catch (_) {}

    setStatusMsg(
      isAm
        ? `${componentName} ውጤት ለ ${st.name} (${st.id}) ተልኳል እና ለ Department Head ደርሷል።`
        : `${componentName} score notified for ${st.name} (${st.id}) and sent to Department Head.`
    );
  };

  const handleAddQuestion = () => {
    if (!qText.trim()) return;
    setQuestions((prev) => [
      ...prev,
      {
        id: Date.now() + "_" + prev.length,
        type: qType,
        question: qText.trim(),
        options: qType === "CHOICE" ? [optA, optB, optC, optD] : qType === "TF" ? ["True", "False"] : [],
        answer: qAnswer.trim()
      }
    ]);
    setQText("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
  };

  const handleImportBulk = () => {
    const lines = String(bulkText || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const parsed = lines.map((line, idx) => {
      const parts = line.split("|").map((p) => p.trim());
      return {
        id: Date.now() + "_bulk_" + idx,
        type: (parts[0] || "CHOICE").toUpperCase(),
        question: parts[1] || line,
        options: [parts[2], parts[3], parts[4], parts[5]].filter(Boolean),
        answer: parts[6] || ""
      };
    });
    if (parsed.length) {
      setQuestions((prev) => [...prev, ...parsed]);
      setStatusMsg(isAm ? `${parsed.length} ጥያቄዎች ገብተዋል።` : `Imported ${parsed.length} questions.`);
    }
  };

  const handleSaveTargetedExam = (e) => {
    e.preventDefault();
    const targetBatchLabel = examBatch === "ALL" ? (selectedBatch === "ALL" ? "All Assigned Batches" : selectedBatch) : examBatch;
    const targetedStudents =
      targetBatchLabel === "All Assigned Batches"
        ? assigned.students
        : assigned.students.filter((s) => s.batch === targetBatchLabel);

    const newExam = {
      id: "EXAM_" + Date.now(),
      title: examTitle.trim() || "Exam",
      course: examCourse.trim() || filteredCourses[0]?.title || "Assigned Course",
      targetBatch: targetBatchLabel,
      targetStudentIds: targetedStudents.map((s) => s.id),
      targetStudentCount: targetedStudents.length,
      courseCode: examCode.trim(),
      verificationNo: verificationNo.trim() || "INU-EXAM-2026",
      scheduledAt: examDateTime,
      durationMinutes: Number(examDuration) || 45,
      questions,
      teacherCode,
      teacherName,
      createdAt: new Date().toLocaleString()
    };

    setSavedExams((prev) => [newExam, ...prev]);
    try {
      const batchExamKey = "ethio_uni_hub_targeted_exams_v1";
      const list = safeParse(window.localStorage.getItem(batchExamKey), []);
      list.unshift(newExam);
      window.localStorage.setItem(batchExamKey, JSON.stringify(list));
    } catch (_) {}

    setExamTitle("");
    setQText("");
    setQuestions([]);
    setStatusMsg(
      isAm
        ? `ፈተና/ጥያቄዎች ለ "${targetBatchLabel}" (${targetedStudents.length} ተማሪዎች) ብቻ ተዘጋጅተዋል።`
        : `Exam/questions saved strictly for batch "${targetBatchLabel}" (${targetedStudents.length} students).`
    );
  };

  const handleUploadMaterial = (e) => {
    e.preventDefault();
    const targetB = matBatch === "ALL" ? selectedBatch : matBatch;
    const item = {
      id: "MAT_" + Date.now(),
      title: matTitle.trim() || "Course Material",
      type: matType,
      course: matCourse.trim() || filteredCourses[0]?.title || "Assigned Course",
      batch: targetB,
      uploadedAt: new Date().toLocaleString()
    };
    setMaterials((prev) => [item, ...prev]);
    setMatTitle("");
    setStatusMsg(isAm ? "ፋይል/ማቴሪያል ተጭኗል።" : "Course material uploaded.");
  };

  return (
    <div style={{ maxWidth: 1120, margin: "16px auto", padding: "0 12px 32px", color: "#e2e8f0", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 16, marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.6, color: "#38bdf8", marginBottom: 4 }}>
          ROLE: TEACHER
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <div>
            <h2 style={{ margin: "0 0 4px", fontSize: "clamp(1.1rem, 2.5vw, 1.45rem)", color: "#f8fafc" }}>
              {isAm ? "የመምህር ዳሽቦርድ (Teacher Dashboard)" : "Teacher Dashboard"}
            </h2>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>
              {teacherName} ({teacherCode}) • {isAm ? "የተላኩ ኮርሶች" : "Assigned Courses"}: {assigned.courses.length} •{" "}
              {isAm ? "የተላኩ ተማሪዎች (ስም & ID)" : "Assigned Students (Name & ID)"}: {assigned.students.length}
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <label style={{ fontSize: 12, color: "#cbd5e1" }}>
              {isAm ? "ክፍል ምረጥ:" : "Section:"}
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                style={{ marginLeft: 6, padding: "7px 10px", borderRadius: 8, background: "#1e293b", color: "#f8fafc", border: "1px solid #334155" }}
              >
                <option value="overview">
                  {isAm ? "1. ከ Department Head የተላኩ ኮርሶች እና ተማሪዎች" : "1. Courses & Students Sent by Head"}
                </option>
                <option value="grades">
                  {isAm ? "2. Mid፣ Assignment እና Final ውጤት • አሳውቅ & ላክ" : "2. Mid, Assignment & Final • Notify & Send"}
                </option>
                <option value="materials">
                  {isAm ? "3. PPT፣ PDF እና Assignment ጫን" : "3. Upload PPT, PDF & Assignment"}
                </option>
                <option value="exam">
                  {isAm ? "4. ፈተና/ጥያቄ ለተመረጠ ባች ብቻ ማዘጋጀት" : "4. Create Exam/Questions for Selected Batch"}
                </option>
              </select>
            </label>

            <label style={{ fontSize: 12, color: "#cbd5e1" }}>
              {isAm ? "ባች:" : "Batch:"}
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                style={{ marginLeft: 6, padding: "7px 10px", borderRadius: 8, background: "#1e293b", color: "#f8fafc", border: "1px solid #334155" }}
              >
                <option value="ALL">{isAm ? "ሁሉም የተላኩ Batch" : "All Assigned Batches"}</option>
                {assigned.batches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={refreshAssigned}
              style={{ padding: "7px 12px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 600, cursor: "pointer" }}
            >
              {isAm ? "አድስ" : "Refresh"}
            </button>
          </div>
        </div>

        <p style={{ margin: "10px 0 0", fontSize: 12, color: "#94a3b8" }}>
          {isAm
            ? "የተላከላቸውን ተማሪ (በሙሉ ስም እና ID) እና ኮርስ ብቻ ያያሉ/ያስተምራሉ። ፈተና የፈተና ሰዓት ሲደርስ እና ለተመረጠው ባች ብቻ ይታያል።"
            : "You only view and teach students (by Full Name & ID) and courses sent to you. Exams appear once scheduled time arrives."}
        </p>

        {statusMsg && (
          <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 8, background: "#172554", border: "1px solid #1d4ed8", color: "#dbeafe", fontSize: 13 }}>
            {statusMsg}
          </div>
        )}
      </div>

      {(selectedSection === "overview" || selectedSection === "grades") && (
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 16, marginBottom: 14 }}>
          <h3 style={{ margin: "0 0 10px", fontSize: 16, color: "#f8fafc" }}>
            {isAm ? "ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር (ሙሉ ስም እና Student ID)" : "Courses & Students Sent by Department Head (Full Name & Student ID)"}
          </h3>

          <div style={{ marginBottom: 10, fontSize: 13, color: "#cbd5e1" }}>
            <strong>{isAm ? "ኮርሶች:" : "Courses:"}</strong>{" "}
            {filteredCourses.length
              ? filteredCourses.map((c) => `${c.title} (${c.batch})`).join(" • ")
              : isAm
              ? "እስካሁን የተላከ ኮርስ የለም።"
              : "No assigned courses sent yet."}
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#1e293b", color: "#f8fafc", textAlign: "left" }}>
                  <th style={{ padding: "8px 10px", borderBottom: "1px solid #334155" }}>#</th>
                  <th style={{ padding: "8px 10px", borderBottom: "1px solid #334155" }}>{isAm ? "ሙሉ ስም (Full Name)" : "Full Name"}</th>
                  <th style={{ padding: "8px 10px", borderBottom: "1px solid #334155" }}>{isAm ? "ተማሪ ID (Student ID)" : "Student ID"}</th>
                  <th style={{ padding: "8px 10px", borderBottom: "1px solid #334155" }}>Batch</th>
                  <th style={{ padding: "8px 10px", borderBottom: "1px solid #334155" }}>Course</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: 12, color: "#94a3b8" }}>
                      {isAm
                        ? "እስካሁን ሙሉ ስም እና ID ያላቸው የተላኩ ተማሪዎች አልደረሱም። Department Head ተማሪዎችን ሲልክ ስም እና ID ተያይዘው መላካቸውን አረጋግጠው 'አድስ' ይጫኑ።"
                        : "No assigned students with Full Name and Student ID have arrived yet. Ensure Head sends students with Full Name and ID, then click Refresh."}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st, idx) => (
                    <tr key={`${st.id}-${st.batch}-${idx}`} style={{ borderBottom: "1px solid #1e293b" }}>
                      <td style={{ padding: "8px 10px" }}>{idx + 1}</td>
                      <td style={{ padding: "8px 10px", fontWeight: 600, color: "#f8fafc" }}>{st.name}</td>
                      <td style={{ padding: "8px 10px", color: "#38bdf8" }}>{st.id}</td>
                      <td style={{ padding: "8px 10px" }}>{st.batch}</td>
                      <td style={{ padding: "8px 10px" }}>{st.course}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedSection === "grades" && (
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 16, marginBottom: 14 }}>
          <h3 style={{ margin: "0 0 10px", fontSize: 16, color: "#f8fafc" }}>
            {isAm ? "Mid፣ Assignment እና Final ውጤት • በየራሱ አሳውቅ & ለ Head ላክ" : "Notify Mid, Assignment & Final Separately & Send to Head"}
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginBottom: 12 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>{isAm ? "ተማሪ ምረጥ (ሙሉ ስም & ID)" : "Student (Full Name & ID)"}</label>
              <select
                value={gradeStudentKey}
                onChange={(e) => setGradeStudentKey(e.target.value)}
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
              >
                <option value="">{isAm ? "-- ተማሪ ምረጥ --" : "-- Select Student --"}</option>
                {filteredStudents.map((s) => (
                  <option key={`${s.id}-${s.batch}`} value={`${s.id}__${s.batch}`}>
                    {s.name} ({s.id}) - {s.batch}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>{isAm ? "ኮርስ ምረጥ" : "Course"}</label>
              <select
                value={gradeCourseKey}
                onChange={(e) => setGradeCourseKey(e.target.value)}
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
              >
                <option value="">{isAm ? "-- ኮርስ ምረጥ --" : "-- Select Course --"}</option>
                {filteredCourses.map((c) => (
                  <option key={`${c.title}-${c.batch}`} value={`${c.title}__${c.batch}`}>
                    {c.title} ({c.batch})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>Mid</label>
              <input
                type="number"
                value={midScore}
                onChange={(e) => setMidScore(e.target.value)}
                placeholder="0 - 30"
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>Assignment</label>
              <input
                type="number"
                value={assignmentScore}
                onChange={(e) => setAssignmentScore(e.target.value)}
                placeholder="0 - 20"
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>Final</label>
              <input
                type="number"
                value={finalScore}
                onChange={(e) => setFinalScore(e.target.value)}
                placeholder="0 - 50"
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155", boxSizing: "border-box" }}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
            <button
              type="button"
              onClick={() => notifyComponent("Mid")}
              style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#0284c7", color: "#fff", fontWeight: 600, cursor: "pointer" }}
            >
              {isAm ? "Mid አሳውቅ & ለ Head ላክ" : "Notify & Send Mid"}
            </button>
            <button
              type="button"
              onClick={() => notifyComponent("Assignment")}
              style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#0d9488", color: "#fff", fontWeight: 600, cursor: "pointer" }}
            >
              {isAm ? "Assignment አሳውቅ & ለ Head ላክ" : "Notify & Send Assignment"}
            </button>
            <button
              type="button"
              onClick={() => notifyComponent("Final")}
              style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#4f46e5", color: "#fff", fontWeight: 600, cursor: "pointer" }}
            >
              {isAm ? "Final አሳውቅ & ለ Head ላክ" : "Notify & Send Final"}
            </button>
            <button
              type="button"
              onClick={() => notifyComponent("All (Mid + Asg + Final)")}
              style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#16a34a", color: "#fff", fontWeight: 600, cursor: "pointer" }}
            >
              {isAm ? "የሁሉንም ውጤት አሳውቅ & ለ Head ላክ" : "Notify & Send All"}
            </button>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#1e293b", color: "#f8fafc", textAlign: "left" }}>
                  <th style={{ padding: "8px 10px" }}>{isAm ? "ተማሪ (ሙሉ ስም & ID)" : "Student"}</th>
                  <th style={{ padding: "8px 10px" }}>Batch</th>
                  <th style={{ padding: "8px 10px" }}>{isAm ? "የተላከ ክፍል" : "Component"}</th>
                  <th style={{ padding: "8px 10px" }}>Mid / Asg / Final</th>
                  <th style={{ padding: "8px 10px" }}>Total & Grade</th>
                </tr>
              </thead>
              <tbody>
                {gradeRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: 10, color: "#94a3b8" }}>
                      {isAm ? "እስካሁን የተላከ ውጤት የለም።" : "No grade notifications sent yet."}
                    </td>
                  </tr>
                ) : (
                  gradeRecords.map((r) => (
                    <tr key={r.id} style={{ borderBottom: "1px solid #1e293b" }}>
                      <td style={{ padding: "8px 10px" }}>{r.studentName} ({r.studentId})</td>
                      <td style={{ padding: "8px 10px" }}>{r.batch}</td>
                      <td style={{ padding: "8px 10px", color: "#38bdf8" }}>{r.component}</td>
                      <td style={{ padding: "8px 10px" }}>{r.mid ?? "-"} / {r.assignment ?? "-"} / {r.final ?? "-"}</td>
                      <td style={{ padding: "8px 10px" }}>{r.total} ({r.grade})</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedSection === "materials" && (
        <form onSubmit={handleUploadMaterial} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 16, marginBottom: 14 }}>
          <h3 style={{ margin: "0 0 10px", fontSize: 16, color: "#f8fafc" }}>
            {isAm ? "PPT፣ PDF እና Assignment ጫን" : "Upload PPT, PDF & Assignment"}
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginBottom: 10 }}>
            <input
              type="text"
              value={matTitle}
              onChange={(e) => setMatTitle(e.target.value)}
              placeholder={isAm ? "ርዕስ (ለምሳሌ Ch. 2 Slides)" : "Title (e.g. Ch. 2 Slides)"}
              style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            />
            <select
              value={matType}
              onChange={(e) => setMatType(e.target.value)}
              style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            >
              <option value="PPT">PPT</option>
              <option value="PDF">PDF</option>
              <option value="Assignment">Assignment</option>
            </select>
            <select
              value={matBatch}
              onChange={(e) => setMatBatch(e.target.value)}
              style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            >
              <option value="ALL">{isAm ? "የተመረጠ ባች (Current)" : "Selected Batch"}</option>
              {assigned.batches.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <input
              type="text"
              value={matCourse}
              onChange={(e) => setMatCourse(e.target.value)}
              placeholder={isAm ? "ኮርስ" : "Course"}
              style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            />
          </div>
          <button type="submit" style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
            {isAm ? "ፋይል ጫን" : "Upload Material"}
          </button>
          <div style={{ marginTop: 10, fontSize: 12, color: "#94a3b8" }}>
            {isAm ? "የተጫኑ ማቴሪያሎች:" : "Uploaded materials:"} {materials.length}
          </div>
        </form>
      )}

      {selectedSection === "exam" && (
        <form onSubmit={handleSaveTargetedExam} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: 16, marginBottom: 14 }}>
          <h3 style={{ margin: "0 0 10px", fontSize: 16, color: "#f8fafc" }}>
            {isAm ? "ፈተና / ጥያቄ ለተፈለገው ባች ተማሪ መርጦ ብቻ ማዘጋጀት" : "Create Exam / Questions Strictly for Selected Batch"}
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginBottom: 10 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>{isAm ? "የሚላክለት ባች (Target Batch)" : "Target Batch"}</label>
              <select
                value={examBatch}
                onChange={(e) => setExamBatch(e.target.value)}
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
              >
                <option value="ALL">{isAm ? "-- ባች ምረጥ --" : "-- Select Batch --"}</option>
                {assigned.batches.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>{isAm ? "የፈተና ርዕስ *" : "Exam Title *"}</label>
              <input
                type="text"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="e.g. Midterm Exam"
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>{isAm ? "ኮርስ" : "Course"}</label>
              <input
                type="text"
                value={examCourse}
                onChange={(e) => setExamCourse(e.target.value)}
                placeholder={filteredCourses[0]?.title || "Course"}
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>Course Code</label>
              <input
                type="text"
                value={examCode}
                onChange={(e) => setExamCode(e.target.value)}
                placeholder="e.g. IT-302"
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>Verification No.</label>
              <input
                type="text"
                value={verificationNo}
                onChange={(e) => setVerificationNo(e.target.value)}
                style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 12, marginBottom: 4 }}>{isAm ? "የፈተና ሰዓት & ደቂቃ" : "Exam Time & Min"}</label>
              <div style={{ display: "flex", gap: 6 }}>
                <input
                  type="datetime-local"
                  value={examDateTime}
                  onChange={(e) => setExamDateTime(e.target.value)}
                  style={{ flex: 1, padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
                />
                <input
                  type="number"
                  value={examDuration}
                  onChange={(e) => setExamDuration(e.target.value)}
                  style={{ width: 68, padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
                />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginBottom: 10 }}>
            <select
              value={qType}
              onChange={(e) => setQType(e.target.value)}
              style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            >
              <option value="CHOICE">Choice (Multiple Choice)</option>
              <option value="TF">True / False</option>
              <option value="BLANK">Blankspace</option>
            </select>

            <input
              type="text"
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder={isAm ? "ጥያቄ ያስገቡ..." : "Enter question..."}
              style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            />

            <input
              type="text"
              value={qAnswer}
              onChange={(e) => setQAnswer(e.target.value)}
              placeholder={isAm ? "መልስ (ለምሳሌ A ወይም B)" : "Answer (e.g. A or B)"}
              style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }}
            />
          </div>

          {qType === "CHOICE" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8, marginBottom: 10 }}>
              <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
              <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" style={{ padding: 8, borderRadius: 8, background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <button type="button" onClick={handleAddQuestion} style={{ padding: "7px 12px", borderRadius: 8, border: "none", background: "#0284c7", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
              + Add Question ({questions.length})
            </button>
            <button type="button" onClick={handleImportBulk} style={{ padding: "7px 12px", borderRadius: 8, border: "none", background: "#334155", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
              Import Bulk Questions
            </button>
          </div>

          <textarea
            rows={3}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            style={{ width: "100%", padding: 8, borderRadius: 8, background: "#1e293b", color: "#e2e8f0", border: "1px solid #334155", marginBottom: 12, boxSizing: "border-box" }}
          />

          <button type="submit" style={{ padding: "9px 16px", borderRadius: 8, border: "none", background: "#16a34a", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
            {isAm ? "ፈተና ለተመረጠ ባች አዘጋጅ (Save Exam)" : "Save Exam for Selected Batch"}
          </button>

          <div style={{ marginTop: 10, fontSize: 12, color: "#94a3b8" }}>
            {isAm ? "የተዘጋጁ ፈተናዎች:" : "Saved exams:"} {savedExams.length}
          </div>
        </form>
      )}
    </div>
  );
}
