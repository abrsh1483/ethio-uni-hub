import React, { useState, useEffect, useMemo } from "react";

const sanitizeNumeric = (val) => {
  const cleaned = String(val ?? "").replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  return parts.length > 2 ? parts[0] + "." + parts.slice(1).join("") : cleaned;
};

const sanitizeNameOnly = (val) => {
  return String(val ?? "").replace(/[^A-Za-zሀ-፿s'-]/g, "");
};

const safeParseJSON = (raw, fallback) => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
};

const readStorageList = (keys) => {
  for (const k of keys) {
    const parsed = safeParseJSON(localStorage.getItem(k), null);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.items)) return parsed.items;
    if (parsed && Array.isArray(parsed.data)) return parsed.data;
  }
  return [];
};

const writeStorageList = (keys, list) => {
  for (const k of keys) {
    try {
      localStorage.setItem(k, JSON.stringify(list));
    } catch (_) {}
  }
};

const normalizeTeacherCode = (t) => {
  if (!t) return "";
  if (typeof t === "string") return t.trim().toLowerCase();
  return String(
    t.teacherCode || t.code || t.teacherId || t.id || t.username || t.name || t.fullName || ""
  )
    .trim()
    .toLowerCase();
};

const isRealStudent = (s) => {
  if (!s) return false;
  const fullName = String(s.fullName || s.name || s.studentName || "").trim();
  if (!fullName || fullName.length <= 1) return false;
  if (/^[a-zA-Zሀ-፿]{1,2}$/.test(fullName)) return false;
  return true;
};

export default function TeacherDashboard({ user, currentUser, onLogout }) {
  const activeUser = user || currentUser || safeParseJSON(localStorage.getItem("currentUser"), {}) || {};

  const [profile, setProfile] = useState(() => {
    const savedMap = safeParseJSON(localStorage.getItem("teacher_profiles_map"), {});
    const key = normalizeTeacherCode(activeUser) || "t_agerie";
    const existing = savedMap[key] || {};
    return {
      fullName: existing.fullName || activeUser.fullName || activeUser.name || "Agerie B.",
      teacherId: existing.teacherId || activeUser.teacherId || activeUser.code || activeUser.id || "T_AGERIE",
      department: existing.department || activeUser.department || "Information Technology",
      phone: existing.phone || activeUser.phone || "",
      bio: existing.bio || activeUser.bio || "",
    };
  });

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState(profile);
  const [activeTab, setActiveTab] = useState("courses");
  const [statusMessage, setStatusMessage] = useState("");

  // Load raw assignments / batches / students from API or localStorage and filter strictly for this teacher
  const [rawAssignments, setRawAssignments] = useState(() =>
    readStorageList([
      "head_sent_courses",
      "department_head_courses",
      "teacher_assignments",
      "assignedCourses",
      "sentBatches",
      "teacher_batches",
    ])
  );

  const [rawStudents, setRawStudents] = useState(() =>
    readStorageList([
      "head_sent_students",
      "department_head_students",
      "teacher_students",
      "students",
      "batchStudents",
    ])
  );

  const notify = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? "" : prev));
    }, 4000);
  };

  const refreshAssignedData = async () => {
    const localCourses = readStorageList([
      "head_sent_courses",
      "department_head_courses",
      "teacher_assignments",
      "assignedCourses",
      "sentBatches",
      "teacher_batches",
    ]);
    const localStudents = readStorageList([
      "head_sent_students",
      "department_head_students",
      "teacher_students",
      "students",
      "batchStudents",
    ]);

    try {
      const teacherParam = encodeURIComponent(profile.teacherId || "");
      const res = await fetch(`/api/teacher/assigned?teacherId=${teacherParam}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.courses)) setRawAssignments(data.courses);
        else setRawAssignments(localCourses);

        if (Array.isArray(data?.students)) setRawStudents(data.students);
        else setRawStudents(localStudents);
        notify("የተላኩ ኮርሶች እና ተማሪዎች ታድሰዋል።");
        return;
      }
    } catch (_) {}

    setRawAssignments(localCourses);
    setRawStudents(localStudents);
    notify("የተላኩ ኮርሶች እና ተማሪዎች ታድሰዋል።");
  };

  useEffect(() => {
    refreshAssignedData();
  }, []);

  const myIdentityKeys = useMemo(() => {
    const keys = new Set();
    [
      activeUser?.teacherId,
      activeUser?.code,
      activeUser?.id,
      activeUser?.username,
      activeUser?.name,
      activeUser?.fullName,
      profile.teacherId,
      profile.fullName,
    ].forEach((val) => {
      const n = normalizeTeacherCode(val);
      if (n) keys.add(n);
    });
    return keys;
  }, [activeUser, profile.teacherId, profile.fullName]);

  const belongsToMe = (item) => {
    if (!item || typeof item !== "object") return false;
    const candidates = [
      item.teacherId,
      item.teacherCode,
      item.assignedTeacherId,
      item.assignedTeacherCode,
      item.teacher,
      item.assignedTo,
      item.instructor,
      item.instructorId,
    ]
      .map(normalizeTeacherCode)
      .filter(Boolean);

    if (candidates.length === 0) return false;
    return candidates.some((c) => myIdentityKeys.has(c));
  };

  // Only courses & batches explicitly sent to THIS teacher
  const myCourses = useMemo(() => {
    const list = [];
    (rawAssignments || []).forEach((item) => {
      if (!belongsToMe(item)) return;
      if (Array.isArray(item.courses)) {
        item.courses.forEach((c) => {
          list.push({
            id: c.id || c.courseCode || Math.random().toString(36).slice(2),
            courseCode: c.courseCode || c.code || item.courseCode || item.code || "COURSE",
            courseTitle: c.courseTitle || c.title || c.name || item.courseTitle || item.title || "",
            batch: c.batch || c.batchName || item.batch || item.batchName || "",
          });
        });
      } else {
        list.push({
          id: item.id || item.courseCode || Math.random().toString(36).slice(2),
          courseCode: item.courseCode || item.code || "COURSE",
          courseTitle: item.courseTitle || item.title || item.name || "",
          batch: item.batch || item.batchName || "",
        });
      }
    });

    (rawStudents || []).forEach((s) => {
      if (!belongsToMe(s)) return;
      const code = s.courseCode || s.course;
      const batch = s.batch || s.batchName || "";
      if (code && !list.some((x) => x.courseCode === code && x.batch === batch)) {
        list.push({
          id: `${code}-${batch}`,
          courseCode: code,
          courseTitle: s.courseTitle || "",
          batch,
        });
      }
    });

    return list;
  }, [rawAssignments, rawStudents, myIdentityKeys]);

  // Only students explicitly sent to THIS teacher
  const myStudents = useMemo(() => {
    const collected = [];

    (rawAssignments || []).forEach((item) => {
      if (!belongsToMe(item)) return;
      const batch = item.batch || item.batchName || "";
      const course = item.courseCode || item.code || item.course || "";
      if (Array.isArray(item.students)) {
        item.students.forEach((st) => {
          collected.push({
            ...st,
            batch: st.batch || st.batchName || batch,
            course: st.course || st.courseCode || course,
          });
        });
      }
    });

    (rawStudents || []).forEach((st) => {
      if (!belongsToMe(st)) return;
      collected.push({
        ...st,
        batch: st.batch || st.batchName || "",
        course: st.course || st.courseCode || "",
      });
    });

    const seen = new Set();
    return collected.filter((st) => {
      if (!isRealStudent(st)) return false;
      const sid = String(st.studentId || st.id || st.code || "").trim();
      const sname = String(st.fullName || st.name || "").trim();
      const sbatch = String(st.batch || "").trim();
      const key = `${sid}|${sname}|${sbatch}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [rawAssignments, rawStudents, myIdentityKeys]);

  const myBatches = useMemo(() => {
    const set = new Set();
    myCourses.forEach((c) => {
      if (c.batch) set.add(String(c.batch).trim());
    });
    myStudents.forEach((s) => {
      if (s.batch) set.add(String(s.batch).trim());
    });
    return Array.from(set);
  }, [myCourses, myStudents]);

  const [selectedBatchFilter, setSelectedBatchFilter] = useState("");
  useEffect(() => {
    if (selectedBatchFilter && !myBatches.includes(selectedBatchFilter)) {
      setSelectedBatchFilter("");
    }
  }, [myBatches, selectedBatchFilter]);

  const filteredCourses = useMemo(() => {
    if (!selectedBatchFilter) return myCourses;
    return myCourses.filter((c) => String(c.batch || "") === selectedBatchFilter);
  }, [myCourses, selectedBatchFilter]);

  const filteredStudents = useMemo(() => {
    if (!selectedBatchFilter) return myStudents;
    return myStudents.filter((s) => String(s.batch || "") === selectedBatchFilter);
  }, [myStudents, selectedBatchFilter]);

  // --- TAB 2: Individual Student Mid, Assignment, Final Grades ---
  const [gradeBatch, setGradeBatch] = useState("");
  const [gradeStudentId, setGradeStudentId] = useState("");
  const [midScore, setMidScore] = useState("");
  const [assignmentScore, setAssignmentScore] = useState("");
  const [finalScore, setFinalScore] = useState("");

  const [savedGrades, setSavedGrades] = useState(() =>
    readStorageList(["teacher_individual_grades", "student_grades", "grades"])
  );

  const studentsForGradeBatch = useMemo(() => {
    if (!gradeBatch) return [];
    return myStudents.filter((s) => String(s.batch || "") === gradeBatch);
  }, [myStudents, gradeBatch]);

  useEffect(() => {
    setGradeStudentId("");
    setMidScore("");
    setAssignmentScore("");
    setFinalScore("");
  }, [gradeBatch]);

  const gradeTotal = useMemo(() => {
    const m = parseFloat(midScore) || 0;
    const a = parseFloat(assignmentScore) || 0;
    const f = parseFloat(finalScore) || 0;
    return Number((m + a + f).toFixed(2));
  }, [midScore, assignmentScore, finalScore]);

  const handleSaveIndividualGrade = async (e) => {
    e.preventDefault();
    if (!gradeBatch) {
      notify("እባክዎ መጀመሪያ Batch ይምረጡ።");
      return;
    }
    if (!gradeStudentId) {
      notify("እባክዎ ተማሪ ይምረጡ።");
      return;
    }

    const chosenStudent = studentsForGradeBatch.find(
      (s) => String(s.studentId || s.id || s.code || "") === gradeStudentId
    );
    if (!chosenStudent) {
      notify("የተመረጠው ተማሪ በዚህ Batch ውስጥ አልተገኘም።");
      return;
    }

    const entry = {
      id: `GRD-${Date.now()}`,
      teacherId: profile.teacherId,
      teacherName: profile.fullName,
      batch: gradeBatch,
      studentId: gradeStudentId,
      fullName: chosenStudent.fullName || chosenStudent.name || "",
      course: chosenStudent.course || chosenStudent.courseCode || "",
      mid: midScore === "" ? 0 : parseFloat(midScore),
      assignment: assignmentScore === "" ? 0 : parseFloat(assignmentScore),
      final: finalScore === "" ? 0 : parseFloat(finalScore),
      total: gradeTotal,
      updatedAt: new Date().toISOString(),
    };

    const others = savedGrades.filter(
      (g) =>
        !(
          String(g.teacherId || "").toLowerCase() === normalizeTeacherCode(profile.teacherId) &&
          String(g.batch || "") === gradeBatch &&
          String(g.studentId || "") === gradeStudentId
        )
    );
    const updated = [entry, ...others];
    setSavedGrades(updated);
    writeStorageList(["teacher_individual_grades", "student_grades", "grades"], updated);

    try {
      await fetch("/api/grades/individual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
    } catch (_) {}

    setMidScore("");
    setAssignmentScore("");
    setFinalScore("");
    notify(`የ ${entry.fullName} (${entry.studentId}) Mid, Assignment እና Final ውጤት ተልኳል።`);
  };

  // --- TAB 3: PPT, PDF and Assignment Upload ---
  const [uploadType, setUploadType] = useState("PPT");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadBatch, setUploadBatch] = useState("");
  const [uploadFileName, setUploadFileName] = useState("");
  const [uploads, setUploads] = useState(() =>
    readStorageList(["teacher_uploads_materials", "course_materials"])
  );

  const handleUploadMaterial = (e) => {
    e.preventDefault();
    if (!uploadTitle.trim()) {
      notify("እባክዎ የፋይሉን ርዕስ (Title) ያስገቡ።");
      return;
    }
    const item = {
      id: `MAT-${Date.now()}`,
      teacherId: profile.teacherId,
      teacherName: profile.fullName,
      type: uploadType,
      title: uploadTitle.trim(),
      batch: uploadBatch || "All Assigned Batches",
      fileName: uploadFileName || `${uploadTitle.trim()}.${uploadType.toLowerCase()}`,
      uploadedAt: new Date().toLocaleString(),
    };
    const next = [item, ...uploads];
    setUploads(next);
    writeStorageList(["teacher_uploads_materials", "course_materials"], next);
    setUploadTitle("");
    setUploadFileName("");
    notify(`${uploadType} ("${item.title}") ተጭኗል።`);
  };

  // --- TAB 4: Exam Preparation (Batch-only send) & Student Answers ---
  const [examBatch, setExamBatch] = useState("");
  const [qFormat, setQFormat] = useState("T/F");
  const [qPrompt, setQPrompt] = useState("");
  const [qChoices, setQChoices] = useState(["", "", "", ""]);
  const [qKey, setQKey] = useState("");
  const [preparedQuestions, setPreparedQuestions] = useState([]);

  const [dispatchedExams, setDispatchedExams] = useState(() =>
    readStorageList(["teacher_dispatched_exams", "sent_batch_exams", "batch_exams"])
  );

  const [studentAnswers, setStudentAnswers] = useState(() =>
    readStorageList(["student_exam_submissions", "examSubmissions", "exam_answers"])
  );

  const handleAddExamQuestion = (e) => {
    e.preventDefault();
    if (!examBatch) {
      notify("ጥያቄ ለማዘጋጀት መጀመሪያ Batch ይምረጡ።");
      return;
    }
    if (!qPrompt.trim()) {
      notify("እባክዎ ጥያቄውን ያስገቡ።");
      return;
    }
    const newQuestion = {
      id: `Q-${Date.now()}`,
      batch: examBatch,
      format: qFormat,
      question: qPrompt.trim(),
      choices: qFormat === "Choice" ? qChoices.map((c) => c.trim()).filter(Boolean) : qFormat === "T/F" ? ["True", "False"] : [],
      answer: qKey.trim(),
    };
    setPreparedQuestions((prev) => [...prev, newQuestion]);
    setQPrompt("");
    setQChoices(["", "", "", ""]);
    setQKey("");
    notify(`ጥያቄ ለ ${examBatch} ተዘጋጅቷል።`);
  };

  // Send once per batch selection (replaces previous draft send for that specific batch)
  const handleSendExamOnceToBatch = () => {
    if (!examBatch) {
      notify("ፈተና ለመላክ Batch መምረጥ ግድ ነው።");
      return;
    }
    const batchQuestions = preparedQuestions.filter((q) => q.batch === examBatch);
    if (batchQuestions.length === 0) {
      notify(`ለ ${examBatch} የተዘጋጀ ጥያቄ የለም።`);
      return;
    }

    const alreadySent = dispatchedExams.some(
      (ex) =>
        String(ex.batch || "") === examBatch &&
        normalizeTeacherCode(ex.teacherId) === normalizeTeacherCode(profile.teacherId)
    );
    if (alreadySent) {
      notify(`ለ ${examBatch} ፈተና አስቀድሞ አንድ ጊዜ ተልኳል።`);
      return;
    }

    const examPackage = {
      id: `EXAM-${examBatch}-${Date.now()}`,
      teacherId: profile.teacherId,
      teacherName: profile.fullName,
      batch: examBatch,
      questions: batchQuestions,
      sentOnce: true,
      sentAt: new Date().toLocaleString(),
    };

    const updated = [examPackage, ...dispatchedExams];
    setDispatchedExams(updated);
    writeStorageList(["teacher_dispatched_exams", "sent_batch_exams", "batch_exams"], updated);
    setPreparedQuestions((prev) => prev.filter((q) => q.batch !== examBatch));
    notify(`ፈተና ወደ ${examBatch} አንድ ጊዜ ተልኳል።`);
  };

  const myBatchStudentAnswers = useMemo(() => {
    const myBatchSet = new Set(myBatches);
    return (studentAnswers || []).filter((ans) => {
      const b = String(ans.batch || ans.batchName || "");
      return b && myBatchSet.has(b) && (!examBatch || b === examBatch);
    });
  }, [studentAnswers, myBatches, examBatch]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const cleaned = {
      ...profileForm,
      fullName: sanitizeNameOnly(profileForm.fullName).trim() || profile.fullName,
      teacherId: profile.teacherId,
    };
    setProfile(cleaned);
    setEditingProfile(false);

    const savedMap = safeParseJSON(localStorage.getItem("teacher_profiles_map"), {});
    const key = normalizeTeacherCode(activeUser) || normalizeTeacherCode(cleaned.teacherId) || "t_agerie";
    savedMap[key] = cleaned;
    localStorage.setItem("teacher_profiles_map", JSON.stringify(savedMap));

    const current = safeParseJSON(localStorage.getItem("currentUser"), {});
    if (current && typeof current === "object") {
      localStorage.setItem("currentUser", JSON.stringify({ ...current, ...cleaned, name: cleaned.fullName }));
    }
    notify("የመምህር Profile በትክክል ተቀይሯል።");
  };

  const mySentGrades = useMemo(() => {
    return (savedGrades || []).filter(
      (g) => normalizeTeacherCode(g.teacherId) === normalizeTeacherCode(profile.teacherId)
    );
  }, [savedGrades, profile.teacherId]);

  const myUploads = useMemo(() => {
    return (uploads || []).filter(
      (u) => normalizeTeacherCode(u.teacherId) === normalizeTeacherCode(profile.teacherId)
    );
  }, [uploads, profile.teacherId]);

  const myDispatchedExams = useMemo(() => {
    return (dispatchedExams || []).filter(
      (ex) => normalizeTeacherCode(ex.teacherId) === normalizeTeacherCode(profile.teacherId)
    );
  }, [dispatchedExams, profile.teacherId]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#041021",
        color: "#f1f5f9",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      {/* Top Navbar matching reference screenshot */}
      <header
        style={{
          background: "#07172e",
          borderBottom: "1px solid #152c4e",
          padding: "12px 24px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              background: "#f59e0b",
              color: "#041021",
              fontWeight: 800,
              padding: "6px 10px",
              borderRadius: 6,
              fontSize: 13,
            }}
          >
            INU
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>እንጅባራ ዩኒቨርሲቲ</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>ያለህን እምቅ አቅም ለይተህ ተጠቀም!</div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            onClick={() => setEditingProfile((prev) => !prev)}
            style={{
              background: editingProfile ? "#2563eb" : "#0f2442",
              color: "#f8fafc",
              border: "1px solid #294978",
              borderRadius: 6,
              padding: "7px 14px",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            Profile Edit
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("courses")}
            style={{
              background: "#0f2442",
              color: "#e2e8f0",
              border: "1px solid #294978",
              borderRadius: 6,
              padding: "7px 14px",
              cursor: "pointer",
              fontSize: 13,
            }}
          >
            ዳሽቦርድ
          </button>
          {typeof onLogout === "function" && (
            <button
              type="button"
              onClick={onLogout}
              style={{
                background: "#dc2626",
                color: "#ffffff",
                border: "none",
                borderRadius: 6,
                padding: "7px 14px",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              ውጣ
            </button>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: "0 auto", padding: "22px 18px 48px" }}>
        {/* Welcome Banner */}
        <div
          style={{
            background: "#071b36",
            border: "1px solid #16345e",
            borderRadius: 12,
            padding: "18px 22px",
            marginBottom: 18,
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
            እንኳን ወደ እንጅባራ ዩኒቨርሲቲ በደህና መጡ
          </div>
          <div style={{ fontSize: 13, color: "#93c5fd" }}>
            የመምህራን እና የኮርስ አስተዳደር ማዕከል • {profile.fullName} ({profile.teacherId})
          </div>
        </div>

        {/* Optional Profile Edit Drawer */}
        {editingProfile && (
          <form
            onSubmit={handleSaveProfile}
            style={{
              background: "#081e3c",
              border: "1px solid #2563eb",
              borderRadius: 12,
              padding: 18,
              marginBottom: 18,
              display: "grid",
              gap: 12,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 15 }}>የመምህር Profile ማስተካከያ</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>ሙሉ ስም</label>
                <input
                  type="text"
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: sanitizeNameOnly(e.target.value) })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #274978", background: "#051429", color: "#fff" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>Department</label>
                <input
                  type="text"
                  value={profileForm.department}
                  onChange={(e) => setProfileForm({ ...profileForm, department: sanitizeNameOnly(e.target.value) })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #274978", background: "#051429", color: "#fff" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>ስልክ</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value.replace(/[^0-9+ ]/g, "") })}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #274978", background: "#051429", color: "#fff" }}
                />
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>ማስታወሻ / Bio</label>
              <input
                type="text"
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                style={{ width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid #274978", background: "#051429", color: "#fff" }}
              />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="submit"
                style={{ background: "#2563eb", color: "#fff", border: "none", borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontWeight: 600 }}
              >
                Profile አስቀምጥ
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileForm(profile);
                  setEditingProfile(false);
                }}
                style={{ background: "#1e293b", color: "#e2e8f0", border: "1px solid #334155", borderRadius: 6, padding: "8px 14px", cursor: "pointer" }}
              >
                ሰርዝ
              </button>
            </div>
          </form>
        )}

        {statusMessage && (
          <div
            style={{
              background: "#0f2f5c",
              border: "1px solid #3b82f6",
              color: "#eff6ff",
              padding: "10px 14px",
              borderRadius: 8,
              marginBottom: 16,
              fontSize: 13,
            }}
          >
            {statusMessage}
          </div>
        )}

        {/* Main Dashboard Card Header */}
        <div
          style={{
            background: "#071b36",
            border: "1px solid #16345e",
            borderRadius: 12,
            padding: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 18,
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: 20 }}>የመምህር ዳሽቦርድ (Teacher Dashboard)</h2>
              <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>
                {profile.fullName} ({profile.teacherId}) • Batches: {myBatches.length} • Students: {myStudents.length}
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <select
                value={selectedBatchFilter}
                onChange={(e) => setSelectedBatchFilter(e.target.value)}
                style={{
                  background: "#051429",
                  color: "#f8fafc",
                  border: "1px solid #274978",
                  borderRadius: 6,
                  padding: "8px 12px",
                  fontSize: 13,
                }}
              >
                <option value="">ሁሉም የተላኩ Batch ({myBatches.length})</option>
                {myBatches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={refreshAssignedData}
                style={{
                  background: "#0f2442",
                  color: "#f8fafc",
                  border: "1px solid #294978",
                  borderRadius: 6,
                  padding: "8px 14px",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                አድስ
              </button>
            </div>
          </div>

          {/* 4 Tabs matching the reference screenshot */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab("courses")}
              style={{
                textAlign: "left",
                padding: "14px 16px",
                borderRadius: 10,
                cursor: "pointer",
                background: activeTab === "courses" ? "#2563eb" : "#092142",
                color: "#ffffff",
                border: activeTab === "courses" ? "1px solid #60a5fa" : "1px solid #1b3b69",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              ከ Department Head የተላኩ ኮርሶች እና የተማሪ ዝርዝር
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("grades")}
              style={{
                textAlign: "left",
                padding: "14px 16px",
                borderRadius: 10,
                cursor: "pointer",
                background: activeTab === "grades" ? "#2563eb" : "#092142",
                color: "#ffffff",
                border: activeTab === "grades" ? "1px solid #60a5fa" : "1px solid #1b3b69",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Mid፣ Assignment እና Final ውጤት • አሳውቅ ለተማሪ
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("uploads")}
              style={{
                textAlign: "left",
                padding: "14px 16px",
                borderRadius: 10,
                cursor: "pointer",
                background: activeTab === "uploads" ? "#2563eb" : "#092142",
                color: "#ffffff",
                border: activeTab === "uploads" ? "1px solid #60a5fa" : "1px solid #1b3b69",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              PPT፣ PDF እና Assignment ጫን
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("exams")}
              style={{
                textAlign: "left",
                padding: "14px 16px",
                borderRadius: 10,
                cursor: "pointer",
                background: activeTab === "exams" ? "#2563eb" : "#092142",
                color: "#ffffff",
                border: activeTab === "exams" ? "1px solid #60a5fa" : "1px solid #1b3b69",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              ፈተና ማዘጋጀት (T/F, Choice, Blankspace)
            </button>
          </div>

          {/* TAB 1: Assigned Courses & Students sent ONLY to this teacher */}
          {activeTab === "courses" && (
            <div style={{ display: "grid", gap: 18 }}>
              <div
                style={{
                  background: "#051429",
                  border: "1px solid #183661",
                  borderRadius: 10,
                  padding: 16,
                }}
              >
                <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>
                  ለ {profile.fullName} ({profile.teacherId}) የተላኩ ኮርሶች ({filteredCourses.length})
                </h3>
                {filteredCourses.length === 0 ? (
                  <p style={{ color: "#94a3b8", margin: 0 }}>ለእርስዎ የተላከ ኮርስ የለም።</p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid #1e3f6e", color: "#93c5fd" }}>
                          <th style={{ textAlign: "left", padding: 8 }}>#</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Batch</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Course Code</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Course Title</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCourses.map((c, idx) => (
                          <tr key={c.id || idx} style={{ borderBottom: "1px solid #102647" }}>
                            <td style={{ padding: 8 }}>{idx + 1}</td>
                            <td style={{ padding: 8 }}>{c.batch || "-"}</td>
                            <td style={{ padding: 8 }}>{c.courseCode}</td>
                            <td style={{ padding: 8 }}>{c.courseTitle || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div
                style={{
                  background: "#051429",
                  border: "1px solid #183661",
                  borderRadius: 10,
                  padding: 16,
                }}
              >
                <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>
                  ለእርስዎ የተላኩ ተማሪዎች ({filteredStudents.length})
                </h3>
                {filteredStudents.length === 0 ? (
                  <p style={{ color: "#94a3b8", margin: 0 }}>ለእርስዎ የተላከ ተማሪ የለም።</p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid #1e3f6e", color: "#93c5fd" }}>
                          <th style={{ textAlign: "left", padding: 8 }}>#</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Batch</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Course</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Student ID</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Full Name</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStudents.map((st, idx) => (
                          <tr key={idx} style={{ borderBottom: "1px solid #102647" }}>
                            <td style={{ padding: 8 }}>{idx + 1}</td>
                            <td style={{ padding: 8 }}>{st.batch || "-"}</td>
                            <td style={{ padding: 8 }}>{st.course || "-"}</td>
                            <td style={{ padding: 8 }}>{st.studentId || st.id || st.code || "-"}</td>
                            <td style={{ padding: 8 }}>{st.fullName || st.name}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Separate Mid, Assignment, Final by selecting Batch & Student individually */}
          {activeTab === "grades" && (
            <div style={{ display: "grid", gap: 18 }}>
              <form
                onSubmit={handleSaveIndividualGrade}
                style={{
                  background: "#051429",
                  border: "1px solid #183661",
                  borderRadius: 10,
                  padding: 16,
                  display: "grid",
                  gap: 14,
                }}
              >
                <h3 style={{ margin: 0, fontSize: 16 }}>
                  Mid፣ Assignment እና Final ለየራሱ (Batch እና ተማሪ መርጦ ብቻ)
                </h3>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "#93c5fd", marginBottom: 4 }}>
                      1. Batch ይምረጡ
                    </label>
                    <select
                      value={gradeBatch}
                      onChange={(e) => setGradeBatch(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "9px 10px",
                        borderRadius: 6,
                        background: "#081c38",
                        color: "#fff",
                        border: "1px solid #274978",
                      }}
                    >
                      <option value="">-- Batch ይምረጡ --</option>
                      {myBatches.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "#93c5fd", marginBottom: 4 }}>
                      2. ተማሪ ይምረጡ
                    </label>
                    <select
                      value={gradeStudentId}
                      disabled={!gradeBatch}
                      onChange={(e) => setGradeStudentId(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "9px 10px",
                        borderRadius: 6,
                        background: "#081c38",
                        color: "#fff",
                        border: "1px solid #274978",
                        opacity: !gradeBatch ? 0.6 : 1,
                      }}
                    >
                      <option value="">
                        {!gradeBatch ? "-- መጀመሪያ Batch ይምረጡ --" : "-- ተማሪ ይምረጡ --"}
                      </option>
                      {studentsForGradeBatch.map((s, idx) => {
                        const sid = String(s.studentId || s.id || s.code || idx);
                        return (
                          <option key={sid + "-" + idx} value={sid}>
                            {s.fullName || s.name} ({sid})
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {gradeBatch && gradeStudentId && (
                  <>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 12, color: "#93c5fd", marginBottom: 4 }}>
                          Mid (ቁጥር ብቻ)
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="Mid"
                          value={midScore}
                          onChange={(e) => setMidScore(sanitizeNumeric(e.target.value))}
                          style={{
                            width: "100%",
                            padding: "9px 10px",
                            borderRadius: 6,
                            background: "#081c38",
                            color: "#fff",
                            border: "1px solid #274978",
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: 12, color: "#93c5fd", marginBottom: 4 }}>
                          Assignment (ቁጥር ብቻ)
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="Assignment"
                          value={assignmentScore}
                          onChange={(e) => setAssignmentScore(sanitizeNumeric(e.target.value))}
                          style={{
                            width: "100%",
                            padding: "9px 10px",
                            borderRadius: 6,
                            background: "#081c38",
                            color: "#fff",
                            border: "1px solid #274978",
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: 12, color: "#93c5fd", marginBottom: 4 }}>
                          Final (ቁጥር ብቻ)
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="Final"
                          value={finalScore}
                          onChange={(e) => setFinalScore(sanitizeNumeric(e.target.value))}
                          style={{
                            width: "100%",
                            padding: "9px 10px",
                            borderRadius: 6,
                            background: "#081c38",
                            color: "#fff",
                            border: "1px solid #274978",
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ fontSize: 13, color: "#cbd5e1" }}>
                        ድምር (Mid + Assignment + Final): <strong>{gradeTotal}</strong>
                      </div>
                      <button
                        type="submit"
                        style={{
                          background: "#2563eb",
                          color: "#fff",
                          border: "none",
                          borderRadius: 6,
                          padding: "9px 18px",
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        ውጤት ላክ ለተማሪ
                      </button>
                    </div>
                  </>
                )}
              </form>

              {mySentGrades.length > 0 && (
                <div
                  style={{
                    background: "#051429",
                    border: "1px solid #183661",
                    borderRadius: 10,
                    padding: 16,
                    overflowX: "auto",
                  }}
                >
                  <h4 style={{ margin: "0 0 10px" }}>የተላኩ የግል ውጤቶች ({mySentGrades.length})</h4>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid #1e3f6e", color: "#93c5fd" }}>
                        <th style={{ textAlign: "left", padding: 8 }}>Batch</th>
                        <th style={{ textAlign: "left", padding: 8 }}>Student ID</th>
                        <th style={{ textAlign: "left", padding: 8 }}>Full Name</th>
                        <th style={{ textAlign: "left", padding: 8 }}>Mid</th>
                        <th style={{ textAlign: "left", padding: 8 }}>Assignment</th>
                        <th style={{ textAlign: "left", padding: 8 }}>Final</th>
                        <th style={{ textAlign: "left", padding: 8 }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mySentGrades.map((g) => (
                        <tr key={g.id} style={{ borderBottom: "1px solid #102647" }}>
                          <td style={{ padding: 8 }}>{g.batch}</td>
                          <td style={{ padding: 8 }}>{g.studentId}</td>
                          <td style={{ padding: 8 }}>{g.fullName}</td>
                          <td style={{ padding: 8 }}>{g.mid}</td>
                          <td style={{ padding: 8 }}>{g.assignment}</td>
                          <td style={{ padding: 8 }}>{g.final}</td>
                          <td style={{ padding: 8 }}>{g.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PPT, PDF and Assignment Upload */}
          {activeTab === "uploads" && (
            <div style={{ display: "grid", gap: 16 }}>
              <form
                onSubmit={handleUploadMaterial}
                style={{
                  background: "#051429",
                  border: "1px solid #183661",
                  borderRadius: 10,
                  padding: 16,
                  display: "grid",
                  gap: 12,
                }}
              >
                <h3 style={{ margin: 0, fontSize: 16 }}>PPT፣ PDF እና Assignment ጫን (Uploads)</h3>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                  <select
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: 6, background: "#081c38", color: "#fff", border: "1px solid #274978" }}
                  >
                    <option value="PPT">PPT</option>
                    <option value="PDF">PDF</option>
                    <option value="Assignment">Assignment</option>
                  </select>

                  <select
                    value={uploadBatch}
                    onChange={(e) => setUploadBatch(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: 6, background: "#081c38", color: "#fff", border: "1px solid #274978" }}
                  >
                    <option value="">ሁሉም የእኔ Batch</option>
                    {myBatches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    placeholder="ርዕስ / Title"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    style={{ flex: 1, minWidth: 180, padding: "9px 12px", borderRadius: 6, background: "#081c38", color: "#fff", border: "1px solid #274978" }}
                  />

                  <input
                    type="file"
                    onChange={(e) => setUploadFileName(e.target.files?.[0]?.name || "")}
                    style={{ color: "#cbd5e1", fontSize: 12 }}
                  />

                  <button
                    type="submit"
                    style={{ background: "#2563eb", color: "#fff", border: "none", borderRadius: 6, padding: "9px 16px", cursor: "pointer", fontWeight: 600 }}
                  >
                    ጫን
                  </button>
                </div>
              </form>

              {myUploads.length > 0 && (
                <div style={{ background: "#051429", border: "1px solid #183661", borderRadius: 10, padding: 16 }}>
                  <h4 style={{ margin: "0 0 10px" }}>የተጫኑ ፋይሎች ({myUploads.length})</h4>
                  {myUploads.map((u) => (
                    <div key={u.id} style={{ padding: "8px 0", borderBottom: "1px solid #102647", fontSize: 13 }}>
                      <strong>[{u.type}]</strong> {u.title} — <span>{u.batch}</span> ({u.fileName})
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Exam Preparation (Batch selected + sent once per batch) & Student Answers */}
          {activeTab === "exams" && (
            <div style={{ display: "grid", gap: 18 }}>
              <div
                style={{
                  background: "#051429",
                  border: "1px solid #183661",
                  borderRadius: 10,
                  padding: 16,
                  display: "grid",
                  gap: 12,
                }}
              >
                <h3 style={{ margin: 0, fontSize: 16 }}>
                  ፈተና ማዘጋጀት (T/F, Choice, Blankspace) — Batch መርጦ አንድ ጊዜ መላክ
                </h3>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                  <select
                    value={examBatch}
                    onChange={(e) => setExamBatch(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: 6, background: "#081c38", color: "#fff", border: "1px solid #274978", minWidth: 190 }}
                  >
                    <option value="">-- Batch ይምረጡ --</option>
                    {myBatches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>

                  <select
                    value={qFormat}
                    disabled={!examBatch}
                    onChange={(e) => setQFormat(e.target.value)}
                    style={{ padding: "9px 12px", borderRadius: 6, background: "#081c38", color: "#fff", border: "1px solid #274978", opacity: !examBatch ? 0.6 : 1 }}
                  >
                    <option value="T/F">T/F (True / False)</option>
                    <option value="Choice">Choice</option>
                    <option value="Blankspace">Blankspace</option>
                  </select>
                </div>

                {examBatch ? (
                  <form onSubmit={handleAddExamQuestion} style={{ display: "grid", gap: 10 }}>
                    <input
                      type="text"
                      placeholder="ጥያቄውን እዚህ ይጻፉ..."
                      value={qPrompt}
                      onChange={(e) => setQPrompt(e.target.value)}
                      style={{ padding: "9px 12px", borderRadius: 6, background: "#081c38", color: "#fff", border: "1px solid #274978" }}
                    />

                    {qFormat === "Choice" && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
                        {qChoices.map((ch, idx) => (
                          <input
                            key={idx}
                            type="text"
                            placeholder={`አማራጭ ${idx + 1}`}
                            value={ch}
                            onChange={(e) => {
                              const nextCh = [...qChoices];
                              nextCh[idx] = e.target.value;
                              setQChoices(nextCh);
                            }}
                            style={{ padding: "8px 10px", borderRadius: 6, background: "#081c38", color: "#fff", border: "1px solid #274978" }}
                          />
                        ))}
                      </div>
                    )}

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between", alignItems: "center" }}>
                      <input
                        type="text"
                        placeholder="ትክክለኛ መልስ (Answer Key)"
                        value={qKey}
                        onChange={(e) => setQKey(e.target.value)}
                        style={{ flex: 1, minWidth: 200, padding: "8px 10px", borderRadius: 6, background: "#081c38", color: "#fff", border: "1px solid #274978" }}
                      />
                      <button
                        type="submit"
                        style={{ background: "#0f2442", color: "#fff", border: "1px solid #3b82f6", borderRadius: 6, padding: "8px 14px", cursor: "pointer" }}
                      >
                        + ጥያቄ ጨምር
                      </button>
                      <button
                        type="button"
                        onClick={handleSendExamOnceToBatch}
                        style={{ background: "#2563eb", color: "#fff", border: "none", borderRadius: 6, padding: "8px 16px", cursor: "pointer", fontWeight: 600 }}
                      >
                        ለ {examBatch} አንድ ጊዜ ላክ
                      </button>
                    </div>
                  </form>
                ) : (
                  <div style={{ color: "#94a3b8", fontSize: 13 }}>
                    ጥያቄ ለማዘጋጀት እና ለመላክ በመጀመሪያ ከላይ ያለውን Batch ይምረጡ።
                  </div>
                )}

                {preparedQuestions.filter((q) => !examBatch || q.batch === examBatch).length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>የተዘጋጁ ጥያቄዎች (ገና ያልተላኩ):</div>
                    {preparedQuestions
                      .filter((q) => !examBatch || q.batch === examBatch)
                      .map((q, idx) => (
                        <div key={q.id} style={{ padding: "6px 0", borderBottom: "1px solid #102647", fontSize: 13 }}>
                          <strong>{idx + 1}. [{q.batch} | {q.format}]</strong> {q.question}
                        </div>
                      ))}
                  </div>
                )}

                {myDispatchedExams.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#93c5fd", marginBottom: 6 }}>
                      የተላኩ ፈተናዎች (አንድ ጊዜ የተላኩ):
                    </div>
                    {myDispatchedExams.map((ex) => (
                      <div key={ex.id} style={{ padding: "6px 0", borderBottom: "1px solid #102647", fontSize: 13 }}>
                        Batch: <strong>{ex.batch}</strong> • ጥያቄዎች: {ex.questions?.length || 0} • {ex.sentAt}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Student Answers received for teacher's batches */}
              <div
                style={{
                  background: "#051429",
                  border: "1px solid #183661",
                  borderRadius: 10,
                  padding: 16,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <h4 style={{ margin: 0 }}>ከተማሪ የመጡ መልሶች ({myBatchStudentAnswers.length})</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentAnswers(readStorageList(["student_exam_submissions", "examSubmissions", "exam_answers"]));
                      notify("የተማሪ መልሶች ታድሰዋል።");
                    }}
                    style={{ background: "#0f2442", color: "#fff", border: "1px solid #294978", borderRadius: 6, padding: "6px 12px", cursor: "pointer", fontSize: 12 }}
                  >
                    መልሶች አድስ
                  </button>
                </div>

                {myBatchStudentAnswers.length === 0 ? (
                  <p style={{ color: "#94a3b8", margin: 0, fontSize: 13 }}>ለተመረጠው Batch የገባ የተማሪ መልስ የለም።</p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid #1e3f6e", color: "#93c5fd" }}>
                          <th style={{ textAlign: "left", padding: 8 }}>Batch</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Student ID</th>
                          <th style={{ textAlign: "left", padding: 8 }}>Full Name</th>
                          <th style={{ textAlign: "left", padding: 8 }}>መልስ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myBatchStudentAnswers.map((ans, idx) => (
                          <tr key={ans.id || idx} style={{ borderBottom: "1px solid #102647" }}>
                            <td style={{ padding: 8 }}>{ans.batch || ans.batchName}</td>
                            <td style={{ padding: 8 }}>{ans.studentId || ans.id || "-"}</td>
                            <td style={{ padding: 8 }}>{ans.fullName || ans.studentName || "-"}</td>
                            <td style={{ padding: 8 }}>
                              {typeof ans.answers === "object" && ans.answers !== null
                                ? JSON.stringify(ans.answers)
                                : ans.answer || ans.score || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
