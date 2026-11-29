import { useEffect, useState } from "react";

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN || "";

function getStoredToken() {
  return (
    localStorage.getItem("ethio_uni_token") ||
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

  // Current profile state (editable name & password)
  const [profileName, setProfileName] = useState(staffUser?.full_name || "");
  const [profilePassword, setProfilePassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Register Teachers state (Head -> Register Teachers in own department)
  const [teacherCodeInput, setTeacherCodeInput] = useState("");
  const [teacherNameInput, setTeacherNameInput] = useState("");
  const [teacherDeptInput, setTeacherDeptInput] = useState(
    staffUser?.department || "Information Technology"
  );
  const [teacherPassInput, setTeacherPassInput] = useState("");
  const [registeringTeacher, setRegisteringTeacher] = useState(false);

  // Course creation state
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [creditHours, setCreditHours] = useState("3");
  const [yearOfStudy, setYearOfStudy] = useState("1");
  const [addingCourse, setAddingCourse] = useState(false);

  // Cost Sharing & Freshman Direct Registration Form State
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
  const [freshScore, setFreshScore] = useState("");
  const [registeredFreshmenList, setRegisteredFreshmenList] = useState([]);

  // All students under Head's scope
  const [students, setStudents] = useState([]);
  const [headYearFilter, setHeadYearFilter] = useState("ALL");

  // Assign students to chosen Teacher by full name & batch
  const [authorities, setAuthorities] = useState([]);
  const [teacherFullName, setTeacherFullName] = useState("");
  const [teacherCode, setTeacherCode] = useState("");
  const [batchCode, setBatchCode] = useState("BATCH-1");
  const [assignCourseId, setAssignCourseId] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // Grades sent by teachers to Head -> forward to Registrar (Staff)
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
    if (!activeToken) {
      setNoticeType("warning");
      setNotice("Session token not found. Please login again.");
      return;
    }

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

      if (stRes.status === 401 || auRes.status === 401) {
        setNoticeType("danger");
        setNotice("Session expired. Please logout and login again.");
        return;
      }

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
      setNoticeType("danger");
      setNotice("Cannot connect to backend server.");
    }
  }

  useEffect(() => {
    loadHeadExtras();
  }, [token, registrations.length]);

  const totalCostSharing = (
    Number(freshTuitionCost || 0) +
    Number(freshFoodCost || 0) +
    Number(freshBoardingCost || 0) +
    Number(freshMedicalCost || 0)
  ).toFixed(2);

  const handleRegisterTeacher = async (e) => {
    e.preventDefault();
    if (!teacherCodeInput.trim() || !teacherNameInput.trim() || !teacherPassInput.trim()) {
      return;
    }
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

      const newlyRegisteredName = teacherNameInput.trim();
      const newlyRegisteredCode = teacherCodeInput.trim();

      setTeacherCodeInput("");
      setTeacherNameInput("");
      setTeacherPassInput("");
      setTeacherFullName(newlyRegisteredName);
      setTeacherCode(newlyRegisteredCode);
      setNoticeType("success");
      setNotice(
        data.message || `Teacher "${newlyRegisteredName}" (${newlyRegisteredCode}) registered!`
      );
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
      setNotice(data.message || "Profile updated successfully!");
      if (onRefresh) await onRefresh();
    } catch {
      setNoticeType("danger");
      setNotice("Network error while updating profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    setAddingCourse(true);
    setNotice("");
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        title: title.trim(),
        credit_hours: Number(creditHours || 3),
        year_of_study: Number(yearOfStudy || 1),
        department: headDept || "Information Technology",
        modality: "regular",
      };

      if (onCreateCourse) {
        const ok = await onCreateCourse(payload);
        if (ok) {
          setCode("");
          setTitle("");
          setNoticeType("success");
          setNotice(`Course "${payload.code} - ${payload.title}" added successfully!`);
          await loadHeadExtras();
        } else {
          setNoticeType("danger");
          setNotice("Could not add course. Check backend or token.");
        }
        return;
      }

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
      setNoticeType("success");
      setNotice(data.message || "Course added successfully!");
      await loadHeadExtras();
      if (onRefresh) await onRefresh();
    } catch {
      setNoticeType("danger");
      setNotice("Network error while adding course.");
    } finally {
      setAddingCourse(false);
    }
  };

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
          setNotice(data.message || "Freshman & Cost Sharing agreement registered!");
          setFreshId("");
          setFreshName("");
          setFreshScore("");
          await loadHeadExtras();
          if (onRefresh) await onRefresh();
          return;
        } else {
          setNoticeType("danger");
          setNotice(data.error || "Failed to register freshman.");
          return;
        }
      }

      if (onAddFreshman) {
        const ok = await onAddFreshman({
          institution_student_id: freshId.trim() || undefined,
          full_name: freshName.trim(),
          department: headDept || freshDept.trim(),
          cumulative_score: Number(freshScore || 0),
          cost_sharing: costSharingAgreement,
        });
        if (ok) {
          setRegisteredFreshmenList((prev) => [
            {
              institution_student_id: freshId.trim() || "FRESH-ID",
              full_name: freshName.trim(),
              department: headDept || freshDept.trim(),
              year: freshYear,
              semester: freshSemester,
              total_birr: totalCostSharing,
            },
            ...prev,
          ]);
          setFreshId("");
          setFreshName("");
          setFreshScore("");
          setNoticeType("success");
          setNotice("Freshman registered successfully!");
        }
      }
    } catch {
      setNoticeType("danger");
      setNotice("Error while registering freshman.");
    }
  };

  const handleForwardRegistrationsToStaffDean = async () => {
    if (!token) return;
    setNotice("");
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

  const filteredHeadStudents =
    headYearFilter === "ALL"
      ? students
      : students.filter((s) => String(s.year_of_study || 3) === String(headYearFilter));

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
        batch_code: batchCode.trim() || "BATCH-1",
        course_id: assignCourseId || null,
        student_ids: idsToSend,
        department: headDept,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNoticeType("danger");
      setNotice(data.error || "Failed to send students to teacher");
      return;
    }
    setNoticeType("success");
    setNotice(data.message || "Students sent to teacher.");
    setSelectedStudentIds([]);
    await loadHeadExtras();
  };

  const handleForwardGradesToRegistrar = async () => {
    if (!token) return;
    setNotice("");
    const res = await fetch(`${API_BASE}/api/head/forward-grades-to-registrar`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ release_to_students: true, department: headDept }),
    });
    const data = await res.json();
    setNoticeType(res.ok ? "success" : "danger");
    setNotice(data.message || data.error || "Done");
    await loadHeadExtras();
  };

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

  const teachers = authorities.filter((a) => String(a.role).toLowerCase() === "teacher");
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
              {profileName || staffUser?.full_name} ({staffUser?.staff_code}) •{" "}
              {headDept} • Total Students: {students.length} • Teachers: {teachers.length}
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

        {notice && (
          <div className={`alert alert-${noticeType} mt-3 mb-0 py-2 small`} role="alert">
            {notice}
          </div>
        )}

        <form
          onSubmit={handleUpdateProfile}
          className="row g-2 mt-3 pt-3 border-top align-items-end"
        >
          <div className="col-md-5">
            <label className="form-label small fw-semibold mb-1">
              {isAm ? "የኃላፊ ሙሉ ስም ቀይር (Edit Name)" : "Edit Full Name"}
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Full Name"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">
              {isAm ? "አዲስ የይለፍ ቃል (New Password - Optional)" : "New Password (Optional)"}
            </label>
            <input
              type="password"
              className="form-control form-control-sm"
              placeholder="Leave blank to keep current password"
              value={profilePassword}
              onChange={(e) => setProfilePassword(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <button
              type="submit"
              className="btn btn-sm btn-dark fw-bold w-100"
              disabled={savingProfile}
            >
              {savingProfile
                ? isAm
                  ? "በማስቀመጥ ላይ..."
                  : "Saving..."
                : isAm
                ? "ፕሮፋይል አድስ (Save)"
                : "Update Profile"}
            </button>
          </div>
        </form>
      </div>

      {/* Cost Sharing & Direct Freshman Registration Form */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <div className="mb-3">
          <span className="badge bg-dark text-warning mb-1">
            HIGHER EDUCATION COST SHARING REGULATION • BENEFICIARIES AGREEMENT FORM
          </span>
          <h5 className="fw-bold mb-0">
            {isAm
              ? "Freshman (1ኛ ዓመት 1ኛ ሴሚስተር) እና የወጪ መጋራት (Cost Sharing) ስምምነት ቅጽ"
              : "Direct Freshman & Cost Sharing Beneficiaries Agreement Form"}
          </h5>
          <small className="text-muted">
            Freshman Year 1 Sem 1 students have no website/Telegram access; Head registers them directly using the Cost Sharing Agreement Form.
          </small>
        </div>

        <form onSubmit={handleAddFresh} className="row g-2">
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">
              1. Full Name (including grandfather&apos;s name) *
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Abrham Minale Belete"
              value={freshName}
              onChange={(e) => setFreshName(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">
              Identity No. / Student ID *
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. 1600702 or INU1800101"
              value={freshId}
              onChange={(e) => setFreshId(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">2. Sex</label>
            <select
              className="form-select form-select-sm"
              value={freshSex}
              onChange={(e) => setFreshSex(e.target.value)}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Nationality</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={freshNationality}
              onChange={(e) => setFreshNationality(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">3. Date of Birth</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. 14 / 02 / 1993 E.C"
              value={freshDob}
              onChange={(e) => setFreshDob(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">
              4. Mother&apos;s / Adopter&apos;s Full Name
            </label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Mother / Adopter full name"
              value={freshMotherName}
              onChange={(e) => setFreshMotherName(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Region</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={freshRegion}
              onChange={(e) => setFreshRegion(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Zone / Wereda</label>
            <div className="d-flex gap-1">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Zone"
                value={freshZone}
                onChange={(e) => setFreshZone(e.target.value)}
              />
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Wereda"
                value={freshWereda}
                onChange={(e) => setFreshWereda(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Kebele</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Kebele"
              value={freshKebele}
              onChange={(e) => setFreshKebele(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">City / Town</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="City/Town"
              value={freshCity}
              onChange={(e) => setFreshCity(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Phone No.</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="09..."
              value={freshPhone}
              onChange={(e) => setFreshPhone(e.target.value)}
            />
          </div>
          <div className="col-md-5">
            <label className="form-label small fw-semibold mb-1">
              5. Preparatory School & Date Completed
            </label>
            <div className="d-flex gap-1">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Preparatory School"
                value={freshPrepSchool}
                onChange={(e) => setFreshPrepSchool(e.target.value)}
              />
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Date Completed (e.g. 2015)"
                value={freshPrepDateCompleted}
                onChange={(e) => setFreshPrepDateCompleted(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">6. University / College</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={freshUniversity}
              onChange={(e) => setFreshUniversity(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Faculty / College</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={freshCollege}
              onChange={(e) => setFreshCollege(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Department *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={headDept || freshDept}
              readOnly={Boolean(headDept)}
              onChange={(e) => setFreshDept(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">
              Entrance Yr / Year / Sem
            </label>
            <div className="d-flex gap-1">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Yr Ent"
                value={freshEntranceYear}
                onChange={(e) => setFreshEntranceYear(e.target.value)}
              />
              <select
                className="form-select form-select-sm"
                value={freshYear}
                onChange={(e) => setFreshYear(e.target.value)}
              >
                <option value="1">Y1</option>
                <option value="2">Y2</option>
                <option value="3">Y3</option>
                <option value="4">Y4</option>
                <option value="5">Y5</option>
              </select>
              <select
                className="form-select form-select-sm"
                value={freshSemester}
                onChange={(e) => setFreshSemester(e.target.value)}
              >
                <option value="1">S1</option>
                <option value="2">S2</option>
              </select>
            </div>
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">
              9. Cost Sharing Mode & Service
            </label>
            <div className="d-flex gap-1">
              <select
                className="form-select form-select-sm"
                value={freshServiceMode}
                onChange={(e) => setFreshServiceMode(e.target.value)}
              >
                <option value="In kind">In kind</option>
                <option value="In cash">In cash</option>
              </select>
              <select
                className="form-select form-select-sm"
                value={freshServiceType}
                onChange={(e) => setFreshServiceType(e.target.value)}
              >
                <option value="Food and Boarding">Food & Boarding</option>
                <option value="Food only">Food only</option>
                <option value="Boarding only">Boarding only</option>
              </select>
            </div>
          </div>

          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">10. 15% Tuition (Birr)</label>
            <input
              type="number"
              step="0.01"
              className="form-control form-control-sm"
              value={freshTuitionCost}
              onChange={(e) => setFreshTuitionCost(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Food Expense (Birr)</label>
            <input
              type="number"
              step="0.01"
              className="form-control form-control-sm"
              value={freshFoodCost}
              onChange={(e) => setFreshFoodCost(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">
              Boarding / Medical (Birr)
            </label>
            <div className="d-flex gap-1">
              <input
                type="number"
                step="0.01"
                className="form-control form-control-sm"
                placeholder="Board"
                value={freshBoardingCost}
                onChange={(e) => setFreshBoardingCost(e.target.value)}
              />
              <input
                type="number"
                step="0.01"
                className="form-control form-control-sm"
                placeholder="Med"
                value={freshMedicalCost}
                onChange={(e) => setFreshMedicalCost(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3 d-flex align-items-end gap-2">
            <div className="small fw-bold text-primary">Total: {totalCostSharing} Birr</div>
            <button type="submit" className="btn btn-dark btn-sm fw-bold ms-auto">
              Register Freshman
            </button>
          </div>
        </form>

        <div className="small text-muted mt-3">
          Freshmen list: {allFreshmenRows.length}
        </div>
      </div>

      {/* Head Registers All Teachers in Own Department */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <h5 className="fw-bold mb-1">
          {isAm
            ? "የትምህርት ክፍሉን መምህራን መመዝገብ (Head -> Register Teachers)"
            : "Register Department Teachers (Department Head)"}
        </h5>
        <small className="text-muted d-block mb-3">
          Register teachers in {headDept} with Code/ID, Full Name, and Password.
        </small>

        <form onSubmit={handleRegisterTeacher} className="row g-2 align-items-end mb-3">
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
              placeholder="Password"
              value={teacherPassInput}
              onChange={(e) => setTeacherPassInput(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <button
              type="submit"
              className="btn btn-sm btn-primary fw-bold w-100"
              disabled={registeringTeacher}
            >
              {registeringTeacher
                ? isAm
                  ? "በመመዝገብ ላይ..."
                  : "Saving..."
                : isAm
                ? "መምህር መዝግብ"
                : "Register Teacher"}
            </button>
          </div>
        </form>

        <div className="table-responsive" style={{ maxHeight: 210, overflowY: "auto" }}>
          <table className="table table-bordered table-sm align-middle small mb-0">
            <thead className="table-light">
              <tr>
                <th>Code</th>
                <th>Full Name</th>
                <th>Department</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {teachers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-muted py-2">
                    No teachers registered in {headDept} yet.
                  </td>
                </tr>
              ) : (
                teachers.map((t, idx) => (
                  <tr key={t.staff_id || `${t.staff_code}-${idx}`}>
                    <td>{t.staff_code}</td>
                    <td>{t.full_name}</td>
                    <td>{t.department}</td>
                    <td>
                      <span className="badge bg-info text-dark">TEACHER</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* All Students Under Head + Send to Chosen Teacher by Full Name & Batch */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0">
              {isAm
                ? "በስር ያሉ ሁሉም ተማሪዎች እና ለሚፈልጉት አስተማሪ በሙሉ ስም / በባጅ መላክ"
                : "All Students Under Head & Send to Chosen Teacher (By Full Name & Batch)"}
            </h5>
            <small className="text-muted">
              View all students in {headDept}. Select students below (or leave unchecked to send all shown students in the batch) and send to your chosen Teacher.
            </small>
          </div>
          <div className="d-flex gap-1 flex-wrap">
            <button
              type="button"
              className={`btn btn-sm ${headYearFilter === "ALL" ? "btn-dark" : "btn-outline-dark"}`}
              onClick={() => setHeadYearFilter("ALL")}
            >
              All ({students.length})
            </button>
            {[1, 2, 3, 4, 5].map((yr) => {
              const cnt = students.filter((s) => Number(s.year_of_study || 3) === yr).length;
              return (
                <button
                  key={yr}
                  type="button"
                  className={`btn btn-sm ${
                    String(headYearFilter) === String(yr) ? "btn-primary" : "btn-outline-primary"
                  }`}
                  onClick={() => setHeadYearFilter(String(yr))}
                >
                  Year {yr} ({cnt})
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSendStudentsToTeacher} className="row g-2 mb-3 p-3 bg-light rounded-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Teacher Full Name</label>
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
                  <option key={t.staff_id} value={t.full_name}>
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
            <label className="form-label small fw-semibold mb-1">Batch Code</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g., BATCH-1"
              value={batchCode}
              onChange={(e) => setBatchCode(e.target.value)}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold mb-1">Course (Optional)</label>
            <select
              className="form-select form-select-sm"
              value={assignCourseId}
              onChange={(e) => setAssignCourseId(e.target.value)}
            >
              <option value="">-- Any / All Courses --</option>
              {courses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.code} - {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button type="submit" className="btn btn-success btn-sm fw-bold w-100">
              {isAm ? "ለአስተማሪ ላክ" : "Send to Teacher"}
            </button>
          </div>
        </form>

        <div className="table-responsive" style={{ maxHeight: 300, overflowY: "auto" }}>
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
                <th>Department</th>
                <th>Year / Sem</th>
              </tr>
            </thead>
            <tbody>
              {filteredHeadStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-3">
                    No students found in {headDept}.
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
                    <td>{s.department}</td>
                    <td>
                      Year {s.year_of_study || 3} / Sem {s.semester || 2}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="small text-muted mt-2">
          Selected: {selectedStudentIds.length} • Sent teacher assignments: {assignments.length}
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
            <h5 className="fw-bold mb-3">
              {isAm ? "አዲስ ኮርስ ጨምር" : "Add Department Course"}
            </h5>
            <form onSubmit={handleAddCourse} className="row g-2">
              <div className="col-md-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Code (e.g. IT301)"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Title (e.g. Distributed Systems)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-2">
                <select
                  className="form-select"
                  value={yearOfStudy}
                  onChange={(e) => setYearOfStudy(e.target.value)}
                >
                  <option value="1">Yr 1</option>
                  <option value="2">Yr 2</option>
                  <option value="3">Yr 3</option>
                  <option value="4">Yr 4</option>
                  <option value="5">Yr 5</option>
                </select>
              </div>
              <div className="col-md-3">
                <button
                  type="submit"
                  className="btn btn-warning fw-bold w-100"
                  disabled={addingCourse}
                >
                  {addingCourse ? "Adding..." : "Add"}
                </button>
              </div>
              <div className="col-md-4">
                <input
                  type="number"
                  min="1"
                  max="10"
                  className="form-control form-control-sm"
                  placeholder="Credit Hrs"
                  value={creditHours}
                  onChange={(e) => setCreditHours(e.target.value)}
                />
              </div>
            </form>
            <div className="small text-muted mt-2">Courses: {courses.length}</div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <h5 className="fw-bold mb-0">
                {isAm ? "የኮርስ ምዝገባ ማጽደቂያ" : "Course Registrations & Staff/Dean Forwarding"}
              </h5>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleForwardRegistrationsToStaffDean}
              >
                Send List to Staff & Dean
              </button>
            </div>
            <div className="table-responsive">
              <table className="table table-bordered align-middle small">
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
                      <td>
                        {r.status}
                        {r.forwarded_to_staff && r.forwarded_to_dean
                          ? " (Sent to Staff & Dean)"
                          : ""}
                      </td>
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

          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <h5 className="fw-bold mb-0">
                {isAm
                  ? "ከአስተማሪ የተላኩ ውጤቶች -> ወደ Registrar/Staff"
                  : "Grades from Teachers -> Forward to Registrar / Staff"}
              </h5>
              <button
                type="button"
                className="btn btn-sm btn-dark"
                onClick={handleForwardGradesToRegistrar}
              >
                Forward Grades to Registrar (Staff)
              </button>
            </div>
            <div className="table-responsive">
              <table className="table table-bordered align-middle small">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Mid / Asg / Final</th>
                    <th>Total</th>
                    <th>Registrar Status</th>
                  </tr>
                </thead>
                <tbody>
                  {headGrades.map((g) => (
                    <tr key={g.grade_id}>
                      <td>{g.full_name}</td>
                      <td>{g.code}</td>
                      <td>
                        {g.mid_score ?? 0} / {g.assignment_score ?? 0} / {g.final_score ?? 0}
                      </td>
                      <td>
                        <strong>{g.score}</strong> ({g.grade})
                      </td>
                      <td>
                        {g.forwarded_to_registrar ? "Forwarded to Registrar" : "Pending Head"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
