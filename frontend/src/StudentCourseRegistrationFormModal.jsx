import { useEffect, useState } from "react";

const API_BASE = "http://localhost:5000";

export default function StudentCourseRegistrationFormModal({
  isOpen = true,
  embedded = false,
  course = null,
  student = null,
  isAm = false,
  alreadyRegistered = false,
  existingRegistration = null,
  blockedInfo = null,
  onClose,
  onSubmitRegistrationForm,
  onDirectToHead,
}) {
  const [studentId, setStudentId] = useState(student?.institution_student_id || "");
  const [fullName, setFullName] = useState(student?.full_name || "");
  const [department, setDepartment] = useState(
    course?.department || student?.department || "Information Technology"
  );
  const [yearOfStudy, setYearOfStudy] = useState(String(student?.year_of_study || 1));
  const [semester, setSemester] = useState(String(student?.semester || 1));
  const [phone, setPhone] = useState(student?.phone || existingRegistration?.phone || "");
  const [newPassword, setNewPassword] = useState("");
  const [isAlreadyReg, setIsAlreadyReg] = useState(Boolean(alreadyRegistered));
  const [localMsg, setLocalMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setStudentId(student?.institution_student_id || "");
    setFullName(student?.full_name || "");
    setDepartment(course?.department || student?.department || "Information Technology");
    setYearOfStudy(String(student?.year_of_study || 1));
    setSemester(String(student?.semester || 1));
    setPhone(student?.phone || existingRegistration?.phone || "");
    setIsAlreadyReg(Boolean(alreadyRegistered));
    setLocalMsg("");
  }, [course, student, alreadyRegistered, existingRegistration, isOpen]);

  if (!isOpen) return null;

  const token =
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("token") ||
    "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalMsg("");

    if (isAlreadyReg) {
      setLocalMsg(
        isAm
          ? "አስቀድመው ተመዝግበዋል! (You already registered)"
          : "You already registered!"
      );
      return;
    }

    setSubmitting(true);
    try {
      if (newPassword.trim().length >= 4 && token) {
        await fetch(`${API_BASE}/api/student/password`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ new_password: newPassword.trim() }),
        });
      }

      if (onSubmitRegistrationForm) {
        const result = await onSubmitRegistrationForm({
          course_id: course?.course_id || null,
          registration_form: {
            institution_student_id: student?.institution_student_id || studentId.trim(),
            full_name: student?.full_name || fullName.trim(),
            department: student?.department || course?.department || department.trim(),
            year_of_study: Number(student?.year_of_study || yearOfStudy || 1),
            semester: Number(student?.semester || semester || 1),
            phone: phone.trim(),
            password_updated: Boolean(newPassword.trim().length >= 4),
          },
        });
        if (result?.alreadyRegistered) {
          setIsAlreadyReg(true);
        }
      }
      setNewPassword("");
    } finally {
      setSubmitting(false);
    }
  };

  const bodyContent = (
    <div
      className="card border-0 rounded-4 p-4 shadow-lg"
      style={{ backgroundColor: "#0a1d37", color: "#ffffff" }}
    >
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <span className="badge bg-info text-dark fw-bold mb-1">
            {isAm ? "የተማሪ ኮርስ ምዝገባ" : "STUDENT COURSE REGISTRATION"}
          </span>
          <h5 className="fw-bold mb-0">
            {course
              ? `${course.code} — ${course.title}`
              : isAm
              ? "የሴሚስተር ምዝገባ ቅጽ"
              : "Semester Course Registration Form"}
          </h5>
          <small className="text-light opacity-75">
            {isAm
              ? "ስልክ እና የይለፍ ቃል ብቻ ማስተካከል ይችላሉ (Only Phone & Password editable)"
              : "Only Phone Number and Password can be edited; other fields are read-only."}
          </small>
        </div>
        {!embedded && onClose && (
          <button type="button" className="btn btn-sm btn-outline-light" onClick={onClose}>
            ✕
          </button>
        )}
      </div>

      {(isAlreadyReg || localMsg) && (
        <div className="alert alert-warning text-dark fw-bold mb-3">
          {localMsg ||
            (isAm
              ? "አስቀድመው ተመዝግበዋል! (You already registered)"
              : "You already registered!")}
          {existingRegistration?.status ? ` — Status: ${existingRegistration.status}` : ""}
        </div>
      )}

      {blockedInfo && (
        <div className="alert alert-danger mb-3">
          <div className="fw-bold mb-1">
            {blockedInfo.message ||
              (isAm
                ? "3 ወይም ከዚያ በላይ 'F' ውጤት ስላለዎት ምዝገባው ተገድቧል።"
                : "Registration blocked due to 3 or more 'F' grades.")}
          </div>
          {onDirectToHead && (
            <button
              type="button"
              className="btn btn-sm btn-warning fw-bold mt-2"
              onClick={() => onDirectToHead(blockedInfo)}
            >
              {isAm ? "በቀጥታ ወደ Department Head ይሂዱ" : "Go Directly to Department Head"}
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="row g-3">
        <div className="col-md-6">
          <label className="form-label small text-info fw-semibold">
            Student ID (Read-only)
          </label>
          <input
            type="text"
            className="form-control form-control-sm bg-secondary text-white border-0"
            value={studentId}
            readOnly
            disabled
          />
        </div>
        <div className="col-md-6">
          <label className="form-label small text-info fw-semibold">
            Full Name (Read-only)
          </label>
          <input
            type="text"
            className="form-control form-control-sm bg-secondary text-white border-0"
            value={fullName}
            readOnly
            disabled
          />
        </div>
        <div className="col-md-6">
          <label className="form-label small text-info fw-semibold">
            Department (Read-only)
          </label>
          <input
            type="text"
            className="form-control form-control-sm bg-secondary text-white border-0"
            value={department}
            readOnly
            disabled
          />
        </div>
        <div className="col-md-3">
          <label className="form-label small text-info fw-semibold">Year (Read-only)</label>
          <select
            className="form-select form-select-sm bg-secondary text-white border-0"
            value={yearOfStudy}
            disabled
          >
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
            <option value="5">Year 5</option>
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label small text-info fw-semibold">Semester (Read-only)</label>
          <select
            className="form-select form-select-sm bg-secondary text-white border-0"
            value={semester}
            disabled
          >
            <option value="1">Sem 1</option>
            <option value="2">Sem 2</option>
          </select>
        </div>

        <div className="col-md-6">
          <label className="form-label small text-warning fw-bold">
            {isAm ? "ስልክ ቁጥር (Phone Number — Editable)" : "Phone Number (Editable)"}
          </label>
          <input
            type="text"
            className="form-control form-control-sm bg-dark text-white border-info"
            placeholder="09..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label small text-warning fw-bold">
            {isAm ? "አዲስ የይለፍ ቃል (New Password — Editable)" : "New Password (Editable)"}
          </label>
          <input
            type="password"
            className="form-control form-control-sm bg-dark text-white border-info"
            placeholder="Optional (min 4 chars)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        <div className="col-12 mt-2">
          <button
            type="submit"
            className={`btn btn-sm fw-bold w-100 ${
              isAlreadyReg ? "btn-secondary" : "btn-info"
            }`}
            disabled={submitting || isAlreadyReg}
          >
            {isAlreadyReg
              ? isAm
                ? "አስቀድመው ተመዝግበዋል (Already Registered)"
                : "You already registered"
              : submitting
              ? isAm
                ? "በመላክ ላይ..."
                : "Submitting..."
              : isAm
              ? "ምዝገባ አስገባ (Register)"
              : "Submit Registration"}
          </button>
        </div>
      </form>
    </div>
  );

  if (embedded) {
    return bodyContent;
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.72)", zIndex: 1050 }}
    >
      <div className="w-100" style={{ maxWidth: 640 }}>
        {bodyContent}
      </div>
    </div>
  );
}