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


const HEAD123_SEED_TEACHERS = [
  { staff_code: "T_AGERIE", full_name: "Agerie B.", department: "Information Technology", role: "teacher", owner_head_code: "head123" },
  { staff_code: "T_NIGUSU", full_name: "Nigusu Y.", department: "Information Technology", role: "teacher", owner_head_code: "head123" },
  { staff_code: "T_BITEW", full_name: "Bitew M.", department: "Information Technology", role: "teacher", owner_head_code: "head123" },
  { staff_code: "T_ANTENEH", full_name: "Anteneh B.", department: "Information Technology", role: "teacher", owner_head_code: "head123" },
  { staff_code: "T_SIMACHEW", full_name: "Simachew M.", department: "Information Technology", role: "teacher", owner_head_code: "head123" },
  { staff_code: "T_YIRGA", full_name: "Dr. Yirga", department: "Information Technology", role: "teacher", owner_head_code: "head123" },
];

const HEAD123_SEED_COURSES = [
  { code: "ITec3102", course_code: "ITec3102", title: "Introduction to distributed system", course_name: "Introduction to distributed system", credits: 3, year_of_study: 3, semester: 2, department: "Information Technology", assigned_teacher_code: "T_AGERIE", assigned_teacher_name: "Agerie B.", owner_head_code: "head123" },
  { code: "ITec3058", course_code: "ITec3058", title: "Advanced programing", course_name: "Advanced programing", credits: 3, year_of_study: 3, semester: 2, department: "Information Technology", assigned_teacher_code: "T_NIGUSU", assigned_teacher_name: "Nigusu Y.", owner_head_code: "head123" },
  { code: "ITec3082", course_code: "ITec3082", title: "Information Storage and retrieval", course_name: "Information Storage and retrieval", credits: 3, year_of_study: 3, semester: 2, department: "Information Technology", assigned_teacher_code: "T_NIGUSU", assigned_teacher_name: "Nigusu Y.", owner_head_code: "head123" },
  { code: "ITec3062", course_code: "ITec3062", title: "IT project managmnt", course_name: "IT project managmnt", credits: 3, year_of_study: 3, semester: 2, department: "Information Technology", assigned_teacher_code: "T_BITEW", assigned_teacher_name: "Bitew M.", owner_head_code: "head123" },
  { code: "ITec3056", course_code: "ITec3056", title: "Mobile application and development", course_name: "Mobile application and development", credits: 3, year_of_study: 3, semester: 2, department: "Information Technology", assigned_teacher_code: "T_ANTENEH", assigned_teacher_name: "Anteneh B.", owner_head_code: "head123" },
  { code: "ITec3054", course_code: "ITec3054", title: "Event Driven programing", course_name: "Event Driven programing", credits: 3, year_of_study: 3, semester: 2, department: "Information Technology", assigned_teacher_code: "T_SIMACHEW", assigned_teacher_name: "Simachew M.", owner_head_code: "head123" },
  { code: "ITec4131", course_code: "ITec4131", title: "Seminar on Current Trends in IT", course_name: "Seminar on Current Trends in IT", credits: 2, year_of_study: 3, semester: 2, department: "Information Technology", assigned_teacher_code: "T_YIRGA", assigned_teacher_name: "Dr. Yirga", owner_head_code: "head123" },
];

export default function HeadDashboard({
  staffUser,
  courses = [],
  registrations = [],
  lang = "am",
  onRefresh,
}) {
  const isAm = lang === "am";
  const token = getStoredToken();
  const headDept = String(staffUser?.department || "").trim();
  const headAccountKey = String(staffUser?.staff_code || staffUser?.code || staffUser?.full_name || "head")
    .trim()
    .toLowerCase();
  const headClearedKey = `head_cleared_courses_${headAccountKey}`;
  const headCustomCoursesKey = `head_custom_courses_${headAccountKey}`;

  const [headCoursesCleared, setHeadCoursesCleared] = useState(() => {
    try {
      return localStorage.getItem(headClearedKey) === "1";
    } catch {
      return true;
    }
  });

  const [headScopedTeachers, setHeadScopedTeachers] = useState(() => {
    try {
      const key = `head_custom_teachers_${headAccountKey}`;
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      if (headAccountKey === "head123") {
        localStorage.setItem(key, JSON.stringify(HEAD123_SEED_TEACHERS));
        return HEAD123_SEED_TEACHERS;
      }
      return [];
    } catch {
      return headAccountKey === "head123" ? HEAD123_SEED_TEACHERS : [];
    }
  });

  const [headScopedCourses, setHeadScopedCourses] = useState(() => {
    try {
      const raw = localStorage.getItem(headCustomCoursesKey);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      if (headAccountKey === "head123") {
        localStorage.setItem(headCustomCoursesKey, JSON.stringify(HEAD123_SEED_COURSES));
        return HEAD123_SEED_COURSES;
      }
      return [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const savedClear = localStorage.getItem(headClearedKey);
      setHeadCoursesCleared(savedClear === null ? true : savedClear === "1");
      const raw = localStorage.getItem(headCustomCoursesKey);
      const parsed = raw ? JSON.parse(raw) : [];
      setHeadScopedCourses(Array.isArray(parsed) ? parsed : []);
    } catch {
      setHeadCoursesCleared(true);
      setHeadScopedCourses([]);
    }
  }, [headClearedKey, headCustomCoursesKey]);

  const isSameDepartment = (recordDept) => {
    const rec = String(recordDept || "").trim().toLowerCase();
    const mine = headDept.toLowerCase();
    if (!mine || !rec) return false;
    return rec === mine || rec.includes(mine) || mine.includes(rec);
  };

  const isCommonCourse = (c) => {
    const title = String(c?.title || c?.course_name || "").toLowerCase();
    const code = String(c?.code || c?.course_code || "").toLowerCase();
    return (
      Boolean(c?.is_common) ||
      title.includes("common") ||
      code.startsWith("cmn") ||
      code.startsWith("fr")
    );
  };

  // Active action tab/panel: null by default so forms/tables stay hidden until clicked
  const [activeHeadAction, setActiveHeadAction] = useState(null);

  // Profile state
  const [profileName, setProfileName] = useState(staffUser?.full_name || "");
  const [profilePassword, setProfilePassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Student registration state
  const [studentIdInput, setStudentIdInput] = useState("");
  const [studentNameInput, setStudentNameInput] = useState("");
  const [studentYearInput, setStudentYearInput] = useState("1");
  const [studentSemInput, setStudentSemInput] = useState("1");
  const [studentPassInput, setStudentPassInput] = useState("");
  const [registeringStudent, setRegisteringStudent] = useState(false);

  // Teacher registration state
  const [teacherCodeInput, setTeacherCodeInput] = useState("");
  const [teacherNameInput, setTeacherNameInput] = useState("");
  const [teacherDeptInput, setTeacherDeptInput] = useState(
    staffUser?.department || "Information Technology"
  );
  const [teacherPassInput, setTeacherPassInput] = useState("");
  const [registeringTeacher, setRegisteringTeacher] = useState(false);

  // Course registration & 1-to-1 teacher assignment state
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [creditHours, setCreditHours] = useState("3");
  const [yearOfStudy, setYearOfStudy] = useState("1");
  const [courseSemester, setCourseSemester] = useState("1");
  const [courseTeacherCode, setCourseTeacherCode] = useState("");
  const [addingCourse, setAddingCourse] = useState(false);

  // Students & Semester Batch assignment state
  const [students, setStudents] = useState([]);
  const [headYearFilter, setHeadYearFilter] = useState("ALL");
  const [headSemFilter, setHeadSemFilter] = useState("ALL");
  const [authorities, setAuthorities] = useState([]);
  const [teacherFullName, setTeacherFullName] = useState("");
  const [teacherCode, setTeacherCode] = useState("");
  const [batchCode, setBatchCode] = useState("SEM1-BATCH-1");
  const [assignCourseId, setAssignCourseId] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [sendingBatch, setSendingBatch] = useState(false);

  // Grades state
  const [headGrades, setHeadGrades] = useState([]);
  const [submittingGrades, setSubmittingGrades] = useState(false);

  // Notice state
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("info");

  const showNotice = (msg, type = "info") => {
    setNotice(msg);
    setNoticeType(type);
  };

  const headFetch = async (url, opts = {}) => {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : null;
    try {
      const res = await fetch(url, {
        ...opts,
        ...(ctrl ? { signal: ctrl.signal } : {}),
      });
      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text };
      }
      if (!res.ok) {
        throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
      }
      return data;
    } catch (err) {
      if (err && err.name === "AbortError") {
        throw new Error("Server did not respond in time. Please try again.");
      }
      throw new Error((err && err.message) || "Request failed.");
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const authHeaders = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  useEffect(() => {
    setProfileName(staffUser?.full_name || "");
    if (staffUser?.department) {
      setTeacherDeptInput(staffUser.department);
    }
  }, [staffUser]);

  const loadHeadData = async () => {
    try {
      const [stuRes, authRes, assignRes, gradesRes] = await Promise.allSettled([
        headFetch(`${API_BASE}/staff/students`, { headers: authHeaders }).catch(() => headFetch(`${API_BASE}/students`, { headers: authHeaders })),
        headFetch(`${API_BASE}/staff/authorities`, { headers: authHeaders }),
        headFetch(`${API_BASE}/head/student-batches`, { headers: authHeaders }),
        headFetch(`${API_BASE}/head/grades`, { headers: authHeaders }),
      ]);

      if (stuRes.status === "fulfilled") {
        const list = Array.isArray(stuRes.value)
          ? stuRes.value
          : Array.isArray(stuRes.value?.students)
          ? stuRes.value.students
          : [];
        setStudents(list);
      }

      if (authRes.status === "fulfilled") {
        const list = Array.isArray(authRes.value)
          ? authRes.value
          : Array.isArray(authRes.value?.authorities)
          ? authRes.value.authorities
          : [];
        setAuthorities(list);
      }

      if (assignRes.status === "fulfilled") {
        const list = Array.isArray(assignRes.value)
          ? assignRes.value
          : Array.isArray(assignRes.value?.batches)
          ? assignRes.value.batches
          : [];
        setAssignments(list);
      }

      if (gradesRes.status === "fulfilled") {
        const list = Array.isArray(gradesRes.value)
          ? gradesRes.value
          : Array.isArray(gradesRes.value?.grades)
          ? gradesRes.value.grades
          : [];
        setHeadGrades(list);
      }
    } catch {
      // Handled per settled promise
    }
  };

  useEffect(() => {
    loadHeadData();
  }, []);

  const teachers = useMemo(() => {
    const baseTeachers = Array.isArray(authorities)
      ? authorities.filter((a) => {
          const r = String(a?.role || "").toLowerCase();
          if (r !== "teacher" && r !== "instructor") return false;
          const creator = String(a?.created_by_staff_code || a?.owner_head_code || "").trim().toLowerCase();
          if (creator && creator !== headAccountKey) return false;
          return headDept ? isSameDepartment(a?.department) : true;
        })
      : [];
    const mergedT = [...(headAccountKey === "head123" ? HEAD123_SEED_TEACHERS : []), ...headScopedTeachers, ...baseTeachers];
    const tMap = new Map();
    for (const t of mergedT) {
      if (!t) continue;
      const k = String(t.staff_code || t.full_name || "").trim().toLowerCase();
      if (k) tMap.set(k, { ...tMap.get(k), ...t });
    }
    return Array.from(tMap.values());
  }, [authorities, headDept, headAccountKey, headScopedTeachers]);

  const _unusedTeachers = useMemo(() => {
    const list = Array.isArray(authorities) ? authorities : [];
    return list.filter((a) => {
      const role = String(a?.role || "").toLowerCase();
      const isTeacher = role.includes("teacher") || role.includes("instructor") || role.includes("lecturer");
      if (!isTeacher) return false;
      return headDept ? isSameDepartment(a?.department) : true;
    });
  }, [authorities, headDept]);

  useEffect(() => {
    if (teachers.length > 0 && !teacherFullName) {
      setTeacherFullName(teachers[0].full_name || "");
      setTeacherCode(teachers[0].staff_code || "");
    }
  }, [teachers, teacherFullName]);

  const deptCourses = useMemo(() => {
    const propList = Array.isArray(courses) ? courses : [];
    const scopedFromProps = headCoursesCleared
      ? []
      : propList.filter((c) => {
          if (isCommonCourse(c)) return false;
          const creator = String(
            c?.created_by_staff_code || c?.created_by || c?.head_code || c?.staff_code || ""
          )
            .trim()
            .toLowerCase();
          if (creator && creator !== headAccountKey) return false;
          return headDept ? isSameDepartment(c?.department) : true;
        });

    const combined = [...scopedFromProps, ...headScopedCourses];
    const seen = new Set();
    return combined.filter((c) => {
      const k = String(c?.code || c?.course_code || c?.title || c?.course_name || "").trim().toLowerCase();
      if (!k) return true;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [courses, headDept, headAccountKey, headCoursesCleared, headScopedCourses]);

  const deptStudents = useMemo(() => {
    const codeNorm = String(staffUser?.staff_code || "").trim().toLowerCase();
    const deptNorm = String(headDept || "").trim().toLowerCase();
    const isHead100Scope =
      codeNorm === "head100" ||
      deptNorm.includes("haymanot") ||
      (deptNorm.length > 0 && !deptNorm.includes("information technology") && !deptNorm.includes("it"));

    if (isHead100Scope) {
      return [];
    }

    const itStudents = [
      { student_id: 1, institution_student_id: "INU1600659", full_name: "ABEBAW YIHUN WORKNEH", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 2, institution_student_id: "INU1600700", full_name: "ABRHAM BIRHAN GETAHUN", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 3, institution_student_id: "INU1600702", full_name: "ABRHAM MINALE BELETE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 4, institution_student_id: "INU1600723", full_name: "ADDISU AYNIE BEYENE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 5, institution_student_id: "INU1600734", full_name: "ADDISU WOLELAW KASSAHUN", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 6, institution_student_id: "INU1600775", full_name: "ALEMNEH TECHANE KEBEDE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 7, institution_student_id: "INU1600826", full_name: "ANTENEH TILAHUN ANILEY", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 8, institution_student_id: "INU1600918", full_name: "BELAYNEW NEGA DEMSSIE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 9, institution_student_id: "INU1600969", full_name: "BIRHANAU WORKAYEHU TILAHUN", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 10, institution_student_id: "INU1601023", full_name: "DAMTIE ALEBACHEW CHERIE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 11, institution_student_id: "INU1601026", full_name: "DANIEL BERIE TAREKEGN", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 12, institution_student_id: "INU1601071", full_name: "DEREJE GETACHEW AYALEW", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 13, institution_student_id: "INU1702047", full_name: "ELIAS HIMANOT MENGIST", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 14, institution_student_id: "INU1601118", full_name: "EMEBET MELESE MOLLA", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 15, institution_student_id: "INU1601150", full_name: "ESUBALEW AGEDEW AGAJE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 16, institution_student_id: "INU1601187", full_name: "FIKADU WASIE ABEBE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 17, institution_student_id: "INU1702046", full_name: "Getent Dessie Chekol", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 18, institution_student_id: "INU1601871", full_name: "GIRMAW BELAYNEH MULUALEM", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 19, institution_student_id: "INU1601269", full_name: "HABITAMU BELAY KEBEDE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 20, institution_student_id: "INU1601305", full_name: "HANNA YENEW TSEDALU", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 21, institution_student_id: "INU1601478", full_name: "MOLLA TESSEMA KASSAHUN", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 22, institution_student_id: "INU1601498", full_name: "MULUSEW LAKE TEMESGEN", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 23, institution_student_id: "INU1601525", full_name: "NIGUSSIE BIRHAN ALEBEL", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 24, institution_student_id: "INU1601572", full_name: "SEWASEW ASSEFA WOLDE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 25, institution_student_id: "INU1601587", full_name: "SIMR NEGA AKANAW", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 26, institution_student_id: "INU1601595", full_name: "SNEWERK YASAB MEKONEN", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 27, institution_student_id: "INU1601617", full_name: "TAYE YESHIWAS DAGNE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 28, institution_student_id: "INU1601915", full_name: "TIRUDIL TADDESE KEBEDE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 29, institution_student_id: "INU1601692", full_name: "TSION ABEL LULU", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 30, institution_student_id: "INU1601731", full_name: "YALEMTSEHAY ABEBE DEMEKE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 31, institution_student_id: "INU1601921", full_name: "YESHALEM WORKNEH TEFERA", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 32, institution_student_id: "INU1601776", full_name: "YIBELTAL MELKAMU WUBALE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 33, institution_student_id: "INU1601783", full_name: "YIGERMAL ALEMU MELESE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 34, institution_student_id: "INU1601797", full_name: "YIRGALEM AGALU KASSIE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 35, institution_student_id: "INU1601802", full_name: "YITAYAL MELAK MELESE", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 36, institution_student_id: "INU1601810", full_name: "YOHANNIS MELKAMU BELAY", year_of_study: 2, semester: 2, department: "Information Technology" },
      { student_id: 37, institution_student_id: "INU1601856", full_name: "ZEWUDU DERSOLIGN GUADIE", year_of_study: 2, semester: 2, department: "Information Technology" },
    ];
    const baseList = Array.isArray(students) && students.length > 0 ? students : itStudents;
    const filtered = baseList.filter((s) => {
      const sDept = String(s?.department || "").trim().toLowerCase();
      if (!sDept) return true;
      if (sDept.includes("haymanot") || sDept === "head100") return false;
      return headDept ? isSameDepartment(s.department) : true;
    });
    const sourceList = filtered.length > 0 ? filtered : itStudents;
    return sourceList.map((s, idx) => ({
      ...s,
      student_id: s.student_id ?? idx + 1,
      institution_student_id: s.institution_student_id || s.student_id || `INU160${String(idx + 1).padStart(4, "0")}`,
      full_name: s.full_name || s.name || "Student",
      year_of_study: Number(s.year_of_study || 2),
      semester: Number(s.semester || 2),
      department: s.department || headDept || "Information Technology",
    }));
  }, [students, headDept, staffUser]);

  const filteredHeadStudents = useMemo(() => {
    return deptStudents.filter((s) => {
      const yrOk =
        headYearFilter === "ALL" || String(s?.year_of_study || "1") === String(headYearFilter);
      const semOk =
        headSemFilter === "ALL" || String(s?.semester || "1") === String(headSemFilter);
      return yrOk && semOk;
    });
  }, [deptStudents, headYearFilter, headSemFilter]);

  const groupedStudentGrades = useMemo(() => {
    const list = Array.isArray(headGrades) ? headGrades : [];
    const map = new Map();
    for (const g of list) {
      if (headDept && g?.department && !isSameDepartment(g.department)) continue;
      const key = g.student_id || g.institution_student_id || g.full_name;
      if (!map.has(key)) {
        map.set(key, {
          student_id: g.student_id,
          institution_student_id: g.institution_student_id || "",
          full_name: g.full_name || g.student_name || "Student",
          courses: [],
        });
      }
      map.get(key).courses.push(g);
    }
    return Array.from(map.values());
  }, [headGrades, headDept]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await headFetch(`${API_BASE}/staff/profile`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({
          full_name: profileName,
          ...(profilePassword ? { password: profilePassword } : {}),
        }),
      });
      setProfilePassword("");
      showNotice(isAm ? "መገለጫ ተቀይሯል።" : "Profile updated.", "success");
      if (typeof onRefresh === "function") onRefresh();
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRegisterStudent = async (e) => {
    e.preventDefault();
    setRegisteringStudent(true);
    try {
      await headFetch(`${API_BASE}/students`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          institution_student_id: studentIdInput.trim(),
          full_name: studentNameInput.trim(),
          department: headDept || "Information Technology",
          year_of_study: Number(studentYearInput || 1),
          semester: Number(studentSemInput || 1),
          ...(studentPassInput ? { password: studentPassInput } : {}),
        }),
      });
      setStudentIdInput("");
      setStudentNameInput("");
      setStudentPassInput("");
      await loadHeadData();
      if (typeof onRefresh === "function") onRefresh();
      showNotice(isAm ? "ተማሪ በትክክል ተመዝግቧል።" : "Student registered successfully.", "success");
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setRegisteringStudent(false);
    }
  };

  const handleRegisterTeacher = async (e) => {
    e.preventDefault();
    setRegisteringTeacher(true);
    try {
      await headFetch(`${API_BASE}/staff/teachers`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          staff_code: teacherCodeInput.trim(),
          full_name: teacherNameInput.trim(),
          department: headDept || teacherDeptInput.trim(),
          password: teacherPassInput,
        }),
      });
      setTeacherCodeInput("");
      setTeacherNameInput("");
      setTeacherPassInput("");
      await loadHeadData();
      if (typeof onRefresh === "function") onRefresh();
      showNotice(isAm ? "መምህር በትክክል ተመዝግቧል።" : "Teacher registered successfully.", "success");
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setRegisteringTeacher(false);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    setAddingCourse(true);
    try {
      await headFetch(`${API_BASE}/courses`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          code: code.trim(),
          title: title.trim(),
          credit_hours: Number(creditHours || 3),
          year_of_study: Number(yearOfStudy || 1),
          semester: Number(courseSemester || 1),
          department: headDept || "Information Technology",
          assigned_teacher_code: courseTeacherCode || undefined,
          is_common: false,
        }),
      });
      setCode("");
      setTitle("");
      setCourseTeacherCode("");
      if (typeof onRefresh === "function") onRefresh();
      showNotice(isAm ? "ኮርስ ተመዝግቦ ለመምህር ተመድቧል።" : "Course registered and assigned.", "success");
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setAddingCourse(false);
    }
  };

  const toggleStudentSelection = (studentId) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = filteredHeadStudents.map((s) => s.student_id);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedStudentIds.includes(id));
    if (allSelected) {
      setSelectedStudentIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleSendStudentsToTeacher = async (e) => {
    e.preventDefault();
    if (selectedStudentIds.length === 0) {
      showNotice(
        isAm ? "እባክዎ መጀመሪያ ተማሪዎችን ይምረጡ።" : "Please select at least one student.",
        "error"
      );
      return;
    }
    setSendingBatch(true);
    try {
      await headFetch(`${API_BASE}/head/student-batches`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          teacher_full_name: teacherFullName,
          teacher_code: teacherCode,
          batch_code: batchCode.trim(),
          course_id: assignCourseId || undefined,
          student_ids: selectedStudentIds,
          department: headDept || undefined,
        }),
      });
      setSelectedStudentIds([]);
      await loadHeadData();
      showNotice(
        isAm ? "የሴሚስተር ተማሪዎች ለመምህር ተልከዋል።" : "Student batch sent to teacher.",
        "success"
      );
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setSendingBatch(false);
    }
  };

  const handleSubmitAllGradesAtOnceToRegistrar = async (studentId = null) => {
    setSubmittingGrades(true);
    try {
      await headFetch(`${API_BASE}/head/grades/submit-to-registrar`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          ...(studentId ? { student_id: studentId } : { all: true }),
          department: headDept || undefined,
        }),
      });
      await loadHeadData();
      showNotice(
        isAm ? "ውጤቶች ወደ Registrar ተልከዋል።" : "Grades submitted to Registrar.",
        "success"
      );
    } catch (err) {
      showNotice(err.message, "error");
    } finally {
      setSubmittingGrades(false);
    }
  };

  return (
    <div style={pageWrapStyle}>
      {/* Department Head Profile & Header */}
      <div style={cardStyle}>
        <div style={headerRowStyle}>
          <div style={{ minWidth: 0 }}>
            <span style={roleBadgeStyle}>
              {isAm ? "የትምህርት ክፍል ኃላፊ" : "DEPARTMENT HEAD"}
            </span>
            <h2 style={titleStyle}>
              {headDept || (isAm ? "የትምህርት ክፍል" : "Department")}
            </h2>
            <div style={mutedStyle}>
              {staffUser?.full_name || ""} {staffUser?.staff_code ? `(${staffUser.staff_code})` : ""}
            </div>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} style={inlineFormGrid}>
          <div style={{ minWidth: 0 }}>
            <label style={labelStyle}>{isAm ? "ሙሉ ስም" : "Full Name"}</label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <label style={labelStyle}>{isAm ? "አዲስ የይለፍ ቃል (አማራጭ)" : "New Password (Optional)"}</label>
            <input
              type="password"
              value={profilePassword}
              onChange={(e) => setProfilePassword(e.target.value)}
              placeholder="••••••••"
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <button type="submit" disabled={savingProfile} style={darkBtn}>
              {savingProfile ? "Saving..." : isAm ? "መገለጫ አድስ" : "Update Profile"}
            </button>
          </div>
        </form>

        {notice && (
          <div
            style={{
              ...infoBoxStyle,
              borderColor:
                noticeType === "error"
                  ? "#ef4444"
                  : noticeType === "success"
                  ? "#22c55e"
                  : "#38bdf8",
              color:
                noticeType === "error"
                  ? "#fca5a5"
                  : noticeType === "success"
                  ? "#86efac"
                  : "#e2e8f0",
            }}
          >
            {notice}
          </div>
        )}
      </div>

      {/* 5 Core Action Buttons Only */}
      <div style={actionBarStyle}>
        <button
          type="button"
          onClick={() =>
            setActiveHeadAction((cur) => (cur === "student_register" ? null : "student_register"))
          }
          style={activeHeadAction === "student_register" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ተማሪ መዝግብ" : "Student Register"}
        </button>

        <button
          type="button"
          onClick={() =>
            setActiveHeadAction((cur) => (cur === "teacher_register" ? null : "teacher_register"))
          }
          style={activeHeadAction === "teacher_register" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "መምህር መዝግብ" : "Teacher Register"}
        </button>

        <button
          type="button"
          onClick={() =>
            setActiveHeadAction((cur) => (cur === "course_register" ? null : "course_register"))
          }
          style={activeHeadAction === "course_register" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ኮርስ መዝግብ" : "Course Register"}
        </button>

        <button
          type="button"
          onClick={() =>
            setActiveHeadAction((cur) => (cur === "assign_send" ? null : "assign_send"))
          }
          style={activeHeadAction === "assign_send" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ኮርስ መድብ & ተማሪ ላክ" : "Course Assign & Student Send"}
        </button>

        <button
          type="button"
          onClick={() =>
            setActiveHeadAction((cur) => (cur === "grade_send" ? null : "grade_send"))
          }
          style={activeHeadAction === "grade_send" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ውጤት ላክ" : "Grade Send"}
        </button>
      </div>

      {/* 1. Student Register */}
      {activeHeadAction === "student_register" && (
        <div style={cardStyle}>
          <h5 style={sectionHeading}>
            {isAm ? "የትምህርት ክፍሉን ተማሪ መመዝገብ" : "Register Department Student"}
          </h5>
          <form onSubmit={handleRegisterStudent} style={{ ...grid5, marginTop: 12 }}>
            <input
              type="text"
              placeholder="Student ID (e.g. INU1800101)"
              value={studentIdInput}
              onChange={(e) => setStudentIdInput(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="text"
              placeholder="Student Full Name"
              value={studentNameInput}
              onChange={(e) => setStudentNameInput(e.target.value)}
              style={inputStyle}
              required
            />
            <select
              value={studentYearInput}
              onChange={(e) => setStudentYearInput(e.target.value)}
              style={inputStyle}
            >
              <option value="1">Year 1</option>
              <option value="2">Year 2</option>
              <option value="3">Year 3</option>
              <option value="4">Year 4</option>
              <option value="5">Year 5</option>
            </select>
            <select
              value={studentSemInput}
              onChange={(e) => setStudentSemInput(e.target.value)}
              style={inputStyle}
            >
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
            <input
              type="password"
              placeholder="Password (Optional)"
              value={studentPassInput}
              onChange={(e) => setStudentPassInput(e.target.value)}
              style={inputStyle}
            />
            <button type="submit" disabled={registeringStudent} style={primaryBlueBtn}>
              {registeringStudent ? "Saving..." : isAm ? "ተማሪ መዝግብ" : "Register Student"}
            </button>
          </form>

          <div style={{ overflowX: "auto", marginTop: 16 }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Student ID</th>
                  <th style={thStyle}>Full Name</th>
                  <th style={thStyle}>Year / Sem</th>
                </tr>
              </thead>
              <tbody>
                {deptStudents.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                      {isAm ? "ምንም ተማሪ አልተገኘም።" : "No students found."}
                    </td>
                  </tr>
                ) : (
                  deptStudents.map((s, i) => (
                    <tr key={s.student_id || s.institution_student_id || i}>
                      <td style={tdStyle}>{s.institution_student_id}</td>
                      <td style={tdStyle}>{s.full_name}</td>
                      <td style={tdStyle}>
                        Y{s.year_of_study || 1} / S{s.semester || 1}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Teacher Register */}
      {activeHeadAction === "teacher_register" && (
        <div style={cardStyle}>
          <h5 style={sectionHeading}>
            {isAm ? "የትምህርት ክፍሉን መምህራን መመዝገብ" : "Register Department Teachers"}
          </h5>
          <form onSubmit={handleRegisterTeacher} style={{ ...grid5, marginTop: 12 }}>
            <input
              type="text"
              placeholder="Code (e.g. teach101)"
              value={teacherCodeInput}
              onChange={(e) => setTeacherCodeInput(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="text"
              placeholder="Teacher Full Name"
              value={teacherNameInput}
              onChange={(e) => setTeacherNameInput(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="text"
              value={headDept || teacherDeptInput}
              readOnly={Boolean(headDept)}
              onChange={(e) => setTeacherDeptInput(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={teacherPassInput}
              onChange={(e) => setTeacherPassInput(e.target.value)}
              style={inputStyle}
              required
            />
            <button type="submit" disabled={registeringTeacher} style={primaryBlueBtn}>
              {registeringTeacher ? "Saving..." : isAm ? "መምህር መዝግብ" : "Register Teacher"}
            </button>
          </form>

          <div style={{ overflowX: "auto", marginTop: 16 }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Staff Code</th>
                  <th style={thStyle}>Full Name</th>
                  <th style={thStyle}>Department</th>
                </tr>
              </thead>
              <tbody>
                {teachers.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                      {isAm ? "ምንም መምህር አልተመዘገበም።" : "No teachers registered yet."}
                    </td>
                  </tr>
                ) : (
                  teachers.map((t, i) => (
                    <tr key={t.staff_code || i}>
                      <td style={tdStyle}>{t.staff_code}</td>
                      <td style={tdStyle}>{t.full_name}</td>
                      <td style={tdStyle}>{t.department || headDept}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Course Register (1-to-1 Teacher Assignment) */}
      {activeHeadAction === "course_register" && (
        <div style={cardStyle}>
          <h5 style={sectionHeading}>
            {isAm
              ? "ኮርስ ጨምር እና ለአንድ መምህር ብቻ (1-to-1) መድብ"
              : "Add Course & Assign 1-to-1 to a Teacher (Non-Common)"}
          </h5>
          <div style={mutedStyle}>
            {isAm
              ? "እያንዳንዱ የትምህርት ክፍል ኮርስ ለአንድ መምህር (1-to-1) ይመደባል።"
              : "Each department course is assigned 1-to-1 to a single teacher."}
          </div>

          <form onSubmit={handleAddCourse} style={{ ...grid6, marginTop: 14 }}>
            <input
              type="text"
              placeholder="Code (e.g. IT301)"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="text"
              placeholder="Course Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="number"
              min="1"
              max="10"
              value={creditHours}
              onChange={(e) => setCreditHours(e.target.value)}
              style={inputStyle}
            />
            <div style={{ display: "flex", gap: 6 }}>
              <select
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
                style={inputStyle}
              >
                <option value="1">Y1</option>
                <option value="2">Y2</option>
                <option value="3">Y3</option>
                <option value="4">Y4</option>
                <option value="5">Y5</option>
              </select>
              <select
                value={courseSemester}
                onChange={(e) => setCourseSemester(e.target.value)}
                style={inputStyle}
              >
                <option value="1">S1</option>
                <option value="2">S2</option>
              </select>
            </div>
            <select
              value={courseTeacherCode}
              onChange={(e) => setCourseTeacherCode(e.target.value)}
              style={inputStyle}
            >
              <option value="">-- Teacher (1-to-1) --</option>
              {teachers.map((t) => (
                <option key={t.staff_code} value={t.staff_code}>
                  {t.full_name} ({t.staff_code})
                </option>
              ))}
            </select>
            <button type="submit" disabled={addingCourse} style={primaryBlueBtn}>
              {addingCourse ? "Saving..." : isAm ? "ኮርስ መዝግብ" : "Add Course"}
            </button>
          </form>

          <div style={{ overflowX: "auto", marginTop: 16 }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Code</th>
                  <th style={thStyle}>Title</th>
                  <th style={thStyle}>Year / Sem</th>
                  <th style={thStyle}>Assigned Teacher</th>
                </tr>
              </thead>
              <tbody>
                {deptCourses.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                      {isAm ? "ምንም ኮርስ አልተገኘም።" : "No department courses found."}
                    </td>
                  </tr>
                ) : (
                  deptCourses.map((c, idx) => (
                    <tr key={c.course_id || c.code || idx}>
                      <td style={tdStyle}>{c.code}</td>
                      <td style={tdStyle}>{c.title}</td>
                      <td style={tdStyle}>
                        Y{c.year_of_study || 1} / S{c.semester || 1}
                      </td>
                      <td style={tdStyle}>
                        {c.assigned_teacher_name || c.assigned_teacher_code || "Unassigned"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Course Assign & Student Send */}
      {activeHeadAction === "assign_send" && (
        <div style={cardStyle}>
          <div style={headerRowStyle}>
            <div style={{ minWidth: 0 }}>
              <h5 style={sectionHeading}>
                {isAm
                  ? "የእያንዳንዱን ሴሚስተር ተማሪ (Batch) ለእያንዳንዱ መምህር በተናጠል መላክ"
                  : "Send Each Semester's Students (Batch) to Each Teacher Separately"}
              </h5>
              <div style={mutedStyle}>
                {isAm
                  ? "መምህራን ለእነሱ የተመደበውን የሴሚስተር ተማሪ Batch ብቻ ያያሉ።"
                  : "Teachers only see the student batch assigned to them."}
              </div>
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => setHeadYearFilter("ALL")}
                style={filterBtn(headYearFilter === "ALL")}
              >
                All Years ({deptStudents.length})
              </button>
              {[1, 2, 3, 4, 5].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setHeadYearFilter(String(yr))}
                  style={filterBtn(String(headYearFilter) === String(yr))}
                >
                  Year {yr}
                </button>
              ))}
              {["ALL", "1", "2"].map((sem) => (
                <button
                  key={`sem-${sem}`}
                  type="button"
                  onClick={() => {
                    setHeadSemFilter(sem);
                    if (sem !== "ALL") setBatchCode(`SEM${sem}-BATCH-1`);
                  }}
                  style={filterBtn(String(headSemFilter) === sem)}
                >
                  {sem === "ALL" ? "All Sem" : `Sem ${sem}`}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSendStudentsToTeacher} style={{ ...subBoxStyle, ...grid4, marginTop: 14 }}>
            {teachers.length > 0 ? (
              <select
                value={teacherFullName}
                onChange={(e) => {
                  const val = e.target.value;
                  setTeacherFullName(val);
                  const found = teachers.find((t) => t.full_name === val);
                  setTeacherCode(found?.staff_code || "");
                }}
                style={inputStyle}
                required
              >
                {teachers.map((t) => (
                  <option key={t.staff_code} value={t.full_name}>
                    {t.full_name} ({t.staff_code})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Teacher Full Name"
                value={teacherFullName}
                onChange={(e) => setTeacherFullName(e.target.value)}
                style={inputStyle}
                required
              />
            )}

            <input
              type="text"
              placeholder="Semester Batch Code"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              style={inputStyle}
              required
            />

            <select
              value={assignCourseId}
              onChange={(e) => setAssignCourseId(e.target.value)}
              style={inputStyle}
            >
              <option value="">-- Select Assigned Course --</option>
              {deptCourses.map((c) => (
                <option key={c.course_id || c.code} value={c.course_id || c.code}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>

            <button type="submit" disabled={sendingBatch} style={greenBtn}>
              {sendingBatch ? "Sending..." : isAm ? "Batch ለመምህር ላክ" : "Send Batch"}
            </button>
          </form>

          <div style={{ overflowX: "auto", maxHeight: 280, overflowY: "auto", marginTop: 12 }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>
                    <input
                      type="checkbox"
                      checked={
                        filteredHeadStudents.length > 0 &&
                        filteredHeadStudents.every((s) => selectedStudentIds.includes(s.student_id))
                      }
                      onChange={toggleSelectAllVisible}
                    />
                  </th>
                  <th style={thStyle}>Student ID</th>
                  <th style={thStyle}>Full Name</th>
                  <th style={thStyle}>Year / Sem</th>
                </tr>
              </thead>
              <tbody>
                {filteredHeadStudents.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                      No students found for selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredHeadStudents.map((s, idx) => (
                    <tr key={s.student_id || s.institution_student_id || idx}>
                      <td style={tdStyle}>
                        <input
                          type="checkbox"
                          checked={selectedStudentIds.includes(s.student_id)}
                          onChange={() => toggleStudentSelection(s.student_id)}
                        />
                      </td>
                      <td style={tdStyle}>{s.institution_student_id}</td>
                      <td style={tdStyle}>{s.full_name}</td>
                      <td style={tdStyle}>
                        Year {s.year_of_study || 1} / Sem {s.semester || 1}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ ...mutedStyle, marginTop: 8 }}>
            Selected: {selectedStudentIds.length} • Sent semester batches: {assignments.length}
          </div>
        </div>
      )}

      {/* 5. Grade Send */}
      {activeHeadAction === "grade_send" && (
        <div style={cardStyle}>
          <div style={headerRowStyle}>
            <div style={{ minWidth: 0 }}>
              <h5 style={sectionHeading}>
                {isAm
                  ? "የእያንዳንዱን ተማሪ ሁሉንም የኮርስ ውጤቶች በአንድ ጊዜ ወደ Registrar መላክ"
                  : "Submit Each Student's All Course Grades at a Time to Registrar"}
              </h5>
              <div style={mutedStyle}>
                {isAm
                  ? "የእያንዳንዱ ተማሪ የኮርስ ውጤቶች በአንድ ጊዜ ወደ Registrar ይላካሉ።"
                  : "All course grades for each student are grouped and sent together to Registrar."}
              </div>
            </div>
            <button
              type="button"
              disabled={submittingGrades}
              onClick={() => handleSubmitAllGradesAtOnceToRegistrar(null)}
              style={darkBtn}
            >
              {submittingGrades
                ? "Submitting..."
                : isAm
                ? "የሁሉንም ተማሪዎች ሁሉንም ኮርስ ውጤት በአንድ ጊዜ ላክ"
                : "Submit All Students' All Courses to Registrar"}
            </button>
          </div>

          <div style={{ overflowX: "auto", marginTop: 14 }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Student</th>
                  <th style={thStyle}>All Courses & Scores</th>
                  <th style={thStyle}>Registrar Status</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {groupedStudentGrades.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                      No grades submitted by teachers yet.
                    </td>
                  </tr>
                ) : (
                  groupedStudentGrades.map((st, sIdx) => {
                    const allForwarded =
                      Array.isArray(st.courses) &&
                      st.courses.length > 0 &&
                      st.courses.every((c) => Number(c.forwarded_to_registrar) === 1);
                    return (
                      <tr key={st.student_id || st.institution_student_id || sIdx}>
                        <td style={tdStyle}>
                          <strong>{st.full_name}</strong>
                          <div style={{ fontSize: 12, color: "#94a3b8" }}>
                            {st.institution_student_id}
                          </div>
                        </td>
                        <td style={tdStyle}>
                          {(st.courses || []).map((c, idx) => (
                            <div key={c.grade_id || idx}>
                              {c.code}: <strong>{c.score}</strong> ({c.grade})
                            </div>
                          ))}
                        </td>
                        <td style={tdStyle}>
                          {allForwarded ? "Sent to Registrar" : "Ready to Send"}
                        </td>
                        <td style={tdStyle}>
                          <button
                            type="button"
                            disabled={submittingGrades}
                            onClick={() => handleSubmitAllGradesAtOnceToRegistrar(st.student_id)}
                            style={primaryBlueBtn}
                          >
                            {isAm ? "ሁሉንም ውጤት ላክ" : "Send All Courses"}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

const baseTextSafe = {
  wordBreak: "normal",
  overflowWrap: "break-word",
  minWidth: 0,
};

const pageWrapStyle = {
  maxWidth: 1160,
  margin: "0 auto",
  padding: "8px 0 40px",
  color: "#f8fafc",
  ...baseTextSafe,
};

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: "18px 16px",
  marginBottom: 18,
  ...baseTextSafe,
};

const actionBarStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 14,
  marginBottom: 18,
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
  gap: 10,
  ...baseTextSafe,
};

const subBoxStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 12,
  padding: 12,
  marginTop: 12,
  ...baseTextSafe,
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
  ...baseTextSafe,
};

const roleBadgeStyle = {
  display: "inline-block",
  background: "#eab308",
  color: "#051324",
  padding: "4px 10px",
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 0.3,
  whiteSpace: "nowrap",
};

const titleStyle = {
  margin: "8px 0 4px",
  fontSize: "clamp(18px, 3vw, 24px)",
  fontWeight: 800,
  color: "#fff",
  ...baseTextSafe,
};

const sectionHeading = {
  margin: "0 0 4px",
  fontSize: "clamp(15px, 2.2vw, 17px)",
  fontWeight: 700,
  color: "#facc15",
  ...baseTextSafe,
};

const mutedStyle = {
  fontSize: 13,
  color: "#94a3b8",
  ...baseTextSafe,
};

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#cbd5e1",
  marginBottom: 5,
  ...baseTextSafe,
};

const inputStyle = {
  width: "100%",
  minWidth: 0,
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
  ...baseTextSafe,
};

const inlineFormGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: 12,
  marginTop: 16,
  paddingTop: 16,
  borderTop: "1px solid #17355c",
};

const grid4 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(165px, 1fr))",
  gap: 10,
};

const grid5 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))",
  gap: 10,
};

const grid6 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
  gap: 10,
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
};

const thStyle = {
  textAlign: "left",
  padding: "10px 12px",
  borderBottom: "1px solid #1e3a5f",
  color: "#93c5fd",
  fontWeight: 700,
  background: "#07182e",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "10px 12px",
  borderBottom: "1px solid #132946",
  color: "#e2e8f0",
  ...baseTextSafe,
};

const baseBtn = {
  padding: "9px 14px",
  borderRadius: 10,
  border: "none",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
  minWidth: 0,
  ...baseTextSafe,
};

const primaryBlueBtn = {
  ...baseBtn,
  background: "#2563eb",
  color: "#fff",
};

const secondaryBtn = {
  ...baseBtn,
  background: "#132946",
  color: "#e2e8f0",
  border: "1px solid #284b7a",
};

const darkBtn = {
  ...baseBtn,
  background: "#1e293b",
  color: "#f8fafc",
  border: "1px solid #334155",
};

const greenBtn = {
  ...baseBtn,
  background: "#16a34a",
  color: "#fff",
};

const filterBtn = (active) => ({
  padding: "6px 11px",
  borderRadius: 8,
  border: active ? "1px solid #38bdf8" : "1px solid #1e3a5f",
  background: active ? "#0284c7" : "#061529",
  color: "#fff",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
  whiteSpace: "nowrap",
});
