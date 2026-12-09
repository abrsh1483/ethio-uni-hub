import React, { useEffect, useMemo, useState } from "react";

const KEYS = {
  TEACHERS: "ethio_uni_hub_head_teachers_v1",
  STUDENTS: "ethio_uni_hub_head_students_v1",
  COURSES: "ethio_uni_hub_head_courses_v1",
  SENT_BATCHES: "ethio_uni_hub_sent_batches_v1",
  SENT_STUDENTS: "ethio_uni_hub_sent_students_v1",
};

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("storage"));
  } catch {}
}

async function postApi(url, body) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function getApi(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.items)) return data.items;
    return null;
  } catch {
    return null;
  }
}


async function sendStudentToRailwayDb(payload) {
  const envOrigin = String((import.meta && import.meta.env && import.meta.env.VITE_API_URL) || "").replace(/\/+$/, "");
  const bases = envOrigin ? [envOrigin, ""] : [""];
  const token =
    window.localStorage.getItem("token") ||
    window.localStorage.getItem("authToken") ||
    window.localStorage.getItem("ethio_uni_hub_token") ||
    "";

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: "Bearer " + token } : {}),
  };

  for (const base of bases) {
    for (const ep of ["/api/head/students", "/api/students"]) {
      try {
        const res = await fetch(base + ep, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });
        let data = null;
        try {
          data = await res.json();
        } catch {}
        if (res.status === 409) {
          return { ok: false, duplicate: true, message: (data && data.error) || "Duplicate Student ID in database." };
        }
        if (res.ok) {
          return { ok: true, duplicate: false, data };
        }
      } catch {}
    }
  }
  return { ok: false, duplicate: false, message: "Could not reach Railway MySQL API." };
}


function getRailwayBases() {
  const envOrigin = String((import.meta && import.meta.env && import.meta.env.VITE_API_URL) || "").replace(/\/+$/, "");
  return envOrigin ? [envOrigin, ""] : [""];
}

function getAuthHeaders() {
  const token =
    window.localStorage.getItem("token") ||
    window.localStorage.getItem("authToken") ||
    window.localStorage.getItem("ethio_uni_hub_token") ||
    "";
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: "Bearer " + token } : {}),
  };
}

function normalizeStudentId(st) {
  return String(
    (st && (st.studentId || st.student_id || st.institution_student_id || st.id)) || ""
  )
    .trim()
    .toUpperCase();
}


function getHeadStrictScope(headUsername, deptValue) {
  const uPart = String(headUsername || "head").trim().toLowerCase() || "head";
  const dPart = String(deptValue || "").trim().toLowerCase();
  return dPart ? (uPart + "__" + dPart) : uPart;
}

function belongsToHeadScope(item, headUsername, deptValue) {
  if (!item || typeof item !== "object") return false;
  const uPart = String(headUsername || "").trim().toLowerCase();
  const dPart = String(deptValue || "").trim().toLowerCase();
  const itemDept = String(item.department || item.dept || "").trim().toLowerCase();
  const itemCreator = String(item.created_by || item.createdBy || item.head_code || item.headCode || item.owner || "").trim().toLowerCase();

  if (dPart && itemDept) {
    return itemDept === dPart;
  }
  if (dPart && !itemDept) {
    return Boolean(uPart && itemCreator && itemCreator === uPart);
  }
  if (uPart && itemCreator) {
    return itemCreator === uPart;
  }
  return false;
}

export default function HeadDashboard({ user, onLogout }) {
  useEffect(() => {
    try {
      if (user && typeof user === "object") {
        window.localStorage.setItem("ethio_uni_hub_active_head_v1", JSON.stringify(user));
      }
    } catch {}
  }, [user]);

  const effectiveUser = useMemo(() => {
    if (user && typeof user === "object" && (user.username || user.staff_code || user.code || user.id)) {
      return user;
    }
    try {
      const saved = JSON.parse(window.localStorage.getItem("ethio_uni_hub_active_head_v1") || "null");
      if (saved && typeof saved === "object") return saved;
    } catch {}
    return user || null;
  }, [user]);

  const headUsername = (user && (user.staff_code || user.username || user.code || user.id)) || "head";
  
    const actualHeadName = useMemo(() => {
    const u = effectiveUser || user || {};
    const activeCode = String(u.staff_code || u.username || u.code || u.id || headUsername || "")
      .trim()
      .toLowerCase();

    // 1. Check direct fields on the logged-in head user object
    const directName = String(u.full_name || u.fullName || u.name || "").trim();
    if (
      directName &&
      directName.toLowerCase() !== "department head" &&
      directName.toLowerCase() !== "head" &&
      directName.toLowerCase() !== "abrham minale belete"
    ) {
      return directName;
    }

    // 2. Look up the head registered by the Dean in localStorage by matching code/username
    try {
      const headStoreKeys = [
        "ethio_uni_hub_heads_v1",
        "ethio_uni_hub_registered_heads_v1",
        "ethio_uni_hub_staff_users_v1",
        "staff_users",
        "heads"
      ];
      for (const k of headStoreKeys) {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        const list = Array.isArray(parsed)
          ? parsed
          : parsed && typeof parsed === "object"
          ? Object.values(parsed)
          : [];
        for (const item of list) {
          if (!item || typeof item !== "object") continue;
          const itemCode = String(item.staff_code || item.username || item.code || item.id || "")
            .trim()
            .toLowerCase();
          const itemName = String(item.full_name || item.fullName || item.name || "").trim();
          if (activeCode && itemCode === activeCode && itemName) {
            return itemName;
          }
        }
      }
    } catch {}

    // 3. Fallback to the head's own code/username (e.g. dawit)
    const codeOnly = String(u.staff_code || u.username || u.code || headUsername || "").trim();
    return codeOnly || "Head";
  }, [effectiveUser, user, headUsername]);

  const _prevHeadDisplayName = (user && (user.full_name || user.fullName || user.name)) || "Department Head";

  const [activeTab, setActiveTab] = useState("assign");
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [sentBatches, setSentBatches] = useState([]);

  const [tCode, setTCode] = useState("");
  const [tName, setTName] = useState("");
  const [tPassword, setTPassword] = useState("");

  const [sId, setSId] = useState("");
  const [sName, setSName] = useState("");
  const [sYear, setSYear] = useState("Year 2");
  const [sSem, setSSem] = useState("Sem 2");
  const [sBatch, setSBatch] = useState("SEM2-BATCH-2");
  const [bulkText, setBulkText] = useState("");

  const [cCode, setCCode] = useState("");
  const [cTitle, setCTitle] = useState("");

  const [selectedTeacherCode, setSelectedTeacherCode] = useState("");
  const [selectedCourseCode, setSelectedCourseCode] = useState("");
  const [batchFilter, setBatchFilter] = useState("ALL");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [semFilter, setSemFilter] = useState("ALL");
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    let active = true;
    const headDept = String((user && (user.department || user.dept || user.college)) || "")
      .trim()
      .toLowerCase();
    const currentHeadKey = String(
      (user && (user.staff_code || user.username || user.code || user.id)) || headUsername
    )
      .trim()
      .toLowerCase();
    const isItHead =
      currentHeadKey === "head123" ||
      headDept === "information technology" ||
      headDept === "it";

    // Clear previous head's data immediately when switching accounts
    setTeachers([]);
    setStudents([]);
    setCourses([]);
    setSentBatches([]);
    setSelectedStudentIds([]);
    setBatchFilter("ALL");
    setYearFilter("ALL");
    setSemFilter("ALL");

    (async () => {
      const token =
        window.localStorage.getItem("token") ||
        window.localStorage.getItem("authToken") ||
        window.localStorage.getItem("ethio_uni_hub_token") ||
        "";
      const headers = token ? { Authorization: "Bearer " + token } : {};

      const fetchScoped = async (url) => {
        try {
          const res = await fetch(url, { headers });
          if (!res.ok) return null;
          const data = await res.json();
          if (Array.isArray(data)) return data;
          if (data && Array.isArray(data.items)) return data.items;
          return null;
        } catch {
          return null;
        }
      };

      const [apiT, apiS, apiC, apiB] = await Promise.all([
        fetchScoped("/api/head/teachers"),
        fetchScoped("/api/head/students"),
        fetchScoped("/api/head/courses"),
        fetchScoped("/api/head/sent-batches"),
      ]);
      if (!active) return;

      const belongsToHeadDept = (item) => {
        if (!item) return false;
        const itemDept = String(
          item.department || item.dept || item.head_department || ""
        )
          .trim()
          .toLowerCase();
        const itemOwner = String(
          item.head_code || item.headCode || item.created_by || item.owner || ""
        )
          .trim()
          .toLowerCase();

        if (itemOwner) {
          return itemOwner === currentHeadKey || (headDept && itemDept === headDept);
        }
        if (headDept) {
          return itemDept === headDept;
        }
        return isItHead;
      };

      const scopedStorageKey = (baseKey) => baseKey + "::" + currentHeadKey;

      const nextT =
        apiT !== null
          ? apiT.filter(belongsToHeadDept)
          : isItHead
          ? readJson(KEYS.TEACHERS, []).filter(belongsToHeadDept)
          : readJson(scopedStorageKey(KEYS.TEACHERS), []);

      const activeDept = String((user && (user.department || user.dept)) || headDepartment || "").trim();
      const strictScope = getHeadStrictScope(headUsername, activeDept);
      const scopedKey = KEYS.STUDENTS + "::strict::" + strictScope;
      const localS = readJson(scopedKey, []);
      const dbList = Array.isArray(apiS) ? apiS : [];
      const mergedMap = new Map();
      for (const item of (Array.isArray(localS) ? localS : [])) {
        if (!belongsToHeadScope(item, headUsername, activeDept)) continue;
        const sid = normalizeStudentId(item);
        if (sid) mergedMap.set(sid, { ...item, studentId: sid, student_id: sid });
      }
      for (const item of dbList) {
        if (!belongsToHeadScope(item, headUsername, activeDept)) continue;
        const sid = normalizeStudentId(item);
        if (sid) mergedMap.set(sid, { ...item, studentId: sid, student_id: sid, fullName: item.fullName || item.full_name || item.name || "" });
      }
      const nextS = Array.from(mergedMap.values());
      writeJson(scopedKey, nextS);
      setStudents(nextS);
      setCourses(Array.isArray(nextC) ? nextC : []);
      setSentBatches(Array.isArray(nextB) ? nextB : []);
    })();

    return () => {
      active = false;
    };
  }, [user, headUsername]);

  useEffect(() => {
    if (!selectedTeacherCode && teachers.length > 0) {
      setSelectedTeacherCode(teachers[0].code);
    }
  }, [teachers, selectedTeacherCode]);

  useEffect(() => {
    if (!selectedCourseCode && courses.length > 0) {
      setSelectedCourseCode(courses[0].code);
    }
  }, [courses, selectedCourseCode]);

  const batchCourseOwnerMap = useMemo(() => {
    const map = {};
    for (const b of sentBatches) {
      if (b && b.courseCode && b.batch && b.teacherCode) {
        const key = String(b.courseCode).toUpperCase() + "::" + String(b.batch).toUpperCase();
        map[key] = String(b.teacherCode).toUpperCase();
      }
    }
    return map;
  }, [sentBatches]);

  const batches = useMemo(() => {
    const s = new Set();
    students.forEach((st) => { if (st && st.batch) s.add(st.batch); });
    return Array.from(s);
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((st) => {
      if (batchFilter !== "ALL" && st.batch !== batchFilter) return false;
      if (yearFilter !== "ALL" && st.year !== yearFilter) return false;
      if (semFilter !== "ALL" && st.sem !== semFilter) return false;
      return true;
    });
  }, [students, batchFilter, yearFilter, semFilter]);

  

  async function handleAddTeacher(e) {
    e.preventDefault();
    const code = tCode.trim().toUpperCase();
    const fullName = tName.trim();
    const password = tPassword.trim();
    const username = code.toLowerCase();
    const hasDigit = new RegExp("[0-9]");
    if (!code || !fullName || !password) {
      setStatusMsg("Enter Teacher Code, Full Name, and Password.");
      return;
    }
if (hasDigit.test(fullName)) {
      setStatusMsg("Numbers are not allowed in Full Name.");
      return;
    }
    const rec = { code, fullName, username, password, role: "Teacher", staffCode: code };
    setTeachers((prev) => {
      const updated = prev.some((x) => x.code === code)
        ? prev.map((x) => (x.code === code ? rec : x))
        : [...prev, rec];
      writeJson(KEYS.TEACHERS, updated);
      writeJson("ethio_uni_hub_teachers_v1", updated);
      writeJson("ethio_uni_hub_staff_users_v1", updated);
      return updated;
    });
    setSelectedTeacherCode(code);
    setTCode("");
    setTName("");
    setTPassword("");
    const ok = await postApi("/api/head/teachers", rec);
    setStatusMsg(ok ? "Teacher saved to database: " + fullName + " (" + code + ")" : "Teacher saved: " + fullName + " (" + code + ")");
  }

  async function handleAddStudent(e) {
    e.preventDefault();
    const studentId = sId.trim().toUpperCase();
    const fullName = sName.trim();
    const batch = (sBatch.trim() || "SEM2-BATCH-2").toUpperCase();
    const hasDigit = new RegExp("[0-9]");
    if (!studentId || !fullName) {
      setStatusMsg("Enter Student ID and Full Name.");
      return;
    }
    if (hasDigit.test(fullName)) {
      setStatusMsg("Numbers are not allowed in Full Name.");
      return;
    }
    const alreadyExists = students.some((x) => {
      const existingId = String((x && (x.studentId || x.student_id || x.institution_student_id || x.id)) || "")
        .trim()
        .toUpperCase();
      return existingId === studentId;
    });
    if (alreadyExists) {
      setStatusMsg("Student ID already exists: " + studentId + ". Duplicate IDs are not allowed.");
      return;
    }

    const headDept = String((effectiveUser && (effectiveUser.department || effectiveUser.dept)) || "").trim();
    const rec = {
      studentId,
      student_id: studentId,
      institution_student_id: studentId,
      fullName,
      full_name: fullName,
      year: sYear,
      sem: sSem,
      batch,
      department: headDept || undefined,
      head_code: headUsername,
    };

    const headKey = KEYS.STUDENTS + "::" + String(headUsername || "head").toLowerCase();
    setStudents((prev) => {
      const baseList = Array.isArray(prev) ? prev : [];
      if (
        baseList.some(
          (x) =>
            String((x && (x.studentId || x.student_id || x.institution_student_id || x.id)) || "")
              .trim()
              .toUpperCase() === studentId
        )
      ) {
        return baseList;
      }
      const updated = [...baseList, rec];
      writeJson(headKey, updated);
      return updated;
    });

    setSId("");
    setSName("");

    const token =
      window.localStorage.getItem("token") ||
      window.localStorage.getItem("authToken") ||
      window.localStorage.getItem("ethio_uni_hub_token") ||
      "";
    let savedToDb = false;
    for (const url of ["/api/head/students", "/api/students"]) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: "Bearer " + token } : {}),
          },
          body: JSON.stringify(rec),
        });
        if (res.ok) {
          savedToDb = true;
          break;
        }
      } catch {}
    }

    setStatusMsg(
      savedToDb
        ? "Student saved to database: " + fullName + " (" + studentId + ")"
        : "Student saved locally: " + fullName + " (" + studentId + ")"
    );
  }

  async function handleBulkStudents(e) {
    e.preventDefault();
    const lineBreak = new RegExp("\\r?\\n");
    const colSplit = new RegExp("[\\t,|]+");
    const lines = bulkText.split(lineBreak).map((l) => l.trim()).filter(Boolean);
    const batch = (sBatch.trim() || "SEM2-BATCH-2").toUpperCase();
    const parsed = [];
    for (const line of lines) {
      const parts = line.split(colSplit).map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        parsed.push({ studentId: parts[0].toUpperCase(), fullName: parts[1], year: sYear, sem: sSem, batch });
      }
    }
    if (parsed.length === 0) {
      setStatusMsg("Enter lines like: INU1600702, ABRHAM MINALE BELETE");
      return;
    }
    setStudents((prev) => {
      const map = new Map(prev.map((x) => [x.studentId, x]));
      for (const item of parsed) map.set(item.studentId, item);
      const updated = Array.from(map.values());
      writeJson(KEYS.STUDENTS, updated);
      return updated;
    });
    setBulkText("");
    const ok = await postApi("/api/head/students/bulk", { students: parsed });
    setStatusMsg(ok ? parsed.length + " students saved to database." : parsed.length + " students saved.");
  }

  async function handleAddCourse(e) {
    e.preventDefault();
    const code = cCode.trim().toUpperCase();
    const title = cTitle.trim();
    if (!code || !title) {
      setStatusMsg("Enter Course Code and Course Title.");
      return;
    }
    const rec = { code, title };
    setCourses((prev) => {
      const updated = prev.some((x) => x.code === code)
        ? prev.map((x) => (x.code === code ? rec : x))
        : [...prev, rec];
      writeJson(KEYS.COURSES, updated);
      return updated;
    });
    setSelectedCourseCode(code);
    setCCode("");
    setCTitle("");
    const ok = await postApi("/api/head/courses", rec);
    setStatusMsg(ok ? "Course saved to database: " + code + " - " + title : "Course saved: " + code + " - " + title);
  }

  function toggleStudentSelect(studentId) {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  }

  async function handleSendBatch() {
    const teacher = teachers.find((t) => t.code === selectedTeacherCode);
    const course = courses.find((c) => c.code === selectedCourseCode);
    if (!teacher) {
      setStatusMsg("Register and select a teacher first.");
      return;
    }
    if (!course) {
      setStatusMsg("Register and select a course first.");
      return;
    }
    const targetBatchName = batchFilter !== "ALL" ? batchFilter : ((selectedStudentIds.length > 0 ? filteredStudents.filter((s) => selectedStudentIds.includes(s.studentId)) : filteredStudents)[0] && (selectedStudentIds.length > 0 ? filteredStudents.filter((s) => selectedStudentIds.includes(s.studentId)) : filteredStudents)[0].batch || "SEM2-BATCH-2");
    const pairKey = course.code.toUpperCase() + "::" + String(targetBatchName).toUpperCase();
    const existingBatchOwner = batchCourseOwnerMap[pairKey];
    if (existingBatchOwner && existingBatchOwner !== teacher.code.toUpperCase()) {
      setStatusMsg("Course " + course.code + " for batch " + targetBatchName + " is already assigned to " + existingBatchOwner + ". Only one teacher per course per batch is allowed.");
      return;
    }
    const chosenStudents = selectedStudentIds.length > 0
      ? filteredStudents.filter((s) => selectedStudentIds.includes(s.studentId))
      : filteredStudents;
    if (chosenStudents.length === 0) {
      setStatusMsg("No students available to send.");
      return;
    }
    const batchName = batchFilter !== "ALL" ? batchFilter : (chosenStudents[0].batch || "SEM2-BATCH-2");
    const normalizedStudents = chosenStudents.map((s) => ({
      studentId: s.studentId,
      fullName: s.fullName,
      year: s.year || "Year 2",
      sem: s.sem || "Sem 2",
      yearSem: (s.year || "Year 2") + " / " + (s.sem || "Sem 2"),
      batch: s.batch || batchName,
      courseCode: course.code,
      courseTitle: course.title,
      teacherCode: teacher.code,
      teacherName: teacher.fullName,
    }));
    const record = {
      id: teacher.code + "__" + course.code + "__" + batchName,
      teacherCode: teacher.code,
      teacherUsername: teacher.username || teacher.code.toLowerCase(),
      teacherName: teacher.fullName,
      courseCode: course.code,
      courseTitle: course.title,
      batch: batchName,
      students: normalizedStudents,
      sentAt: new Date().toISOString(),
    };
    const nextBatches = [...sentBatches.filter((b) => b.id !== record.id), record];
    setSentBatches(nextBatches);
    writeJson(KEYS.SENT_BATCHES, nextBatches);
    writeJson(
      "ethio_uni_hub_teacher_batches_" + teacher.code.toUpperCase(),
      nextBatches.filter((b) => String(b.teacherCode).toUpperCase() === teacher.code.toUpperCase())
    );
    writeJson(KEYS.SENT_STUDENTS, nextBatches.flatMap((b) => b.students));
    const ok = await postApi("/api/head/send-batch", record);
    setStatusMsg(ok
      ? "Sent " + normalizedStudents.length + " students (" + batchName + ", " + course.code + ") to " + teacher.code + " and saved to database."
      : "Sent " + normalizedStudents.length + " students (" + batchName + ", " + course.code + ") to " + teacher.code + "."
    );
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "20px auto", padding: "16px", color: "#f8fafc" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", padding: "16px 20px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b", marginBottom: "14px" }}>
        <div className="mb-4 rounded-xl border border-slate-700/60 bg-slate-900/80 p-5">
        <h2 className="text-2xl font-extrabold text-white">
          እንኳን ደህና መጡ {actualHeadName}
        </h2>
        <div className="mt-1 text-sm text-slate-300">
          Teachers: {teachers.length} • Students: {students.length} • Courses: {courses.length} • Sent Batches: {sentBatches.length}
        </div>
      </div>
        <div style={{ display: "flex", gap: "8px" }}>
          
          {typeof onLogout === "function" && (
            <button type="button" onClick={onLogout} style={{ padding: "8px 14px", borderRadius: "8px", background: "#dc2626", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Logout</button>
          )}
        </div>
      </div>
      {statusMsg && (
        <div style={{ marginBottom: "12px", padding: "10px 14px", borderRadius: "8px", background: "rgba(37,99,235,0.2)", border: "1px solid #3b82f6", color: "#dbeafe", fontWeight: "600" }}>
          {statusMsg}
        </div>
      )}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
        <button type="button" onClick={() => setActiveTab("students")} style={{ padding: "9px 14px", borderRadius: "8px", background: activeTab === "students" ? "#2563eb" : "#1e293b", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Students</button>
        <button type="button" onClick={() => setActiveTab("teachers")} style={{ padding: "9px 14px", borderRadius: "8px", background: activeTab === "teachers" ? "#2563eb" : "#1e293b", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Teachers</button>
        <button type="button" onClick={() => setActiveTab("courses")} style={{ padding: "9px 14px", borderRadius: "8px", background: activeTab === "courses" ? "#2563eb" : "#1e293b", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Courses</button>
        <button type="button" onClick={() => setActiveTab("assign")} style={{ padding: "9px 14px", borderRadius: "8px", background: activeTab === "assign" ? "#2563eb" : "#1e293b", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Assign Course & Send Batch</button>
      </div>
      {activeTab === "teachers" && (
        <div style={{ padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>Register Teacher</h3>
          <form onSubmit={handleAddTeacher} style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
            <input value={tCode} onChange={(e) => setTCode(e.target.value)} placeholder="Teacher Code (T_AGERIE)" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input value={tName} onChange={(e) => setTName(e.target.value.replace(new RegExp("[0-9]", "g"), ""))} placeholder="Full Name" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input type="password" value={tPassword} onChange={(e) => setTPassword(e.target.value)} placeholder="Password" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <button type="submit" style={{ padding: "8px 16px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Save Teacher</button>
          </form>
          {teachers.length === 0 ? <div style={{ opacity: 0.75 }}>Empty</div> : <ul>{teachers.map((t) => <li key={t.code}>{t.fullName} ({t.code})</li>)}</ul>}
        </div>
      )}
      {activeTab === "students" && (
        <div style={{ padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>Register Student</h3>
          <form onSubmit={handleAddStudent} style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
            <input value={sId} onChange={(e) => setSId(e.target.value)} placeholder="Student ID" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input value={sName} onChange={(e) => setSName(e.target.value.replace(new RegExp("[0-9]", "g"), ""))} placeholder="Full Name" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <select value={sYear} onChange={(e) => setSYear(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}><option>Year 1</option><option>Year 2</option><option>Year 3</option><option>Year 4</option><option>Year 5</option></select>
            <select value={sSem} onChange={(e) => setSSem(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}><option>Sem 1</option><option>Sem 2</option></select>
            <input value={sBatch} onChange={(e) => setSBatch(e.target.value)} placeholder="Batch (SEM2-BATCH-2)" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <button type="submit" style={{ padding: "8px 16px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Save Student</button>
          </form>
          <form onSubmit={handleBulkStudents}>
            <textarea rows={4} value={bulkText} onChange={(e) => setBulkText(e.target.value)} placeholder="INU1600702, ABRHAM MINALE BELETE" style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155", marginBottom: "8px" }} />
            <button type="submit" style={{ padding: "8px 16px", borderRadius: "8px", background: "#2563eb", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Bulk Import</button>
          </form>
        </div>
      )}
      {activeTab === "courses" && (
        <div style={{ padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>Register Course</h3>
          <form onSubmit={handleAddCourse} style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "14px" }}>
            <input value={cCode} onChange={(e) => setCCode(e.target.value)} placeholder="Course Code (ITEC3102)" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }} />
            <input value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Course Title" style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155", minWidth: "240px" }} />
            <button type="submit" style={{ padding: "8px 16px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Save Course</button>
          </form>
          {courses.length === 0 ? <div style={{ opacity: 0.75 }}>Empty</div> : <ul>{courses.map((c) => <li key={c.code}>{c.code} - {c.title}</li>)}</ul>}
        </div>
      )}
      {activeTab === "assign" && (
        <div style={{ padding: "16px", borderRadius: "12px", background: "#0f172a", border: "1px solid #1e293b" }}>
          <h3 style={{ marginTop: 0 }}>Assign Course & Send Batch</h3>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
            <select value={selectedTeacherCode} onChange={(e) => setSelectedTeacherCode(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}><option value="">-- Select Teacher --</option>{teachers.map((t) => <option key={t.code} value={t.code}>{t.fullName} ({t.code})</option>)}</select>
            <select value={selectedCourseCode} onChange={(e) => setSelectedCourseCode(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}><option value="">-- Select Course --</option>{courses.map((c) => <option key={c.code} value={c.code}>{c.code} - {c.title}</option>)}</select>
            <select value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}><option value="ALL">All Batches</option>{batches.map((b) => <option key={b} value={b}>{b}</option>)}</select>
            <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}><option value="ALL">All Years</option><option>Year 1</option><option>Year 2</option><option>Year 3</option><option>Year 4</option><option>Year 5</option></select>
            <select value={semFilter} onChange={(e) => setSemFilter(e.target.value)} style={{ padding: "8px 10px", borderRadius: "8px", background: "#1e293b", color: "#fff", border: "1px solid #334155" }}><option value="ALL">All Sem</option><option>Sem 1</option><option>Sem 2</option></select>
            <button type="button" onClick={handleSendBatch} style={{ padding: "8px 16px", borderRadius: "8px", background: "#16a34a", color: "#fff", border: "none", cursor: "pointer", fontWeight: "700" }}>Send Batch ({selectedStudentIds.length > 0 ? selectedStudentIds.length : filteredStudents.length})</button>
          </div>
          {filteredStudents.length === 0 ? (
            <div style={{ opacity: 0.75 }}>Empty</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                <thead><tr style={{ borderBottom: "1px solid #334155", textAlign: "left" }}><th style={{ padding: "8px" }}>#</th><th style={{ padding: "8px" }}>Student ID</th><th style={{ padding: "8px" }}>Full Name</th><th style={{ padding: "8px" }}>Batch</th><th style={{ padding: "8px" }}>Year / Sem</th></tr></thead>
                <tbody>
                  {filteredStudents.map((st, idx) => (
                    <tr key={st.studentId} onClick={() => toggleStudentSelect(st.studentId)} style={{ borderBottom: "1px solid #1e293b", cursor: "pointer", background: selectedStudentIds.includes(st.studentId) ? "rgba(37,99,235,0.25)" : "transparent" }}>
                      <td style={{ padding: "8px" }}>{idx + 1}</td>
                      <td style={{ padding: "8px" }}>{st.studentId}</td>
                      <td style={{ padding: "8px" }}>{st.fullName}</td>
                      <td style={{ padding: "8px" }}>{st.batch}</td>
                      <td style={{ padding: "8px" }}>{st.year} / {st.sem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}