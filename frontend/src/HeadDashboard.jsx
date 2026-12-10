import React, { useEffect, useState } from "react";

const API_BASE = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_BASE) || "https://ethio-uni-hub.onrender.com/api";

const EMPTY_STUDENT = {
  studentId: "",
  fullName: "",
  gender: "M",
  yearOfStudy: "1",
  semester: "1",
  password: "",
};

const EMPTY_TEACHER = {
  staffCode: "",
  fullName: "",
  email: "",
  specialization: "",
  password: "",
};

const EMPTY_COURSE = {
  courseCode: "",
  courseTitle: "",
  creditHours: "3",
  yearOfStudy: "1",
  semester: "1",
  assignedTeacherCode: "",
};

export default function HeadDashboard({ user, token, lang = "am", onLogout }) {
  const isAm = lang !== "en";

  const headCode = user?.staffCode || user?.staff_code || user?.username || "head";
  const [headName, setHeadName] = useState(user?.fullName || user?.full_name || user?.name || headCode);
  const [headDept, setHeadDept] = useState(user?.department || "Information Technology");
  const [newPassword, setNewPassword] = useState("");

  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses] = useState([]);

  const [studentForm, setStudentForm] = useState(EMPTY_STUDENT);
  const [teacherForm, setTeacherForm] = useState(EMPTY_TEACHER);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE);

  const [gradeForm, setGradeForm] = useState({
    studentId: "",
    courseCode: "",
    componentName: "Final Exam",
    score: "",
  });

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: "Bearer " + token } : {}),
  };

  async function loadHeadWorkspace() {
    setLoading(true);
    setErrorMsg("");
    try {
      const qDept = encodeURIComponent(headDept);
      const qHead = encodeURIComponent(headCode);

      const [stRes, trRes, coRes] = await Promise.allSettled([
        fetch(`${API_BASE}/head/students?department=${qDept}&headCode=${qHead}`, { headers }),
        fetch(`${API_BASE}/head/teachers?department=${qDept}&headCode=${qHead}`, { headers }),
        fetch(`${API_BASE}/head/courses?department=${qDept}&headCode=${qHead}`, { headers }),
      ]);

      if (stRes.status === "fulfilled" && stRes.value.ok) {
        const d = await stRes.value.json();
        setStudents(Array.isArray(d) ? d : Array.isArray(d?.students) ? d.students : []);
      } else {
        setStudents([]);
      }

      if (trRes.status === "fulfilled" && trRes.value.ok) {
        const d = await trRes.value.json();
        setTeachers(Array.isArray(d) ? d : Array.isArray(d?.teachers) ? d.teachers : []);
      } else {
        setTeachers([]);
      }

      if (coRes.status === "fulfilled" && coRes.value.ok) {
        const d = await coRes.value.json();
        setCourses(Array.isArray(d) ? d : Array.isArray(d?.courses) ? d.courses : []);
      } else {
        setCourses([]);
      }
    } catch (err) {
      setErrorMsg(err.message || (isAm ? "መረጃ ማምጣት አልተቻለም።" : "Failed to load department data."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHeadWorkspace();
  }, [headDept, headCode]);

  async function handleUpdateProfile(e) {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/head/profile`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          staffCode: headCode,
          fullName: headName.trim() || headCode,
          department: headDept.trim() || "Information Technology",
          ...(newPassword.trim() ? { password: newPassword.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || (isAm ? "መገለጫ ማደስ አልተቻለም።" : "Profile update failed."));
        return;
      }
      setNewPassword("");
      setNotice(isAm ? "የዲፓርትመንት ኃላፊ መገለጫ ታድሷል።" : "Department head profile updated.");
    } catch (err) {
      setErrorMsg(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterStudent(e) {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");
    const sid = studentForm.studentId.trim();
    const fname = studentForm.fullName.trim();
    if (!sid || !fname) {
      setErrorMsg(isAm ? "እባክዎ የተማሪ መታወቂያ (Student ID) እና ሙሉ ስም ያስገቡ።" : "Enter Student ID and Full Name.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/head/students`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          studentId: sid,
          student_id: sid,
          institution_student_id: sid,
          fullName: fname,
          full_name: fname,
          gender: studentForm.gender,
          yearOfStudy: Number(studentForm.yearOfStudy) || 1,
          year_of_study: Number(studentForm.yearOfStudy) || 1,
          semester: Number(studentForm.semester) || 1,
          department: headDept,
          headCode,
          password: studentForm.password.trim() || "student123",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || (isAm ? "ተማሪ መመዝገብ አልተቻለም።" : "Failed to register student."));
        return;
      }
      setStudentForm(EMPTY_STUDENT);
      await loadHeadWorkspace();
      setNotice(isAm ? `ተማሪ ${fname} (${sid}) በ MySQL ተመዝግቧል።` : `Student ${fname} (${sid}) registered in MySQL.`);
    } catch (err) {
      setErrorMsg(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteStudent(sid) {
    if (!sid) return;
    setLoading(true);
    setNotice("");
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE}/head/students/${encodeURIComponent(sid)}`, {
        method: "DELETE",
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || (isAm ? "ተማሪ መሰረዝ አልተቻለም።" : "Failed to delete student."));
        return;
      }
      setStudents((prev) =>
        prev.filter((s) => (s.studentId || s.student_id || s.institution_student_id) !== sid)
      );
      setNotice(isAm ? "ተማሪው ተሰርዟል።" : "Student removed.");
    } catch (err) {
      setErrorMsg(err.message || "Delete error");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterTeacher(e) {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");
    const code = teacherForm.staffCode.trim();
    const fname = teacherForm.fullName.trim();
    if (!code || !fname) {
      setErrorMsg(isAm ? "እባክዎ የመምህር ኮድ እና ሙሉ ስም ያስገቡ።" : "Enter Teacher Code and Full Name.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/head/teachers`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          staffCode: code,
          staff_code: code,
          fullName: fname,
          full_name: fname,
          email: teacherForm.email.trim(),
          specialization: teacherForm.specialization.trim(),
          department: headDept,
          headCode,
          password: teacherForm.password.trim() || "teacher123",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || (isAm ? "መምህር መመዝገብ አልተቻለም።" : "Failed to register teacher."));
        return;
      }
      setTeacherForm(EMPTY_TEACHER);
      await loadHeadWorkspace();
      setNotice(isAm ? `መምህር ${fname} (${code}) በ MySQL ተመዝግቧል።` : `Teacher ${fname} (${code}) registered in MySQL.`);
    } catch (err) {
      setErrorMsg(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterOrAssignCourse(e) {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");
    const cCode = courseForm.courseCode.trim();
    const cTitle = courseForm.courseTitle.trim();
    if (!cCode || !cTitle) {
      setErrorMsg(isAm ? "እባክዎ የኮርስ ኮድ እና ርዕስ ያስገቡ።" : "Enter Course Code and Title.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/head/courses`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          courseCode: cCode,
          course_code: cCode,
          courseTitle: cTitle,
          course_title: cTitle,
          creditHours: Number(courseForm.creditHours) || 3,
          credit_hours: Number(courseForm.creditHours) || 3,
          yearOfStudy: Number(courseForm.yearOfStudy) || 1,
          semester: Number(courseForm.semester) || 1,
          assignedTeacherCode: courseForm.assignedTeacherCode.trim(),
          teacherCode: courseForm.assignedTeacherCode.trim(),
          department: headDept,
          headCode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || (isAm ? "ኮርስ ማስቀመጥ አልተቻለም።" : "Failed to save course."));
        return;
      }
      setCourseForm(EMPTY_COURSE);
      await loadHeadWorkspace();
      setNotice(isAm ? `ኮርስ ${cCode} ተመዝግቧል።` : `Course ${cCode} saved.`);
    } catch (err) {
      setErrorMsg(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendGrade(e) {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");
    if (!gradeForm.studentId.trim() || !gradeForm.courseCode.trim() || gradeForm.score === "") {
      setErrorMsg(isAm ? "ተማሪ፣ ኮርስ እና ውጤት ያስገቡ።" : "Enter student ID, course code, and score.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/head/grades`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          studentId: gradeForm.studentId.trim(),
          courseCode: gradeForm.courseCode.trim(),
          componentName: gradeForm.componentName.trim() || "Final Exam",
          score: Number(gradeForm.score),
          department: headDept,
          headCode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || (isAm ? "ውጤት መላክ አልተቻለም።" : "Failed to submit grade."));
        return;
      }
      setGradeForm({ studentId: "", courseCode: "", componentName: "Final Exam", score: "" });
      setNotice(isAm ? "ውጤት በትክክል ተልኳል።" : "Grade submitted.");
    } catch (err) {
      setErrorMsg(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#061224] text-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header & Head Profile Card */}
        <div className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-block bg-emerald-400 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full uppercase">
                {isAm ? "የትምህርት ክፍል ኃላፊ" : "DEPARTMENT HEAD"}
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-white mt-2">{headDept}</h1>
              <p className="text-slate-300 text-sm mt-1">
                {headName} ({headCode})
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadHeadWorkspace}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm border border-slate-700"
              >
                {loading ? (isAm ? "በመጫን ላይ..." : "Loading...") : isAm ? "አድስ" : "Refresh"}
              </button>
              {typeof onLogout === "function" && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold"
                >
                  {isAm ? "ውጣ" : "Logout"}
                </button>
              )}
            </div>
          </div>

          {/* Profile Update Form */}
          <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-800">
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {isAm ? "ሙሉ ስም" : "Full Name"}
              </label>
              <input
                type="text"
                value={headName}
                onChange={(e) => setHeadName(e.target.value)}
                className="w-full rounded-xl bg-[#07162c] border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {isAm ? "የትምህርት ክፍል" : "Department"}
              </label>
              <input
                type="text"
                value={headDept}
                onChange={(e) => setHeadDept(e.target.value)}
                className="w-full rounded-xl bg-[#07162c] border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                {isAm ? "አዲስ የይለፍ ቃል (አማራጭ)" : "New Password (Optional)"}
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#07162c] border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm"
              >
                {isAm ? "መገለጫ አድስ" : "Update Profile"}
              </button>
            </div>
          </form>

          {/* Action Tabs */}
          <div className="flex flex-wrap gap-2 mt-6">
            {[
              { id: "students", am: "ተማሪ መዝግብ", en: "Register Student" },
              { id: "teachers", am: "መምህር መዝግብ", en: "Register Teacher" },
              { id: "courses", am: "ኮርስ መዝግብ & መድብ", en: "Courses & Assign" },
              { id: "grades", am: "ውጤት ላክ", en: "Send Grade" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white border-blue-500"
                    : "bg-[#07162c] text-slate-200 border-slate-800 hover:border-slate-600"
                }`}
              >
                {isAm ? tab.am : tab.en}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <div className="bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 px-4 py-3 rounded-xl text-sm">
            {notice}
          </div>
        )}
        {errorMsg && (
          <div className="bg-rose-950/70 border border-rose-500/50 text-rose-200 px-4 py-3 rounded-xl text-sm">
            {errorMsg}
          </div>
        )}

        {/* TAB 1: STUDENTS */}
        {activeTab === "students" && (
          <div className="space-y-6">
            <form
              onSubmit={handleRegisterStudent}
              className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-amber-400">
                {isAm ? "የትምህርት ክፍሉን ተማሪ መመዝገብ" : "Register Department Student"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={studentForm.studentId}
                  onChange={(e) => setStudentForm({ ...studentForm, studentId: e.target.value })}
                  placeholder="Student ID (e.g. INU1600702)"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  value={studentForm.fullName}
                  onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })}
                  placeholder="Student Full Name"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <select
                  value={studentForm.gender}
                  onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value })}
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="M">Male (M)</option>
                  <option value="F">Female (F)</option>
                </select>
                <select
                  value={studentForm.yearOfStudy}
                  onChange={(e) => setStudentForm({ ...studentForm, yearOfStudy: e.target.value })}
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="1">Year 1</option>
                  <option value="2">Year 2</option>
                  <option value="3">Year 3</option>
                  <option value="4">Year 4</option>
                  <option value="5">Year 5</option>
                </select>
                <select
                  value={studentForm.semester}
                  onChange={(e) => setStudentForm({ ...studentForm, semester: e.target.value })}
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                </select>
                <input
                  type="password"
                  value={studentForm.password}
                  onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                  placeholder="Password (default student123)"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
              >
                {isAm ? "ተማሪ መዝግብ" : "Register Student"}
              </button>
            </form>

            <div className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-3">
                {isAm ? "የተመዘገቡ ተማሪዎች" : "Registered Students"} ({students.length})
              </h3>
              {students.length === 0 ? (
                <p className="text-slate-400 text-sm py-4 text-center">
                  {isAm ? "ምንም ተማሪ አልተመዘገበም (0)።" : "No students registered yet (0)."}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-300">
                        <th className="py-2.5 px-3">Student ID</th>
                        <th className="py-2.5 px-3">Full Name</th>
                        <th className="py-2.5 px-3">Year / Sem</th>
                        <th className="py-2.5 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s) => {
                        const sid = s.studentId || s.student_id || s.institution_student_id;
                        return (
                          <tr key={sid} className="border-b border-slate-800/70">
                            <td className="py-2.5 px-3 font-mono text-amber-300">{sid}</td>
                            <td className="py-2.5 px-3">{s.fullName || s.full_name}</td>
                            <td className="py-2.5 px-3">
                              Y{s.yearOfStudy || s.year_of_study || 1} / S{s.semester || 1}
                            </td>
                            <td className="py-2.5 px-3">
                              <button
                                type="button"
                                onClick={() => handleDeleteStudent(sid)}
                                className="px-3 py-1 rounded-lg bg-rose-600/25 hover:bg-rose-600/40 text-rose-200 text-xs"
                              >
                                {isAm ? "ሰርዝ" : "Delete"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: TEACHERS */}
        {activeTab === "teachers" && (
          <div className="space-y-6">
            <form
              onSubmit={handleRegisterTeacher}
              className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-amber-400">
                {isAm ? "መምህር መዝግብ" : "Register Teacher"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={teacherForm.staffCode}
                  onChange={(e) => setTeacherForm({ ...teacherForm, staffCode: e.target.value })}
                  placeholder="Teacher Code (e.g. TCH01)"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  value={teacherForm.fullName}
                  onChange={(e) => setTeacherForm({ ...teacherForm, fullName: e.target.value })}
                  placeholder="Teacher Full Name"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  value={teacherForm.specialization}
                  onChange={(e) => setTeacherForm({ ...teacherForm, specialization: e.target.value })}
                  placeholder="Specialization / Course Area"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="email"
                  value={teacherForm.email}
                  onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                  placeholder="Email (optional)"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="password"
                  value={teacherForm.password}
                  onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })}
                  placeholder="Password (default teacher123)"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
              >
                {isAm ? "መምህር መዝግብ" : "Save Teacher"}
              </button>
            </form>

            <div className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-3">
                {isAm ? "የተመዘገቡ መምህራን" : "Registered Teachers"} ({teachers.length})
              </h3>
              {teachers.length === 0 ? (
                <p className="text-slate-400 text-sm py-4 text-center">0</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {teachers.map((t, i) => (
                    <li
                      key={t.staffCode || t.staff_code || i}
                      className="bg-[#07162c] border border-slate-800 rounded-xl px-4 py-2.5 flex justify-between"
                    >
                      <span>
                        <strong className="text-amber-300">{t.staffCode || t.staff_code}</strong> —{" "}
                        {t.fullName || t.full_name}
                      </span>
                      <span className="text-slate-400 text-xs">{t.specialization || headDept}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: COURSES & ASSIGNMENT */}
        {activeTab === "courses" && (
          <div className="space-y-6">
            <form
              onSubmit={handleRegisterOrAssignCourse}
              className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-lg font-bold text-amber-400">
                {isAm ? "ኮርስ መዝግብ & ለመምህር መድብ" : "Register & Assign Course"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={courseForm.courseCode}
                  onChange={(e) => setCourseForm({ ...courseForm, courseCode: e.target.value })}
                  placeholder="Course Code (e.g. CS301)"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  value={courseForm.courseTitle}
                  onChange={(e) => setCourseForm({ ...courseForm, courseTitle: e.target.value })}
                  placeholder="Course Title"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={courseForm.creditHours}
                  onChange={(e) => setCourseForm({ ...courseForm, creditHours: e.target.value })}
                  placeholder="Credit Hours"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  type="text"
                  value={courseForm.assignedTeacherCode}
                  onChange={(e) => setCourseForm({ ...courseForm, assignedTeacherCode: e.target.value })}
                  placeholder="Assigned Teacher Code (optional)"
                  className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
              >
                {isAm ? "ኮርስ አስቀምጥ" : "Save Course"}
              </button>
            </form>

            <div className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-3">
                {isAm ? "የተመዘገቡ ኮርሶች" : "Registered Courses"} ({courses.length})
              </h3>
              {courses.length === 0 ? (
                <p className="text-slate-400 text-sm py-4 text-center">0</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {courses.map((c, i) => (
                    <li
                      key={c.courseCode || c.course_code || i}
                      className="bg-[#07162c] border border-slate-800 rounded-xl px-4 py-2.5 flex justify-between"
                    >
                      <span>
                        <strong className="text-amber-300">
                          {c.courseCode || c.course_code}
                        </strong>{" "}
                        — {c.courseTitle || c.course_title}
                      </span>
                      <span className="text-slate-400 text-xs">
                        Teacher: {c.assignedTeacherCode || c.assigned_teacher_code || "Unassigned"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: GRADES */}
        {activeTab === "grades" && (
          <form
            onSubmit={handleSendGrade}
            className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-amber-400">
              {isAm ? "ውጤት ላክ" : "Send Student Grade"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                value={gradeForm.studentId}
                onChange={(e) => setGradeForm({ ...gradeForm, studentId: e.target.value })}
                placeholder="Student ID"
                className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                value={gradeForm.courseCode}
                onChange={(e) => setGradeForm({ ...gradeForm, courseCode: e.target.value })}
                placeholder="Course Code"
                className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                value={gradeForm.componentName}
                onChange={(e) => setGradeForm({ ...gradeForm, componentName: e.target.value })}
                placeholder="Assessment (e.g. Final Exam)"
                className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="number"
                step="0.01"
                value={gradeForm.score}
                onChange={(e) => setGradeForm({ ...gradeForm, score: e.target.value })}
                placeholder="Score"
                className="rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
            >
              {isAm ? "ውጤት ላክ" : "Submit Grade"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
