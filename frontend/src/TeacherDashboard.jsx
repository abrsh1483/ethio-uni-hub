import React, { useEffect, useState } from "react";

const API_BASE = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_BASE) || "https://ethio-uni-hub.onrender.com/api";

export default function TeacherDashboard({ user, token, lang = "am", onLogout }) {
  const isAm = lang !== "en";

  const staffCode = user?.staffCode || user?.staff_code || user?.username || "TCH";
  const teacherName = user?.fullName || user?.full_name || user?.name || staffCode;
  const department = user?.department || "Information Technology";

  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [componentName, setComponentName] = useState("Mid Exam");
  const [score, setScore] = useState("");
  const [submittedGrades, setSubmittedGrades] = useState([]);

  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: "Bearer " + token } : {}),
  };

  async function loadTeacherWorkspace() {
    setLoading(true);
    setErrorMsg("");
    try {
      const qDept = encodeURIComponent(department);
      const qStaff = encodeURIComponent(staffCode);

      const [coRes, stRes] = await Promise.allSettled([
        fetch(`${API_BASE}/head/courses?department=${qDept}&teacherCode=${qStaff}`, { headers }),
        fetch(`${API_BASE}/head/students?department=${qDept}`, { headers }),
      ]);

      if (coRes.status === "fulfilled" && coRes.value.ok) {
        const d = await coRes.value.json();
        const list = Array.isArray(d) ? d : Array.isArray(d?.courses) ? d.courses : [];
        setCourses(list);
        if (!selectedCourse && list.length > 0) {
          setSelectedCourse(list[0].courseCode || list[0].course_code || "");
        }
      } else {
        setCourses([]);
      }

      if (stRes.status === "fulfilled" && stRes.value.ok) {
        const d = await stRes.value.json();
        const list = Array.isArray(d) ? d : Array.isArray(d?.students) ? d.students : [];
        setStudents(list);
        if (!selectedStudent && list.length > 0) {
          setSelectedStudent(list[0].studentId || list[0].student_id || list[0].institution_student_id || "");
        }
      } else {
        setStudents([]);
      }
    } catch (err) {
      setErrorMsg(err.message || (isAm ? "መረጃ ማምጣት አልተቻለም።" : "Failed to load teacher data."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeacherWorkspace();
  }, [staffCode, department]);

  async function handleSubmitGrade(e) {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");

    const sid = selectedStudent.trim();
    const cCode = selectedCourse.trim();
    const numScore = Number(score);

    if (!sid || !cCode || score === "" || Number.isNaN(numScore)) {
      setErrorMsg(
        isAm
          ? "እባክዎ ተማሪ፣ ኮርስ እና ትክክለኛ ውጤት ያስገቡ።"
          : "Please select a student, course, and valid score."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/head/grades`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          studentId: sid,
          student_id: sid,
          courseCode: cCode,
          course_code: cCode,
          componentName: componentName.trim() || "Mid Exam",
          score: numScore,
          teacherCode: staffCode,
          teacherName,
          department,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.message || (isAm ? "ውጤት መላክ አልተቻለም።" : "Failed to submit grade."));
        return;
      }

      setSubmittedGrades((prev) => [
        {
          id: Date.now(),
          studentId: sid,
          courseCode: cCode,
          componentName: componentName.trim() || "Mid Exam",
          score: numScore,
        },
        ...prev,
      ]);
      setScore("");
      setNotice(
        isAm
          ? `የ ${sid} ውጤት (${cCode}) በ MySQL ተመዝግቧል።`
          : `Grade for ${sid} (${cCode}) saved to MySQL.`
      );
    } catch (err) {
      setErrorMsg(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#061224] text-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-block bg-sky-400 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full uppercase">
                {isAm ? "መምህር (INSTRUCTOR)" : "INSTRUCTOR DASHBOARD"}
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-white mt-2">
                {teacherName} ({staffCode})
              </h1>
              <p className="text-slate-300 text-sm mt-1">{department}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadTeacherWorkspace}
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

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
            <div className="bg-[#07162c] border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400">
                {isAm ? "የተመደቡ ኮርሶች" : "Assigned Courses"}
              </div>
              <div className="text-2xl font-bold text-amber-400 mt-1">{courses.length}</div>
            </div>
            <div className="bg-[#07162c] border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400">
                {isAm ? "የዲፓርትመንት ተማሪዎች" : "Department Students"}
              </div>
              <div className="text-2xl font-bold text-amber-400 mt-1">{students.length}</div>
            </div>
            <div className="bg-[#07162c] border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400">
                {isAm ? "የተላኩ ውጤቶች (Session)" : "Grades Submitted (Session)"}
              </div>
              <div className="text-2xl font-bold text-amber-400 mt-1">{submittedGrades.length}</div>
            </div>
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

        {/* Grade Entry Form */}
        <form
          onSubmit={handleSubmitGrade}
          className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-amber-400">
            {isAm ? "የተማሪ ውጤት መመዝገብ እና መላክ" : "Submit Student Grade"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                {isAm ? "ተማሪ (Student ID)" : "Student"}
              </label>
              <input
                list="teacher-student-ids"
                type="text"
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                placeholder="Student ID"
                className="w-full rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
              <datalist id="teacher-student-ids">
                {students.map((s) => {
                  const id = s.studentId || s.student_id || s.institution_student_id;
                  return <option key={id} value={id}>{s.fullName || s.full_name}</option>;
                })}
              </datalist>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                {isAm ? "ኮርስ (Course Code)" : "Course"}
              </label>
              <input
                list="teacher-course-codes"
                type="text"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                placeholder="Course Code"
                className="w-full rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
              <datalist id="teacher-course-codes">
                {courses.map((c) => {
                  const code = c.courseCode || c.course_code;
                  return <option key={code} value={code}>{c.courseTitle || c.course_title}</option>;
                })}
              </datalist>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                {isAm ? "የምዘና አይነት" : "Assessment"}
              </label>
              <input
                type="text"
                value={componentName}
                onChange={(e) => setComponentName(e.target.value)}
                placeholder="Mid Exam / Final Exam"
                className="w-full rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                {isAm ? "ውጤት (Score)" : "Score"}
              </label>
              <input
                type="number"
                step="0.01"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="0 - 100"
                className="w-full rounded-xl bg-[#07162c] border border-slate-700 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
          >
            {isAm ? "ውጤት ላክ" : "Submit Grade"}
          </button>
        </form>

        {/* Courses & Recent Grades */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-3">
              {isAm ? "ኮርሶች" : "Courses"} ({courses.length})
            </h3>
            {courses.length === 0 ? (
              <p className="text-slate-400 text-sm">0</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {courses.map((c, i) => (
                  <li
                    key={c.courseCode || c.course_code || i}
                    className="bg-[#07162c] border border-slate-800 rounded-xl px-4 py-2.5 flex justify-between"
                  >
                    <span>
                      <strong className="text-amber-300">{c.courseCode || c.course_code}</strong> —{" "}
                      {c.courseTitle || c.course_title}
                    </span>
                    <span className="text-slate-400 text-xs">
                      {c.creditHours || c.credit_hours || 3} Cr
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-[#0b1d38] border border-slate-800 rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-3">
              {isAm ? "በቅርብ የተላኩ ውጤቶች" : "Recently Submitted Grades"} ({submittedGrades.length})
            </h3>
            {submittedGrades.length === 0 ? (
              <p className="text-slate-400 text-sm">0</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {submittedGrades.map((g) => (
                  <li
                    key={g.id}
                    className="bg-[#07162c] border border-slate-800 rounded-xl px-4 py-2.5 flex justify-between"
                  >
                    <span>
                      <strong className="text-amber-300">{g.studentId}</strong> • {g.courseCode} ({g.componentName})
                    </span>
                    <span className="font-bold text-emerald-400">{g.score}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
