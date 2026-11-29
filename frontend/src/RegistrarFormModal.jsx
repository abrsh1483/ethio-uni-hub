import { useEffect, useState } from "react";

export default function RegistrarFormModal({
  formData,
  courses = [],
  onClose,
  onSubmitForm,
}) {
  const [studentName, setStudentName] = useState("");
  const [idNo, setIdNo] = useState("");
  const [stream, setStream] = useState("Information Technology");
  const [admClassification, setAdmClassification] = useState("Regular");
  const [program, setProgram] = useState("Degree");
  const [year, setYear] = useState(1);
  const [semester, setSemester] = useState("II");
  const [acYear, setAcYear] = useState("2025/2026");
  const [advisorName, setAdvisorName] = useState("Academic Advisor");
  const [semesterLoad, setSemesterLoad] = useState("Normal Load");
  const [selectedCourseIds, setSelectedCourseIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!formData) return;
    setStudentName(formData.student_name || "");
    setIdNo(formData.id_no || "");
    setStream(formData.stream || "Information Technology");
    setAdmClassification(formData.adm_classification || "Regular");
    setProgram(formData.program || "Degree");
    setYear(formData.year || 1);
    setSemester(formData.semester || "II");
    setAcYear(formData.ac_year || "2025/2026");
    setAdvisorName(formData.advisor_name || "Academic Advisor");
    setSemesterLoad(formData.semester_load || "Normal Load");

    const preselected = (formData.courses || [])
      .map((c) => c.course_id)
      .filter(Boolean);
    setSelectedCourseIds(preselected);
  }, [formData]);

  if (!formData) return null;

  const toggleCourse = (courseId) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const activeCourses =
    courses.length > 0
      ? courses.filter((c) => selectedCourseIds.includes(c.course_id))
      : formData.courses || [];

  const rowsToRender = activeCourses.map((c, idx) => {
    const cp = Number(c.cp ?? 5);
    const lecHr = Number(c.lec_hr ?? (idx % 2 === 0 ? 3 : 2));
    const labHr = Number(c.lab_hr ?? (idx % 2 === 0 ? 0 : 3));
    const tutHr = Number(c.tut_hr ?? (idx % 3 === 0 ? 2 : 0));
    const hsHr = Number(c.hs_hr ?? lecHr + labHr + tutHr);
    return {
      course_title: c.course_title || c.title,
      course_code: c.course_code || c.code,
      cp,
      lec_hr: lecHr,
      lab_hr: labHr,
      tut_hr: tutHr,
      hs_hr: hsHr,
      category: c.category || "Major Course",
      option_type: c.option_type || "Compulsory",
      remark: c.remark || "",
    };
  });

  const totals = rowsToRender.reduce(
    (acc, item) => {
      acc.cp += item.cp;
      acc.lec_hr += item.lec_hr;
      acc.lab_hr += item.lab_hr;
      acc.tut_hr += item.tut_hr;
      acc.hs_hr += item.hs_hr;
      return acc;
    },
    { cp: 0, lec_hr: 0, lab_hr: 0, tut_hr: 0, hs_hr: 0 }
  );

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!onSubmitForm) return;
    setSubmitting(true);
    try {
      await onSubmitForm({
        student_name: studentName.trim(),
        id_no: idNo.trim(),
        stream: stream.trim(),
        adm_classification: admClassification,
        program: program.trim(),
        year: Number(year || 1),
        semester: semester.trim(),
        ac_year: acYear.trim(),
        advisor_name: advisorName.trim(),
        semester_load: semesterLoad.trim(),
        course_ids: selectedCourseIds,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: "rgba(0,0,0,0.65)", zIndex: 1050, overflowY: "auto" }}
    >
      <form
        onSubmit={handleFormSubmit}
        className="bg-white rounded-3 shadow-lg p-4 w-100"
        style={{ maxWidth: 940, maxHeight: "94vh", overflowY: "auto", color: "#111" }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3 d-print-none">
          <h5 className="fw-bold mb-0">
            Student Registrar Registration Form (Fill & Register Directly)
          </h5>
          <div className="d-flex gap-2">
            <button type="submit" className="btn btn-sm btn-primary" disabled={submitting}>
              {submitting ? "Registering..." : "Submit Registration Form"}
            </button>
            <button type="button" className="btn btn-sm btn-dark" onClick={() => window.print()}>
              Print / Save PDF
            </button>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="text-center border-bottom pb-2 mb-3">
          <h5 className="fw-bold mb-0">{formData.university || "INJIBARA UNIVERSITY"}</h5>
          <div className="fw-semibold">
            {formData.college || "College of Engineering and Technology"}
          </div>
        </div>

        <div className="row g-2 small mb-3">
          <div className="col-md-4">
            <label className="form-label fw-bold mb-1">Stream</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={stream}
              onChange={(e) => setStream(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold mb-1">Adm. Classification</label>
            <select
              className="form-select form-select-sm"
              value={admClassification}
              onChange={(e) => setAdmClassification(e.target.value)}
            >
              <option value="Regular">Regular</option>
              <option value="Extension">Extension</option>
              <option value="Distance">Distance</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold mb-1">Program</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label fw-bold mb-1">Year</label>
            <input
              type="number"
              min="1"
              max="6"
              className="form-control form-control-sm"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold mb-1">Semester</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label fw-bold mb-1">Ac. Year</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={acYear}
              onChange={(e) => setAcYear(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="row g-2 small border-top border-bottom py-2 mb-3">
          <div className="col-md-7">
            <label className="form-label fw-bold mb-1">Student&apos;s Name</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter full name"
              required
            />
          </div>
          <div className="col-md-5">
            <label className="form-label fw-bold mb-1">ID No.</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={idNo}
              onChange={(e) => setIdNo(e.target.value)}
              placeholder="e.g. IU/1600702 or auto"
            />
          </div>
        </div>

        {formData.is_late_registration && (
          <div className="alert alert-warning py-2 small">
            <strong>Late Registration Penalty Applied:</strong> {formData.penalty_fee} ETB
          </div>
        )}

        {courses.length > 0 && (
          <div className="mb-3 p-2 border rounded bg-light small d-print-none">
            <div className="fw-bold mb-1">
              Select Courses to Register by Filling This Form:
            </div>
            <div className="d-flex flex-wrap gap-3">
              {courses.map((c) => (
                <label key={c.course_id} className="form-check-label d-flex align-items-center gap-1">
                  <input
                    type="checkbox"
                    className="form-check-input mt-0"
                    checked={selectedCourseIds.includes(c.course_id)}
                    onChange={() => toggleCourse(c.course_id)}
                  />
                  <span>
                    {c.code} - {c.title}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="small mb-2">
          I am applying to be registered for the following courses.
        </div>

        <div className="table-responsive mb-3">
          <table className="table table-bordered table-sm align-middle small mb-0">
            <thead className="table-light">
              <tr>
                <th>Course Title</th>
                <th>Course Code</th>
                <th>CP</th>
                <th>Lec. Hr</th>
                <th>Lab. Hr</th>
                <th>Tut. Hr</th>
                <th>HS Hr</th>
                <th>Category</th>
                <th>Option</th>
                <th>Remark</th>
              </tr>
            </thead>
            <tbody>
              {rowsToRender.length > 0 ? (
                rowsToRender.map((c, i) => (
                  <tr key={i}>
                    <td>{c.course_title}</td>
                    <td>{c.course_code}</td>
                    <td>{c.cp}</td>
                    <td>{c.lec_hr}</td>
                    <td>{c.lab_hr}</td>
                    <td>{c.tut_hr}</td>
                    <td>{c.hs_hr}</td>
                    <td>{c.category}</td>
                    <td>{c.option_type}</td>
                    <td>{c.remark}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" className="text-center text-muted">
                    Select at least one course above to include in registration.
                  </td>
                </tr>
              )}
              <tr className="fw-bold table-secondary">
                <td colSpan="2">Total</td>
                <td>{totals.cp}</td>
                <td>{totals.lec_hr}</td>
                <td>{totals.lab_hr}</td>
                <td>{totals.tut_hr}</td>
                <td>{totals.hs_hr}</td>
                <td colSpan="3"></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="row g-2 small pt-2">
          <div className="col-md-4">
            <label className="form-label fw-bold mb-1">Advisor Name</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={advisorName}
              onChange={(e) => setAdvisorName(e.target.value)}
            />
            <div className="mt-2">
              <strong>Sign.:</strong> ______________________
            </div>
          </div>
          <div className="col-md-4">
            <div>
              <strong>Registration Date:</strong>{" "}
              {formData.registration_date || new Date().toLocaleString("en-US")}
            </div>
            <div className="mt-2">
              <label className="form-label fw-bold mb-1">Semester Load</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={semesterLoad}
                onChange={(e) => setSemesterLoad(e.target.value)}
              />
            </div>
            <div className="mt-2">
              <strong>Generated on:</strong>{" "}
              {formData.generated_on || new Date().toLocaleString("en-US")}
            </div>
          </div>
          <div className="col-md-4">
            <div>
              <strong>Student&apos;s Signature:</strong> ______________________
            </div>
            <div className="mt-3">
              <strong>Registrar:</strong> ______________________
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
