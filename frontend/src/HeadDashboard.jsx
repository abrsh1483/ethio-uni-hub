import { useEffect, useState } from "react";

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

export default function HeadDashboard({
  staffUser,
  courses = [],
  registrations = [],
  freshmen = [],
  lang = "am",
  onAddFreshman,
  onRefresh,
}) {
  const isAm = lang === "am";
  const token = getStoredToken();
  const headDept = String(staffUser?.department || "").trim();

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

  // Profile state
  const [profileName, setProfileName] = useState(staffUser?.full_name || "");
  const [profilePassword, setProfilePassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Register Teachers state
  const [teacherCodeInput, setTeacherCodeInput] = useState("");
  const [teacherNameInput, setTeacherNameInput] = useState("");
  const [teacherDeptInput, setTeacherDeptInput] = useState(
    staffUser?.department || "Information Technology"
  );
  const [teacherPassInput, setTeacherPassInput] = useState("");
  const [registeringTeacher, setRegisteringTeacher] = useState(false);
  const [activeHeadAction, setActiveHeadAction] = useState(null);

  // Course creation state (1-to-1 course to teacher, excluding common courses)
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [creditHours, setCreditHours] = useState("3");
  const [yearOfStudy, setYearOfStudy] = useState("1");
  const [courseSemester, setCourseSemester] = useState("1");
  const [courseTeacherCode, setCourseTeacherCode] = useState("");
  const [addingCourse, setAddingCourse] = useState(false);

  // 1-to-1 reassign state for existing non-common course
  const [reassignCourseId, setReassignCourseId] = useState("");
  const [reassignTeacherCode, setReassignTeacherCode] = useState("");

  // Freshman & Cost Sharing state
  const [freshId, setFreshId] = useState("");
  const [freshName, setFreshName] = useState("");
  const [freshSex, setFreshSex] = useState("Male");
  const [freshNationality, setFreshNationality] = useState("Ethiopian");
  const [freshDob, setFreshDob] = useState("");
  const [freshMotherName, setFreshMotherName] = useState("");
  const [freshRegion, setFreshRegion] = useState("Amhara");
  const [freshZone, setFreshZone] = useState("");
  const [freshWereda, setFreshWereda] = useState("");
  const [freshKebele, setFreshKebele] = useState("");
  const [freshCity, setFreshCity] = useState("");
  const [freshPhone, setFreshPhone] = useState("");
  const [freshPrepSchool, setFreshPrepSchool] = useState("");
  const [freshPrepDateCompleted, setFreshPrepDateCompleted] = useState("");
  const [freshUniversity, setFreshUniversity] = useState("Injibara University");
  const [freshCollege, setFreshCollege] = useState("Engineering and Technology");
  const [freshDept, setFreshDept] = useState(staffUser?.department || "Information Technology");
  const [freshEntranceYear, setFreshEntranceYear] = useState("2016");
  const [freshYear, setFreshYear] = useState("1");
  const [freshSemester, setFreshSemester] = useState("1");
  const [freshServiceMode, setFreshServiceMode] = useState("In kind");
  const [freshServiceType, setFreshServiceType] = useState("Food and Boarding");
  const [freshTuitionCost, setFreshTuitionCost] = useState("135.00");
  const [freshFoodCost, setFreshFoodCost] = useState("7980.00");
  const [freshBoardingCost, setFreshBoardingCost] = useState("300.00");
  const [freshMedicalCost, setFreshMedicalCost] = useState("50.00");
  const [registeredFreshmenList, setRegisteredFreshmenList] = useState([]);

  // Students & Semester Batch assignment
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

  // Grades from teachers -> submit each student's all course grades at a time to Registrar
  const [headGrades, setHeadGrades] = useState([]);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("info");

  const headFetch = async (url, opts = {}) => {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : null;
    try {
      return await headFetch(url, {
        ...opts,
        ...(ctrl ? { signal: ctrl.signal } : {}),
      });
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
      setFreshDept(staffUser.department);
    }
  }, [staffUser]);

  async function loadHeadExtras() {
    const activeToken = getStoredToken();
    if (!activeToken) return;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${activeToken}`,
    };

    try {
      const [stRes, auRes, asRes, grRes] = await Promise.allSettled([
        fetch(`${API_BASE}/staff/students`, { headers }),
        fetch(`${API_BASE}/staff/authorities`, { headers }),
        fetch(`${API_BASE}/head/teacher-assignments`, { headers }),
        fetch(`${API_BASE}/staff/grades`, { headers }),
      ]);

      if (stRes.status === "fulfilled" && stRes.value.ok) {
        const stList = await stRes.value.json().catch(() => []);
        const arr = Array.isArray(stList) ? stList : [];
        setStudents(arr.filter((s) => isSameDepartment(s.department)));
      }

      if (auRes.status === "fulfilled" && auRes.value.ok) {
        const authList = await auRes.value.json().catch(() => []);
        const list = Array.isArray(authList) ? authList : [];
        const scopedTeachers = list.filter(
          (a) =>
            String(a.role || "").toLowerCase() === "teacher" &&
            isSameDepartment(a.department) &&
            String(a.created_by_staff_code || "").toLowerCase() ===
              String(staffUser?.staff_code || "").toLowerCase()
        );
        setAuthorities(scopedTeachers);
        if (scopedTeachers.length > 0 && !teacherFullName) {
          setTeacherFullName(scopedTeachers[0].full_name);
          setTeacherCode(scopedTeachers[0].staff_code);
        }
      }

      if (asRes.status === "fulfilled" && asRes.value.ok) {
        const asList = await asRes.value.json().catch(() => []);
        setAssignments(Array.isArray(asList) ? asList : []);
      }

      if (grRes.status === "fulfilled" && grRes.value.ok) {
        const grList = await grRes.value.json().catch(() => []);
        const arr = Array.isArray(grList) ? grList : [];
        setHeadGrades(arr.filter((g) => !g.department || isSameDepartment(g.department)));
      }
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadHeadExtras();
  }, [token, registrations.length]);

  const teachers = authorities.filter((a) => String(a.role || "").toLowerCase() === "teacher");
  const safeCourses = Array.isArray(courses) ? courses : [];
  const deptCourses = safeCourses.filter(
    (c) => !isCommonCourse(c) && (!c.department || isSameDepartment(c.department))
  );
  const assignedTeacherCodesForCourses = new Set(
    deptCourses
      .map((c) => String(c.assigned_teacher_code || "").trim().toLowerCase())
      .filter(Boolean)
  );

  const totalCostSharing = (
    Number(freshTuitionCost || 0) +
    Number(freshFoodCost || 0) +
    Number(freshBoardingCost || 0) +
    Number(freshMedicalCost || 0)
  ).toFixed(2);

  const handleRegisterTeacher = async (e) => {
    e.preventDefault();
    if (!teacherCodeInput.trim() || !teacherNameInput.trim() || !teacherPassInput.trim()) return;
    setRegisteringTeacher(true);
    setNotice("");
    try {
      const res = await headFetch(`${API_BASE}/staff/register-authority`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          staff_code: teacherCodeInput.trim(),
          full_name: teacherNameInput.trim(),
          department: headDept || teacherDeptInput.trim(),
          password: teacherPassInput.trim(),
          role: "teacher",
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNoticeType("danger");
        setNotice(data.error || "Failed to register teacher.");
        return;
      }
      setTeacherFullName(teacherNameInput.trim());
      setTeacherCode(teacherCodeInput.trim());
      setTeacherCodeInput("");
      setTeacherNameInput("");
      setTeacherPassInput("");
      setNoticeType("success");
      setNotice(data.message || "Teacher registered!");
      await loadHeadExtras();
      if (onRefresh) await onRefresh();
    } catch (err) {
      setNoticeType("danger");
      setNotice((err && err.message) || "Failed to register teacher.");
    } finally {
      setRegisteringTeacher(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profileName.trim() && !profilePassword.trim()) return;
    setSavingProfile(true);
    setNotice("");
    try {
      const res = await headFetch(`${API_BASE}/staff/profile`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({
          full_name: profileName.trim() || staffUser?.full_name,
          ...(profilePassword.trim() ? { password: profilePassword.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNoticeType("danger");
        setNotice(data.error || "Failed to update profile.");
        return;
      }
      const updatedStaff = {
        ...(staffUser || {}),
        full_name: data.staff?.full_name || profileName.trim(),
      };
      localStorage.setItem("ethio_uni_staff", JSON.stringify(updatedStaff));
      setProfilePassword("");
      setNoticeType("success");
      setNotice(data.message || "Profile updated!");
      if (onRefresh) await onRefresh();
    } catch (err) {
      setNoticeType("danger");
      setNotice("Network error while updating profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    if (!courseTeacherCode) {
      setNoticeType("danger");
      setNotice(
        isAm
          ? "እባክዎ ለዚህ ኮርስ አንድ መምህር (1-to-1) ይምረጡ።"
          : "Please select one teacher (1-to-1) for this course."
      );
      return;
    }
    if (assignedTeacherCodesForCourses.has(courseTeacherCode.toLowerCase())) {
      setNoticeType("danger");
      setNotice(
        isAm
          ? "ይህ መምህር ቀድሞ ሌላ 1-to-1 ኮርስ ተመድቦለታል። እያንዳንዱ መምህር አንድ ኮርስ ብቻ ይይዛል።"
          : "This teacher already has a 1-to-1 course assigned (strictly 1 course per teacher)."
      );
      return;
    }

    const chosenTeacher = teachers.find(
      (t) => String(t.staff_code).toLowerCase() === courseTeacherCode.toLowerCase()
    );

    setAddingCourse(true);
    setNotice("");
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        title: title.trim(),
        credit_hours: Number(creditHours || 3),
        year_of_study: Number(yearOfStudy || 1),
        semester: Number(courseSemester || 1),
        department: headDept || "Information Technology",
        modality: "regular",
        is_common: 0,
        assigned_teacher_code: chosenTeacher?.staff_code || courseTeacherCode,
        assigned_teacher_name: chosenTeacher?.full_name || "",
      };

      const res = await headFetch(`${API_BASE}/staff/courses`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNoticeType("danger");
        setNotice(data.error || "Failed to add course.");
        return;
      }
      setCode("");
      setTitle("");
      setCourseTeacherCode("");
      setNoticeType("success");
      setNotice(
        data.message ||
          `Course ${payload.code} assigned 1-to-1 to ${chosenTeacher?.full_name || ""}!`
      );
      await loadHeadExtras();
      if (onRefresh) await onRefresh();
    } catch (err) {
      setNoticeType("danger");
      setNotice("Network error while adding course.");
    } finally {
      setAddingCourse(false);
    }
  };

  async function handleReassignCourseOneToOne(e) {
    e.preventDefault();
    if (!reassignCourseId || !reassignTeacherCode) return;
    const targetCourse = deptCourses.find((c) => String(c.course_id) === String(reassignCourseId));
    const chosenTeacher = teachers.find(
      (t) => String(t.staff_code).toLowerCase() === reassignTeacherCode.toLowerCase()
    );
    if (!targetCourse || !chosenTeacher) return;

    const alreadyUsedByOther = deptCourses.some(
      (c) =>
        String(c.course_id) !== String(reassignCourseId) &&
        String(c.assigned_teacher_code || "").toLowerCase() === reassignTeacherCode.toLowerCase()
    );
    if (alreadyUsedByOther) {
      setNoticeType("danger");
      setNotice(
        isAm
          ? "ይህ መምህር ሌላ 1-to-1 ኮርስ አለው። 1-to-1 ህግ አንድ ኮርስ ለአንድ መምህር ብቻ ይፈቅዳል።"
          : "Selected teacher already holds another 1-to-1 course."
      );
      return;
    }

    const res = await headFetch(`${API_BASE}/staff/courses/${reassignCourseId}/assign-teacher`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        assigned_teacher_code: chosenTeacher.staff_code,
        assigned_teacher_name: chosenTeacher.full_name,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setNoticeType(res.ok ? "success" : "danger");
    setNotice(data.message || data.error || "Updated 1-to-1 course assignment.");
    if (res.ok) {
      setReassignCourseId("");
      setReassignTeacherCode("");
      await loadHeadExtras();
      if (onRefresh) await onRefresh();
    }
  }

  const handleAddFresh = async (e) => {
    e.preventDefault();
    if (!freshName.trim()) return;
    setNotice("");
    const costSharingAgreement = {
      sex: freshSex,
      nationality: freshNationality,
      date_of_birth: freshDob,
      mother_full_name: freshMotherName,
      region: freshRegion,
      zone: freshZone,
      wereda: freshWereda,
      kebele: freshKebele,
      city: freshCity,
      phone: freshPhone,
      preparatory_school: freshPrepSchool,
      preparatory_date_completed: freshPrepDateCompleted,
      university: freshUniversity,
      college: freshCollege,
      department: headDept || freshDept.trim(),
      year_of_entrance: freshEntranceYear,
      year_of_study: Number(freshYear || 1),
      semester: Number(freshSemester || 1),
      service_mode: freshServiceMode,
      service_type: freshServiceType,
      costs: {
        tuition_15_percent: Number(freshTuitionCost || 0),
        food_expense: Number(freshFoodCost || 0),
        boarding_expense: Number(freshBoardingCost || 0),
        medical_service: Number(freshMedicalCost || 0),
        total_birr: Number(totalCostSharing),
      },
    };

    try {
      if (token && freshId.trim()) {
        const res = await headFetch(`${API_BASE}/head/register-freshman`, {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({
            institution_student_id: freshId.trim(),
            full_name: freshName.trim(),
            department: headDept || freshDept.trim(),
            year_of_study: Number(freshYear || 1),
            semester: Number(freshSemester || 1),
            modality: "regular",
            cost_sharing: costSharingAgreement,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setRegisteredFreshmenList((prev) => [
            {
              institution_student_id: freshId.trim(),
              full_name: freshName.trim(),
              department: headDept || freshDept.trim(),
              year: freshYear,
              semester: freshSemester,
              total_birr: totalCostSharing,
            },
            ...prev,
          ]);
          setNoticeType("success");
          setNotice(data.message || "Freshman registered!");
          setFreshId("");
          setFreshName("");
          await loadHeadExtras();
          if (onRefresh) await onRefresh();
          return;
        }
      }
      if (onAddFreshman) {
        await onAddFreshman({
          institution_student_id: freshId.trim() || undefined,
          full_name: freshName.trim(),
          department: headDept || freshDept.trim(),
          cost_sharing: costSharingAgreement,
        });
      }
    } catch (err) {
      setNoticeType("danger");
      setNotice("Error while registering freshman.");
    }
  };

  const handleForwardRegistrationsToStaffDean = async () => {
    if (!token) return;
    const res = await headFetch(`${API_BASE}/head/forward-registrations`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ department: headDept || null }),
    });
    const data = await res.json().catch(() => ({}));
    setNoticeType(res.ok ? "success" : "danger");
    setNotice(data.message || data.error || "Done");
    if (onRefresh) await onRefresh();
  };

  async function handleRegistrationStatus(regId, status) {
    if (!token) return;
    const res = await headFetch(`${API_BASE}/staff/registrations/${regId}/status`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    setNoticeType(res.ok ? "success" : "danger");
    setNotice(data.message || data.error || `Registration marked ${status}`);
    if (onRefresh) await onRefresh();
  }

  const filteredHeadStudents = students.filter((s) => {
    const matchYear =
      headYearFilter === "ALL" || String(s.year_of_study || 3) === String(headYearFilter);
    const matchSem = headSemFilter === "ALL" || String(s.semester || 1) === String(headSemFilter);
    return matchYear && matchSem;
  });

  const handleSendStudentsToTeacher = async (e) => {
    e.preventDefault();
    if (!token || !teacherFullName.trim()) return;
    setNotice("");

    const idsToSend =
      selectedStudentIds.length > 0
        ? selectedStudentIds
        : filteredHeadStudents.map((s) => s.student_id);

    const res = await headFetch(`${API_BASE}/head/assign-students-to-teacher`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        teacher_full_name: teacherFullName.trim(),
        teacher_code: teacherCode.trim(),
        batch_code: batchCode.trim() || "SEM1-BATCH-1",
        semester: headSemFilter === "ALL" ? 1 : Number(headSemFilter),
        course_id: assignCourseId || null,
        student_ids: idsToSend,
        department: headDept,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setNoticeType("danger");
      setNotice(data.error || "Failed to send semester batch to teacher.");
      return;
    }
    setNoticeType("success");
    setNotice(data.message || "Semester batch sent separately to teacher.");
    setSelectedStudentIds([]);
    await loadHeadExtras();
  };

  const handleSubmitAllGradesAtOnceToRegistrar = async (targetStudentId = null) => {
    if (!token) return;
    setNotice("");
    const res = await headFetch(`${API_BASE}/head/forward-grades-to-registrar`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        release_to_students: true,
        submit_all_courses_at_once: true,
        student_id: targetStudentId,
        department: headDept,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setNoticeType(res.ok ? "success" : "danger");
    setNotice(
      data.message ||
        data.error ||
        (isAm
          ? "የተማሪዎች ሁሉም የኮርስ ውጤቶች በአንድ ጊዜ ወደ Registrar ተልከዋል።"
          : "Submitted each student's all course grades at once to Registrar.")
    );
    await loadHeadExtras();
  };

  const gradesByStudentMap = new Map();
  headGrades.forEach((g) => {
    const key = String(g.student_id || g.institution_student_id || g.full_name);
    if (!gradesByStudentMap.has(key)) {
      gradesByStudentMap.set(key, {
        student_id: g.student_id,
        full_name: g.full_name,
        institution_student_id: g.institution_student_id,
        courses: [],
      });
    }
    gradesByStudentMap.get(key).courses.push(g);
  });
  const groupedStudentGrades = Array.from(gradesByStudentMap.values());

  const toggleStudentSelection = (id) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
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

  const safeRegistrations = Array.isArray(registrations) ? registrations : [];
  const safeFreshmen = Array.isArray(freshmen) ? freshmen : [];

  const deptRegistrations = safeRegistrations.filter(
    (r) => !r.department || isSameDepartment(r.department)
  );
  const allFreshmenRows = [...registeredFreshmenList, ...safeFreshmen].filter(
    (f) => !f.department || isSameDepartment(f.department)
  );

  return (
    <div style={pageWrapStyle}>
      <div style={cardStyle}>
        <div style={headerRowStyle}>
          <div>
            <span style={roleBadgeStyle}>
              ROLE: DEPARTMENT HEAD — DEPARTMENT COURSES, TEACHERS, BATCHES & GRADES
            </span>
            <h3 style={titleStyle}>
              {isAm ? "የዲፓርትመንት ኃላፊ ዳሽቦርድ" : "Department Head Dashboard"}
            </h3>
            <div style={mutedStyle}>
              {profileName || staffUser?.full_name} ({staffUser?.staff_code}) •{" "}
              {headDept || "Department"} • 1-to-1 Courses: {deptCourses.length} • Teachers:{" "}
              {teachers.length}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleForwardRegistrationsToStaffDean}
              style={primaryBlueBtn}
            >
              {isAm
                ? "የOnline ምዝገባን ለ Staff እና Dean ላክ"
                : "Forward Online Registrations to Staff & Dean"}
            </button>
            <button
              type="button"
              onClick={async () => {
                await loadHeadExtras();
                if (onRefresh) await onRefresh();
              }}
              style={secondaryBtn}
            >
              {isAm ? "አድስ" : "Refresh"}
            </button>
          </div>
        </div>

        <div style={infoBoxStyle}>
          {isAm
            ? "የዲፓርትመንት ኃላፊ ሚና፦ መምህራንን ይመዘግባል፣ ኮርሶችን 1-to-1 ይመድባል፣ የተማሪ ባቾችን በሴሚስተር ለመምህር ይልካል፣ እና የተማሪዎችን ውጤቶች ወደ Registrar ይልካል። የጋራ (Common) ኮርሶች በሬጅስትራር ይመደባሉ።"
            : "Department Head Scope: Registers teachers, assigns courses 1-to-1, sends semester student batches to teachers, and forwards student grades to Registrar. Common courses are handled by Registrar."}
        </div>

        {notice && (
          <div style={noticeType === "danger" ? dangerBanner : successBanner}>{notice}</div>
        )}

        <form onSubmit={handleUpdateProfile} style={inlineFormGrid}>
          <div>
            <label style={labelStyle}>
              {isAm ? "የኃላፊ ሙሉ ስም ቀይር" : "Edit Full Name"}
            </label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>
              {isAm ? "አዲስ የይለፍ ቃል" : "New Password (Optional)"}
            </label>
            <input
              type="password"
              value={profilePassword}
              onChange={(e) => setProfilePassword(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <button type="submit" disabled={savingProfile} style={darkBtn}>
              {savingProfile ? "Saving..." : isAm ? "ፕሮፋይል አድስ" : "Update Profile"}
            </button>
          </div>
        </form>
      </div>

      {/* Add Course (1-to-1 Teacher Assignment) */}
      {activeHeadAction === "student_register" && (
<div style={cardStyle}>
        <h5 style={sectionHeading}>
          {isAm
            ? "ኮርስ ጨምር እና ለአንድ መምህር ብቻ (1-to-1) መድብ"
            : "Add Course & Assign 1-to-1 to a Teacher (Non-Common)"}
        </h5>
        <div style={mutedStyle}>
          Each department course is assigned 1-to-1 to a single teacher. Common courses are assigned
          by Registrar without 1-to-1.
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
            required
          >
            <option value="">-- Teacher (1-to-1) --</option>
            {teachers.map((t) => {
              const busy = assignedTeacherCodesForCourses.has(
                String(t.staff_code).toLowerCase()
              );
              return (
                <option key={t.staff_code} value={t.staff_code} disabled={busy}>
                  {t.full_name} {busy ? "(Already 1-to-1)" : ""}
                </option>
              );
            })}
          </select>
          <button type="submit" disabled={addingCourse} style={goldBtn}>
            {addingCourse ? "Adding..." : isAm ? "ኮርስ ጨምር & መድብ" : "Add & Assign 1-to-1"}
          </button>
        </form>

        <form onSubmit={handleReassignCourseOneToOne} style={{ ...subBoxStyle, ...grid3 }}>
          <select
            value={reassignCourseId}
            onChange={(e) => setReassignCourseId(e.target.value)}
            style={inputStyle}
          >
            <option value="">-- Reassign Existing Course (1-to-1) --</option>
            {deptCourses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.code} - {c.title} ({c.assigned_teacher_name || c.assigned_teacher_code || "None"})
              </option>
            ))}
          </select>
          <select
            value={reassignTeacherCode}
            onChange={(e) => setReassignTeacherCode(e.target.value)}
            style={inputStyle}
          >
            <option value="">-- New Teacher (1-to-1) --</option>
            {teachers.map((t) => (
              <option key={t.staff_code} value={t.staff_code}>
                {t.full_name} ({t.staff_code})
              </option>
            ))}
          </select>
          <button type="submit" style={darkBtn}>
            Update 1-to-1
          </button>
        </form>

        <div style={{ overflowX: "auto", marginTop: 14 }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Code</th>
                <th style={thStyle}>Title</th>
                <th style={thStyle}>Year / Sem</th>
                <th style={thStyle}>Assigned Teacher (1-to-1)</th>
              </tr>
            </thead>
            <tbody>
              {deptCourses.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                    No department courses added yet.
                  </td>
                </tr>
              ) : (
                deptCourses.map((c) => (
                  <tr key={c.course_id}>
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

      
      

      {/* Register Teachers in Own Department */}
      
      <div style={{ ...cardStyle, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <button
          type="button"
          onClick={() => setActiveHeadAction((cur) => (cur === "student_register" ? null : "student_register"))}
          style={activeHeadAction === "student_register" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ተማሪ መዝግብ" : "Student Register"}
        </button>

        <button
          type="button"
          onClick={() => setActiveHeadAction((cur) => (cur === "teacher_register" ? null : "teacher_register"))}
          style={activeHeadAction === "teacher_register" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "መምህር መዝግብ" : "Teacher Register"}
        </button>

        <button
          type="button"
          onClick={() => setActiveHeadAction((cur) => (cur === "course_register" ? null : "course_register"))}
          style={activeHeadAction === "course_register" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ኮርስ መዝግብ" : "Course Register"}
        </button>

        <button
          type="button"
          onClick={() => setActiveHeadAction((cur) => (cur === "assign_send" ? null : "assign_send"))}
          style={activeHeadAction === "assign_send" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ኮርስ መድብ & ተማሪ ላክ" : "Course Assign & Student Send"}
        </button>

        <button
          type="button"
          onClick={() => setActiveHeadAction((cur) => (cur === "grade_send" ? null : "grade_send"))}
          style={activeHeadAction === "grade_send" ? primaryBlueBtn : secondaryBtn}
        >
          {isAm ? "ውጤት ላክ" : "Grade Send"}
        </button>
      </div>

      {activeHeadAction === "teacher_register" && (
<div style={cardStyle}>
        <h5 style={sectionHeading}>
          {isAm ? "የትምህርት ክፍሉን መምህራን መመዝገብ" : "Register Department Teachers"}
        </h5>
        <form onSubmit={handleRegisterTeacher} style={{ ...grid5, marginTop: 10 }}>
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
      </div>

      {/* Send Semester Students (Batch) to Each Teacher Separately */}
      {activeHeadAction === "assign_send" && (
<div style={cardStyle}>
        <div style={headerRowStyle}>
          <div>
            <h5 style={sectionHeading}>
              {isAm
                ? "የእያንዳንዱን ሴሚስተር ተማሪ (Batch) ለእያንዳንዱ መምህር በተናጠል መላክ"
                : "Send Each Semester's Students (Batch) to Each Teacher Separately"}
            </h5>
            <div style={mutedStyle}>
              Teachers only see the student batch assigned to them.
            </div>
          </div>
)}

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setHeadYearFilter("ALL")}
              style={filterBtn(headYearFilter === "ALL")}
            >
              All Years ({students.length})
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
            ))</div>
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
              <option key={c.course_id} value={c.course_id}>
                {c.code} - {c.title}
              </option>
            ))}
          </select>

          <button type="submit" style={greenBtn}>
            {isAm ? "Batch ለመምህር ላክ" : "Send Batch"}
          </button>
        </form>

        <div style={{ overflowX: "auto", maxHeight: 260, overflowY: "auto", marginTop: 12 }}>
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
                filteredHeadStudents.map((s) => (
                  <tr key={s.student_id}>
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
                      Year {s.year_of_study || 3} / Sem {s.semester || 1}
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

      {/* Submit Each Student's All Course Grades at a Time to Registrar */}
      {activeHeadAction === "grade_send" && (
<div style={cardStyle}>
        <div style={headerRowStyle}>
          <div>
            <h5 style={sectionHeading}>
              {isAm
                ? "የእያንዳንዱን ተማሪ ሁሉንም የኮርስ ውጤቶች በአንድ ጊዜ ወደ Registrar መላክ"
                : "Submit Each Student's All Course Grades at a Time to Registrar"}
            </h5>
            <div style={mutedStyle}>
              All course grades for each student are grouped and sent together to Registrar.
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleSubmitAllGradesAtOnceToRegistrar(null)}
            style={darkBtn}
          >
            {isAm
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
                groupedStudentGrades.map((st) => {
                  const allForwarded = st.courses.every(
                    (c) => Number(c.forwarded_to_registrar) === 1
                  );
                  return (
                    <tr key={st.student_id || st.full_name}>
                      <td style={tdStyle}>
                        <strong>{st.full_name}</strong>
                        <div style={{ fontSize: 12, color: "#94a3b8" }}>
                          {st.institution_student_id}
                        </div>
                      </td>
                      <td style={tdStyle}>
                        {st.courses.map((c, idx) => (
                          <div key={c.grade_id || idx}>
                            {c.code}: <strong>{c.score}</strong> ({c.grade})
                          </div>
                        ))}
                      </td>
                      <td style={tdStyle}>{allForwarded ? "Sent to Registrar" : "Ready to Send"}</td>
                      <td style={tdStyle}>
                        <button
                          type="button"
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

      {/* Registrations & Freshman Cost Sharing */}
      <div style={twoColGrid}>
        <div style={cardStyle}>
          <h5 style={sectionHeading}>
            {isAm ? "የኮርስ ምዝገባ ማጽደቂያ" : "Course Registrations"}
          </h5>
          (<div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Student</th>
                  <th style={thStyle}>Course / Dept</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {deptRegistrations.map((r) => (
                  <tr key={r.registration_id}>
                    <td style={tdStyle}>{r.student_name || r.full_name}</td>
                    <td style={tdStyle}>{r.course_code || r.department}</td>
                    <td style={tdStyle}>{r.status}</td>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => handleRegistrationStatus(r.registration_id, "approved")}
                          style={greenBtn}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRegistrationStatus(r.registration_id, "rejected")}
                          style={dangerBtn}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>)</div>

        <div style={cardStyle}>
          <h5 style={sectionHeading}>
            {isAm ? "Freshman & Cost Sharing ምዝገባ" : "Freshman & Cost Sharing Registration"}
          </h5>
          <form onSubmit={handleAddFresh} style={{ display: "grid", gap: 10 }}>
            <div style={grid2}>
              <input
                type="text"
                placeholder="Student ID (e.g. INU1800101)"
                value={freshId}
                onChange={(e) => setFreshId(e.target.value)}
                style={inputStyle}
                required
              />
              <input
                type="text"
                placeholder="Full Name *"
                value={freshName}
                onChange={(e) => setFreshName(e.target.value)}
                style={inputStyle}
                required
              />
            </div>
            <div style={grid3}>
              <input
                type="text"
                value={headDept || freshDept}
                readOnly={Boolean(headDept)}
                onChange={(e) => setFreshDept(e.target.value)}
                style={inputStyle}
              />
              <select
                value={freshYear}
                onChange={(e) => setFreshYear(e.target.value)}
                style={inputStyle}
              >
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
              </select>
              <select
                value={freshSemester}
                onChange={(e) => setFreshSemester(e.target.value)}
                style={inputStyle}
              >
                <option value="1">Sem 1</option>
                <option value="2">Sem 2</option>
              </select>
            </div>
            <div style={headerRowStyle}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#38bdf8" }}>
                Total: {totalCostSharing} Birr
              </span>
              <button type="submit" style={darkBtn}>
                Register Freshman
              </button>
            </div>
          </form>
          <div style={{ ...mutedStyle, marginTop: 10 }}>
            Freshmen list: {allFreshmenRows.length}
          </div>
        </div>
)}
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
  padding: 12,
  marginTop: 12,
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

const roleBadgeStyle = {
  display: "inline-block",
  background: "#eab308",
  color: "#051324",
  padding: "4px 10px",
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
  margin: "0 0 4px",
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
  fontWeight: 600,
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

const inlineFormGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 12,
  marginTop: 16,
  paddingTop: 16,
  borderTop: "1px solid #17355c",
};

const twoColGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
  gap: 18,
};

const grid2 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 10,
};

const grid3 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
  gap: 10,
};

const grid4 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 10,
};

const grid5 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  gap: 10,
};

const grid6 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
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
  color: "#facc15",
};

const tdStyle = {
  padding: "8px 10px",
  borderBottom: "1px solid #122947",
  color: "#e2e8f0",
};

const successBanner = {
  background: "#065f46",
  color: "#ecfdf5",
  padding: "10px 12px",
  borderRadius: 8,
  marginTop: 12,
  fontSize: 13,
};

const dangerBanner = {
  background: "#991b1b",
  color: "#fef2f2",
  padding: "10px 12px",
  borderRadius: 8,
  marginTop: 12,
  fontSize: 13,
};

const goldBtn = {
  background: "#eab308",
  color: "#051324",
  border: "none",
  borderRadius: 8,
  padding: "9px 12px",
  fontWeight: 800,
  fontSize: 12,
  cursor: "pointer",
};

const primaryBlueBtn = {
  background: "#0284c7",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "8px 12px",
  fontWeight: 700,
  fontSize: 12,
  cursor: "pointer",
};

const greenBtn = {
  background: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "8px 12px",
  fontWeight: 700,
  fontSize: 12,
  cursor: "pointer",
};

const dangerBtn = {
  background: "#dc2626",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "6px 10px",
  fontWeight: 700,
  fontSize: 12,
  cursor: "pointer",
};

const darkBtn = {
  background: "#1e293b",
  color: "#fff",
  border: "1px solid #334155",
  borderRadius: 8,
  padding: "8px 14px",
  fontWeight: 700,
  fontSize: 12,
  cursor: "pointer",
};

const secondaryBtn = {
  background: "#0c2544",
  color: "#f8fafc",
  border: "1px solid #2b4c7e",
  borderRadius: 8,
  padding: "8px 12px",
  fontWeight: 600,
  fontSize: 12,
  cursor: "pointer",
};

function filterBtn(active) {
  return {
    background: active ? "#0284c7" : "#061529",
    color: "#fff",
    border: active ? "none" : "1px solid #1e3a5f",
    borderRadius: 8,
    padding: "6px 10px",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  };
}