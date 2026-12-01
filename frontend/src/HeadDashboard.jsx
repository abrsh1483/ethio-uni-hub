import { useEffect, useState } from "react";

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN || "";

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
  lang,
  onCreateCourse,
  onUpdateRegistration,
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
    const title = String(c?.title || "").toLowerCase();
    const code = String(c?.code || "").toLowerCase();
    return Boolean(c?.is_common) || title.includes("common") || code.startsWith("cmn") || code.startsWith("fr");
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
      const [stRes, auRes, asRes, grRes] = await Promise.all([
        fetch(`${API_BASE}/api/staff/students`, { headers }),
        fetch(`${API_BASE}/api/staff/authorities`, { headers }),
        fetch(`${API_BASE}/api/head/teacher-assignments`, { headers }),
        fetch(`${API_BASE}/api/staff/grades`, { headers }),
      ]);

      if (stRes.ok) {
        const stList = await stRes.json();
        const arr = Array.isArray(stList) ? stList : [];
        setStudents(arr.filter((s) => isSameDepartment(s.department)));
      }

      if (auRes.ok) {
        const authList = await auRes.json();
        const list = Array.isArray(authList) ? authList : [];
        const scopedTeachers = list.filter(
          (a) =>
            String(a.role).toLowerCase() === "teacher" &&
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

      if (asRes.ok) {
        const asList = await asRes.json();
        setAssignments(Array.isArray(asList) ? asList : []);
      }

      if (grRes.ok) {
        const grList = await grRes.json();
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

  const teachers = authorities.filter((a) => String(a.role).toLowerCase() === "teacher");
  const deptCourses = courses.filter(
    (c) => !isCommonCourse(c) && (!c.department || isSameDepartment(c.department))
  );
  const assignedTeacherCodesForCourses = new Set(
    deptCourses.map((c) => String(c.assigned_teacher_code || "").trim().toLowerCase()).filter(Boolean)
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
      const res = await fetch(`${API_BASE}/api/staff/register-authority`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          staff_code: teacherCodeInput.trim(),
          full_name: teacherNameInput.trim(),
          department: headDept || teacherDeptInput.trim(),
          password: teacherPassInput.trim(),
          role: "teacher",
        }),
      });
      const data = await res.json();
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
    } catch {
      setNoticeType("danger");
      setNotice("Network error while registering teacher.");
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
      const res = await fetch(`${API_BASE}/api/staff/profile`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({
          full_name: profileName.trim() || staffUser?.full_name,
          ...(profilePassword.trim() ? { password: profilePassword.trim() } : {}),
        }),
      });
      const data = await res.json();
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
    } catch {
      setNoticeType("danger");
      setNotice("Network error while updating profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  // Add department course with strict 1-to-1 teacher assignment (common courses excluded)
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

      const res = await fetch(`${API_BASE}/api/staff/courses`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setNoticeType("danger");
        setNotice(data.error || "Failed to add course.");
        return;
      }
      setCode("");
      setTitle("");
      setCourseTeacherCode("");
      setNoticeType("success");
      setNotice(data.message || `Course ${payload.code} assigned 1-to-1 to ${chosenTeacher?.full_name}!`);
      await loadHeadExtras();
      if (onRefresh) await onRefresh();
    } catch {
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

    const res = await fetch(`${API_BASE}/api/staff/courses/${reassignCourseId}/assign-teacher`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        assigned_teacher_code: chosenTeacher.staff_code,
        assigned_teacher_name: chosenTeacher.full_name,
      }),
    });
    const data = await res.json();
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
        const res = await fetch(`${API_BASE}/api/head/register-freshman`, {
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
        const data = await res.json();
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
    } catch {
      setNoticeType("danger");
      setNotice("Error while registering freshman.");
    }
  };

  const handleForwardRegistrationsToStaffDean = async () => {
    if (!token) return;
    const res = await fetch(`${API_BASE}/api/head/forward-registrations`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ department: headDept || null }),
    });
    const data = await res.json();
    setNoticeType(res.ok ? "success" : "danger");
    setNotice(data.message || data.error || "Done");
    if (onRefresh) await onRefresh();
  };

  const filteredHeadStudents = students.filter((s) => {
    const matchYear = headYearFilter === "ALL" || String(s.year_of_study || 3) === String(headYearFilter);
    const matchSem = headSemFilter === "ALL" || String(s.semester || 1) === String(headSemFilter);
    return matchYear && matchSem;
  });

  // Assign/send each semester's students (batch) to each teacher separately
  const handleSendStudentsToTeacher = async (e) => {
    e.preventDefault();
    if (!token || !teacherFullName.trim()) return;
    setNotice("");

    const idsToSend =
      selectedStudentIds.length > 0
        ? selectedStudentIds
        : filteredHeadStudents.map((s) => s.student_id);

    const res = await fetch(`${API_BASE}/api/head/assign-students-to-teacher`, {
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
    const data = await res.json();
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

  // Submit each student's all course grades at a time to Registrar
  const handleSubmitAllGradesAtOnceToRegistrar = async (targetStudentId = null) => {
    if (!token) return;
    setNotice("");
    const res = await fetch(`${API_BASE}/api/head/forward-grades-to-registrar`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        release_to_students: true,
        submit_all_courses_at_once: true,
        student_id: targetStudentId,
        department: headDept,
      }),
    });
    const data = await res.json();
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

  // Group grades per student so Head sees all courses of each student together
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

  const deptRegistrations = registrations.filter(
    (r) => !r.department || isSameDepartment(r.department)
  );
  const allFreshmenRows = [...registeredFreshmenList, ...freshmen].filter(
    (f) => !f.department || isSameDepartment(f.department)
  );

  return (
    <div className="container py-4">
      <div className="card border-0 shadow-sm rounded-4 mb-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-warning text-dark mb-1">DEPARTMENT HEAD</span>
            <h3 className="fw-bold mb-0">
              {isAm ? "የዲፓርትመንት ኃላፊ ዳሽቦርድ" : "Department Head Dashboard"}
            </h3>
            <small className="text-muted">
              {profileName || staffUser?.full_name} ({staffUser?.staff_code}) • {headDept} •
              1-to-1 Courses: {deptCourses.length} • Teachers: {teachers.length}
            </small>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-primary btn-sm rounded-pill"
              onClick={handleForwardRegistrationsToStaffDean}
            >
              {isAm
                ? "የOnline ምዝገባን ለ Staff እና Dean ላክ"
                : "Forward Online Registrations to Staff & Dean"}
            </button>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm rounded-pill"
              onClick={async () => {
                await loadHeadExtras();
                if (onRefresh) await onRefresh();
              }}
            >
              {isAm ? "አድስ" : "Refresh"}
            </button>
          </div>
        </div>

        <div className="alert alert-info mt-3 mb-0 py-2 small">
          {isAm
            ? "መምህራን (Teachers) ማየት የሚችሉት የትላከላቸውን ተማሪ (Batch) እና የተመደበላቸውን ኮርስ ብቻ ነው። የጋራ (Common) ኮርሶች በሬጅስትራር ያለ 1-to-1 ገደብ ይመደባሉ።"
            : "Teachers can only view the students and courses sent/assigned to them. Common courses are assigned by Registrar without 1-to-1 restriction."}
        </div>

        {notice && (
          <div className={`alert alert-${noticeType} mt-3 mb-0 py-2 small`} role="alert">
            {notice}
          </div>
        )}

        <form onSubmit={handleUpdateProfile} className="row g-2 mt-3 pt-3 border-top align-items-end">
          <div className="col-md-5">
            <label className="form-label small fw-semibold mb-1">
              {isAm ? "የኃላፊ ሙሉ ስም ቀይር" : "Edit Full Name"}
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">
              {isAm ? "አዲስ የይለፍ ቃል" : "New Password (Optional)"}
            </label>
            <input
              type="password"
              className="form-control form-control-sm"
              value={profilePassword}
              onChange={(e) => setProfilePassword(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <button type="submit" className="btn btn-sm btn-dark fw-bold w-100" disabled={savingProfile}>
              {savingProfile ? "Saving..." : isAm ? "ፕሮፋይል አድስ" : "Update Profile"}
            </button>
          </div>
        </form>
      </div>

      {/* Add Course (1-to-1 Teacher Assignment, Excluding Common Courses) */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <h5 className="fw-bold mb-1">
          {isAm
            ? "ኮርስ ጨምር እና ለአንድ መምህር ብቻ (1-to-1) መድብ"
            : "Add Course & Assign 1-to-1 to a Teacher (Non-Common)"}
        </h5>
        <small className="text-muted d-block mb-3">
          Each department course is assigned 1-to-1 to a single teacher. Common courses are assigned by Registrar without 1-to-1.
        </small>

        <form onSubmit={handleAddCourse} className="row g-2 align-items-end mb-3">
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Course Code *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. IT301"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Course Title *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Distributed Systems"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="col-md-1">
            <label className="form-label small fw-semibold mb-1">Cr.Hr</label>
            <input
              type="number"
              min="1"
              max="10"
              className="form-control form-control-sm"
              value={creditHours}
              onChange={(e) => setCreditHours(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Year / Sem</label>
            <div className="d-flex gap-1">
              <select
                className="form-select form-select-sm"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
              >
                <option value="1">Y1</option>
                <option value="2">Y2</option>
                <option value="3">Y3</option>
                <option value="4">Y4</option>
                <option value="5">Y5</option>
              </select>
              <select
                className="form-select form-select-sm"
                value={courseSemester}
                onChange={(e) => setCourseSemester(e.target.value)}
              >
                <option value="1">S1</option>
                <option value="2">S2</option>
              </select>
            </div>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Teacher (1-to-1) *</label>
            <select
              className="form-select form-select-sm"
              value={courseTeacherCode}
              onChange={(e) => setCourseTeacherCode(e.target.value)}
              required
            >
              <option value="">-- Select Teacher --</option>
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
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-warning btn-sm fw-bold w-100" disabled={addingCourse}>
              {addingCourse ? "Adding..." : isAm ? "ኮርስ ጨምር & መድብ" : "Add & Assign 1-to-1"}
            </button>
          </div>
        </form>

        <form onSubmit={handleReassignCourseOneToOne} className="row g-2 align-items-end mb-3 p-2 bg-light rounded-3">
          <div className="col-md-5">
            <label className="form-label small fw-semibold mb-1">
              Reassign Existing Course (1-to-1)
            </label>
            <select
              className="form-select form-select-sm"
              value={reassignCourseId}
              onChange={(e) => setReassignCourseId(e.target.value)}
            >
              <option value="">-- Choose Course --</option>
              {deptCourses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.code} - {c.title} (Current: {c.assigned_teacher_name || c.assigned_teacher_code || "None"})
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-5">
            <label className="form-label small fw-semibold mb-1">New Teacher (1-to-1)</label>
            <select
              className="form-select form-select-sm"
              value={reassignTeacherCode}
              onChange={(e) => setReassignTeacherCode(e.target.value)}
            >
              <option value="">-- Choose Teacher --</option>
              {teachers.map((t) => (
                <option key={t.staff_code} value={t.staff_code}>
                  {t.full_name} ({t.staff_code})
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-dark btn-sm fw-bold w-100">
              Update 1-to-1
            </button>
          </div>
        </form>

        <div className="table-responsive">
          <table className="table table-bordered table-sm align-middle small mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Title</th>
                <th>Year / Sem</th>
                <th>Assigned Teacher (1-to-1)</th>
              </tr>
            </thead>
            <tbody>
              {deptCourses.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-muted py-2">
                    No department courses added yet.
                  </td>
                </tr>
              ) : (
                deptCourses.map((c) => (
                  <tr key={c.course_id}>
                    <td>{c.code}</td>
                    <td>{c.title}</td>
                    <td>
                      Y{c.year_of_study || 1} / S{c.semester || 1}
                    </td>
                    <td>
                      <span className="badge bg-success">
                        {c.assigned_teacher_name || c.assigned_teacher_code || "Unassigned"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Teachers in Own Department */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <h5 className="fw-bold mb-1">
          {isAm ? "የትምህርት ክፍሉን መምህራን መመዝገብ" : "Register Department Teachers"}
        </h5>
        <form onSubmit={handleRegisterTeacher} className="row g-2 align-items-end">
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Code / ID *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. teach101"
              value={teacherCodeInput}
              onChange={(e) => setTeacherCodeInput(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Full Name *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Teacher Full Name"
              value={teacherNameInput}
              onChange={(e) => setTeacherNameInput(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Department *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={headDept || teacherDeptInput}
              readOnly={Boolean(headDept)}
              onChange={(e) => setTeacherDeptInput(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Password *</label>
            <input
              type="password"
              className="form-control form-control-sm"
              value={teacherPassInput}
              onChange={(e) => setTeacherPassInput(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-sm btn-primary fw-bold w-100" disabled={registeringTeacher}>
              {registeringTeacher ? "Saving..." : isAm ? "መምህር መዝግብ" : "Register Teacher"}
            </button>
          </div>
        </form>
      </div>

      {/* Send Each Semester's Students (Batch) to Each Teacher Separately */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0">
              {isAm
                ? "የእያንዳንዱን ሴሚስተር ተማሪ (Batch) ለእያንዳንዱ መምህር በተናጠል መላክ"
                : "Send Each Semester's Students (Batch) to Each Teacher Separately"}
            </h5>
            <small className="text-muted">
              Select semester & batch, then send students separately to a specific teacher. Teachers only see students sent to them.
            </small>
          </div>
          <div className="d-flex gap-1 flex-wrap">
            <button
              type="button"
              className={`btn btn-sm ${headYearFilter === "ALL" ? "btn-dark" : "btn-outline-dark"}`}
              onClick={() => setHeadYearFilter("ALL")}
            >
              All Years ({students.length})
            </button>
            {[1, 2, 3, 4, 5].map((yr) => (
              <button
                key={yr}
                type="button"
                className={`btn btn-sm ${
                  String(headYearFilter) === String(yr) ? "btn-primary" : "btn-outline-primary"
                }`}
                onClick={() => setHeadYearFilter(String(yr))}
              >
                Year {yr}
              </button>
            ))}
            {["ALL", "1", "2"].map((sem) => (
              <button
                key={`sem-${sem}`}
                type="button"
                className={`btn btn-sm ${
                  String(headSemFilter) === sem ? "btn-info text-dark" : "btn-outline-info"
                }`}
                onClick={() => {
                  setHeadSemFilter(sem);
                  if (sem !== "ALL") setBatchCode(`SEM${sem}-BATCH-1`);
                }}
              >
                {sem === "ALL" ? "All Sem" : `Sem ${sem}`}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSendStudentsToTeacher} className="row g-2 mb-3 p-3 bg-light rounded-3">
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Teacher (Separately)</label>
            {teachers.length > 0 ? (
              <select
                className="form-select form-select-sm"
                value={teacherFullName}
                onChange={(e) => {
                  const val = e.target.value;
                  setTeacherFullName(val);
                  const found = teachers.find((t) => t.full_name === val);
                  setTeacherCode(found?.staff_code || "");
                }}
                required
              >
                {teachers.map((t) => (
                  <option key={t.staff_id || t.staff_code} value={t.full_name}>
                    {t.full_name} ({t.staff_code})
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Teacher Full Name"
                value={teacherFullName}
                onChange={(e) => setTeacherFullName(e.target.value)}
                required
              />
            )}
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Semester Batch Code</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. SEM1-BATCH-1"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Course</label>
            <select
              className="form-select form-select-sm"
              value={assignCourseId}
              onChange={(e) => setAssignCourseId(e.target.value)}
            >
              <option value="">-- Select Assigned Course --</option>
              {deptCourses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button type="submit" className="btn btn-success btn-sm fw-bold w-100">
              {isAm ? "Batch ለመምህር ላክ" : "Send Batch"}
            </button>
          </div>
        </form>

        <div className="table-responsive" style={{ maxHeight: 260, overflowY: "auto" }}>
          <table className="table table-bordered table-sm align-middle small mb-0">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input
                    type="checkbox"
                    checked={
                      filteredHeadStudents.length > 0 &&
                      filteredHeadStudents.every((s) => selectedStudentIds.includes(s.student_id))
                    }
                    onChange={toggleSelectAllVisible}
                  />
                </th>
                <th>Student ID</th>
                <th>Full Name</th>
                <th>Year / Sem</th>
              </tr>
            </thead>
            <tbody>
              {filteredHeadStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-muted py-3">
                    No students found for selected filter.
                  </td>
                </tr>
              ) : (
                filteredHeadStudents.map((s) => (
                  <tr key={s.student_id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedStudentIds.includes(s.student_id)}
                        onChange={() => toggleStudentSelection(s.student_id)}
                      />
                    </td>
                    <td>{s.institution_student_id}</td>
                    <td>{s.full_name}</td>
                    <td>
                      Year {s.year_of_study || 3} / Sem {s.semester || 1}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="small text-muted mt-2">
          Selected: {selectedStudentIds.length} • Sent semester batches: {assignments.length}
        </div>
      </div>

      {/* Submit Each Student's All Course Grades at a Time to Registrar */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0">
              {isAm
                ? "የእያንዳንዱን ተማሪ ሁሉንም የኮርስ ውጤቶች በአንድ ጊዜ ወደ Registrar መላክ"
                : "Submit Each Student's All Course Grades at a Time to Registrar"}
            </h5>
            <small className="text-muted">
              All course grades for each student are grouped and submitted together to Registrar.
            </small>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-dark fw-bold"
            onClick={() => handleSubmitAllGradesAtOnceToRegistrar(null)}
          >
            {isAm
              ? "የሁሉንም ተማሪዎች ሁሉንም ኮርስ ውጤት በአንድ ጊዜ ላክ"
              : "Submit All Students' All Courses to Registrar"}
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered align-middle small mb-0">
            <thead>
              <tr>
                <th>Student</th>
                <th>All Courses & Scores</th>
                <th>Registrar Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {groupedStudentGrades.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-muted py-3">
                    No grades submitted by teachers yet.
                  </td>
                </tr>
              ) : (
                groupedStudentGrades.map((st) => {
                  const allForwarded = st.courses.every((c) => Number(c.forwarded_to_registrar) === 1);
                  return (
                    <tr key={st.student_id || st.full_name}>
                      <td>
                        <strong>{st.full_name}</strong>
                        <div className="text-muted">{st.institution_student_id}</div>
                      </td>
                      <td>
                        {st.courses.map((c, idx) => (
                          <div key={c.grade_id || idx}>
                            {c.code}: <strong>{c.score}</strong> ({c.grade})
                          </div>
                        ))}
                      </td>
                      <td>
                        {allForwarded ? (
                          <span className="badge bg-success">Sent to Registrar</span>
                        ) : (
                          <span className="badge bg-warning text-dark">Ready to Send</span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => handleSubmitAllGradesAtOnceToRegistrar(st.student_id)}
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

      {/* Registrations & Cost Sharing */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h5 className="fw-bold mb-3">
              {isAm ? "የኮርስ ምዝገባ ማጽደቂያ" : "Course Registrations"}
            </h5>
            <div className="table-responsive">
              <table className="table table-bordered align-middle small mb-0">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course / Dept</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {deptRegistrations.map((r) => (
                    <tr key={r.registration_id}>
                      <td>{r.student_name || r.full_name}</td>
                      <td>{r.course_code || r.department}</td>
                      <td>{r.status}</td>
                      <td className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => onUpdateRegistration(r.registration_id, "approved")}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => onUpdateRegistration(r.registration_id, "rejected")}
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h5 className="fw-bold mb-2">
              {isAm ? "Freshman & Cost Sharing ምዝገባ" : "Freshman & Cost Sharing Registration"}
            </h5>
            <form onSubmit={handleAddFresh} className="row g-2">
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Student ID (e.g. INU1800101)"
                  value={freshId}
                  onChange={(e) => setFreshId(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Full Name *"
                  value={freshName}
                  onChange={(e) => setFreshName(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={headDept || freshDept}
                  readOnly={Boolean(headDept)}
                  onChange={(e) => setFreshDept(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={freshYear}
                  onChange={(e) => setFreshYear(e.target.value)}
                >
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                  <option value="3">Year 3</option>
                </select>
              </div>
              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={freshSemester}
                  onChange={(e) => setFreshSemester(e.target.value)}
                >
                  <option value="1">Sem 1</option>
                  <option value="2">Sem 2</option>
                </select>
              </div>
              <div className="col-12 d-flex justify-content-between align-items-center mt-2">
                <span className="small fw-bold text-primary">Total: {totalCostSharing} Birr</span>
                <button type="submit" className="btn btn-dark btn-sm fw-bold">
                  Register Freshman
                </button>
              </div>
            </form>
            <div className="small text-muted mt-2">Freshmen list: {allFreshmenRows.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
