import { useEffect, useState } from "react";

function __enforceNumbersOnly(val, allowDecimal = true) {
  const raw = String(val ?? "");
  if (!allowDecimal) return raw.replace(/[^0-9]/g, "");
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  return parts.length > 1 ? parts[0] + "." + parts.slice(1).join("") : cleaned;
}

function __enforceLettersOnly(val) {
  const raw = String(val ?? "");
  // Allow Latin letters, Ethiopic letters, spaces, apostrophes, and hyphens; block digits
  return raw.replace(/[0-9]/g, "").replace(/[^A-Za-zሀ-፿s'-]/g, "");
}

export default function RegistrarFormModal({
  formData,
  courses = [],
  onClose,
  onSubmitForm,
  lang = "am",
}) {
  const isAm = lang === "am";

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
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    if (!formData) return;
    setErrMsg("");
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

    const preselected = (Array.isArray(formData.courses) ? formData.courses : [])
      .map((c) => c.course_id || c.id)
      .filter(Boolean);
    setSelectedCourseIds(preselected);
  }, [formData]);

  if (!formData) return null;

  const safeCourses = Array.isArray(courses) ? courses : [];

  const toggleCourse = (courseId) => {
    setErrMsg("");
    setSelectedCourseIds((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const activeCourses =
    safeCourses.length > 0
      ? safeCourses.filter((c) => selectedCourseIds.includes(c.course_id || c.id))
      : Array.isArray(formData.courses)
      ? formData.courses
      : [];

  const rowsToRender = activeCourses.map((c, idx) => {
    const cp = Number(c.cp ?? 5);
    const lecHr = Number(c.lec_hr ?? (idx % 2 === 0 ? 3 : 2));
    const labHr = Number(c.lab_hr ?? (idx % 2 === 0 ? 0 : 3));
    const tutHr = Number(c.tut_hr ?? (idx % 3 === 0 ? 2 : 0));
    const hsHr = Number(c.hs_hr ?? lecHr + labHr + tutHr);
    return {
      course_title: c.course_title || c.title || c.course_name || "Course",
      course_code: c.course_code || c.code || "-",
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
    setErrMsg("");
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
    } catch (err) {
      setErrMsg(err?.message || (isAm ? "ፎርሙን መላክ አልተቻለም።" : "Failed to submit form."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={backdropStyle}>
      <form onSubmit={handleFormSubmit} style={modalCardStyle}>
        <div style={topBarStyle} className="d-print-none">
          <div>
            <span style={roleBadgeStyle}>
              ROLE: STUDENT — COURSE REGISTRATION REQUEST (APPROVED BY REGISTRAR STAFF)
            </span>
            <h5 style={{ margin: "6px 0 0", fontSize: 18, color: "#facc15" }}>
              {isAm
                ? "የተማሪ የኮርስ ምዝገባ ፎርም (Student Registrar Registration Form)"
                : "Student Registrar Registration Form (Fill & Register Directly)"}
            </h5>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="submit" disabled={submitting} style={primaryBtn}>
              {submitting
                ? isAm
                  ? "በመላክ ላይ..."
                  : "Registering..."
                : isAm
                ? "የምዝገባ ፎርም ላክ"
                : "Submit Registration Form"}
            </button>
            <button type="button" onClick={() => window.print()} style={darkBtn}>
              {isAm ? "አትም / PDF" : "Print / Save PDF"}
            </button>
            <button type="button" onClick={onClose} style={dangerBtn}>
              {isAm ? "ዝጋ" : "Close"}
            </button>
          </div>
        </div>

        <div style={uniHeaderStyle}>
          <h5 style={{ margin: 0, fontSize: 18, color: "#fff" }}>
            {formData.university || "INJIBARA UNIVERSITY"}
          </h5>
          <div style={{ fontSize: 14, color: "#cbd5e1", marginTop: 4 }}>
            {formData.college || "College of Engineering and Technology"}
          </div>
        </div>

        {errMsg && <div style={errorBanner}>{errMsg}</div>}

        <div style={grid3}>
          <div>
            <label style={labelStyle}>Stream</label>
            <input
              type="text"
              value={stream}
              onChange={(e) => setStream(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Adm. Classification</label>
            <select
              value={admClassification}
              onChange={(e) => setAdmClassification(e.target.value)}
              style={inputStyle}
            >
              <option value="Regular">Regular</option>
              <option value="Extension">Extension</option>
              <option value="Distance">Distance</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Program</label>
            <input
              type="text"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              style={inputStyle}
              required
            />
          </div>

          <div>
            <label style={labelStyle}>Year</label>
            <input
              type="number"
              min="1"
              max="6"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Semester</label>
            <input
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={labelStyle}>Ac. Year</label>
            <input
              type="text"
              value={acYear}
              onChange={(e) => setAcYear(e.target.value)}
              style={inputStyle}
              required
            />
          </div>
        </div>

        <div style={studentIdentityRow}>
          <div style={{ flex: "2 1 280px" }}>
            <label style={labelStyle}>Student&apos;s Name</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter full name"
              style={inputStyle}
              required
            />
          </div>
          <div style={{ flex: "1 1 180px" }}>
            <label style={labelStyle}>ID No.</label>
            <input
              type="text"
              value={idNo}
              onChange={(e) => setIdNo(e.target.value)}
              placeholder="e.g. IU/1600702 or auto"
              style={inputStyle}
            />
          </div>
        </div>

        {formData.is_late_registration && (
          <div style={warnBanner}>
            <strong>Late Registration Penalty Applied:</strong> {formData.penalty_fee} ETB
          </div>
        )}

        {safeCourses.length > 0 && (
          <div style={courseSelectorBox} className="d-print-none">
            <div style={{ fontWeight: 700, fontSize: 13, color: "#facc15", marginBottom: 8 }}>
              {isAm
                ? "ለምዝገባ የሚፈልጓቸውን ኮርሶች ይምረጡ፦"
                : "Select Courses to Register by Filling This Form:"}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
              {safeCourses.map((c) => {
                const cId = c.course_id || c.id;
                return (
                  <label key={cId} style={checkLabelStyle}>
                    <input
                      type="checkbox"
                      checked={selectedCourseIds.includes(cId)}
                      onChange={() => toggleCourse(cId)}
                    />
                    <span>
                      {c.code || c.course_code} - {c.title || c.course_name}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 8 }}>
          I am applying to be registered for the following courses.
        </div>

        <div style={{ overflowX: "auto", marginBottom: 16 }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Course Title</th>
                <th style={thStyle}>Course Code</th>
                <th style={thStyle}>CP</th>
                <th style={thStyle}>Lec. Hr</th>
                <th style={thStyle}>Lab. Hr</th>
                <th style={thStyle}>Tut. Hr</th>
                <th style={thStyle}>HS Hr</th>
                <th style={thStyle}>Category</th>
                <th style={thStyle}>Option</th>
                <th style={thStyle}>Remark</th>
              </tr>
            </thead>
            <tbody>
              {rowsToRender.length > 0 ? (
                rowsToRender.map((c, i) => (
                  <tr key={i}>
                    <td style={tdStyle}>{c.course_title}</td>
                    <td style={tdStyle}>{c.course_code}</td>
                    <td style={tdStyle}>{c.cp}</td>
                    <td style={tdStyle}>{c.lec_hr}</td>
                    <td style={tdStyle}>{c.lab_hr}</td>
                    <td style={tdStyle}>{c.tut_hr}</td>
                    <td style={tdStyle}>{c.hs_hr}</td>
                    <td style={tdStyle}>{c.category}</td>
                    <td style={tdStyle}>{c.option_type}</td>
                    <td style={tdStyle}>{c.remark}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10} style={{ ...tdStyle, textAlign: "center", color: "#94a3b8" }}>
                    Select at least one course above to include in registration.
                  </td>
                </tr>
              )}
              <tr style={{ background: "#0c2544", fontWeight: 700 }}>
                <td colSpan={2} style={tdStyle}>
                  Total
                </td>
                <td style={tdStyle}>{totals.cp}</td>
                <td style={tdStyle}>{totals.lec_hr}</td>
                <td style={tdStyle}>{totals.lab_hr}</td>
                <td style={tdStyle}>{totals.tut_hr}</td>
                <td style={tdStyle}>{totals.hs_hr}</td>
                <td colSpan={3} style={tdStyle}></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={grid3}>
          <div>
            <label style={labelStyle}>Advisor Name</label>
            <input
              type="text"
              value={advisorName}
              onChange={(e) => setAdvisorName(e.target.value)}
              style={inputStyle}
            />
            <div style={{ marginTop: 10, fontSize: 13, color: "#cbd5e1" }}>
              <strong>Sign.:</strong> ______________________
            </div>
          </div>

          <div style={{ fontSize: 13, color: "#cbd5e1" }}>
            <div>
              <strong>Registration Date:</strong>{" "}
              {formData.registration_date || new Date().toLocaleString("en-US")}
            </div>
            <div style={{ marginTop: 8 }}>
              <label style={labelStyle}>Semester Load</label>
              <input
                type="text"
                value={semesterLoad}
                onChange={(e) => setSemesterLoad(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div style={{ marginTop: 8 }}>
              <strong>Generated on:</strong>{" "}
              {formData.generated_on || new Date().toLocaleString("en-US")}
            </div>
          </div>

          <div style={{ fontSize: 13, color: "#cbd5e1" }}>
            <div>
              <strong>Student&apos;s Signature:</strong> ______________________
            </div>
            <div style={{ marginTop: 14 }}>
              <strong>Registrar:</strong> ______________________
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

const backdropStyle = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(2, 8, 18, 0.78)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
  zIndex: 1050,
  overflowY: "auto",
};

const modalCardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 22,
  width: "100%",
  maxWidth: 960,
  maxHeight: "94vh",
  overflowY: "auto",
  color: "#f8fafc",
  boxShadow: "0 20px 50px rgba(0, 0, 0, 0.65)",
};

const topBarStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  flexWrap: "wrap",
  gap: 12,
  marginBottom: 14,
  paddingBottom: 12,
  borderBottom: "1px solid #17355c",
};

const roleBadgeStyle = {
  display: "inline-block",
  background: "#0284c7",
  color: "#fff",
  padding: "3px 10px",
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 0.4,
};

const uniHeaderStyle = {
  textAlign: "center",
  borderBottom: "1px solid #17355c",
  paddingBottom: 10,
  marginBottom: 14,
};

const grid3 = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: 12,
  marginBottom: 14,
};

const studentIdentityRow = {
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
  borderTop: "1px solid #17355c",
  borderBottom: "1px solid #17355c",
  padding: "12px 0",
  marginBottom: 14,
};

const courseSelectorBox = {
  marginBottom: 14,
  padding: 12,
  borderRadius: 10,
  border: "1px solid #17355c",
  background: "#061529",
};

const checkLabelStyle = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  fontSize: 13,
  color: "#e2e8f0",
  cursor: "pointer",
};

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 700,
  color: "#cbd5e1",
  marginBottom: 5,
};

const inputStyle = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 13,
  boxSizing: "border-box",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 12,
};

const thStyle = {
  textAlign: "left",
  padding: "8px 8px",
  borderBottom: "1px solid #1e3a5f",
  background: "#061529",
  color: "#facc15",
};

const tdStyle = {
  padding: "7px 8px",
  borderBottom: "1px solid #122947",
  color: "#e2e8f0",
};

const errorBanner = {
  background: "#991b1b",
  color: "#fef2f2",
  padding: "9px 12px",
  borderRadius: 8,
  marginBottom: 12,
  fontSize: 13,
};

const warnBanner = {
  background: "#78350f",
  color: "#fef3c7",
  padding: "9px 12px",
  borderRadius: 8,
  marginBottom: 12,
  fontSize: 13,
};

const primaryBtn = {
  background: "#0284c7",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "8px 14px",
  fontWeight: 700,
  fontSize: 12,
  cursor: "pointer",
};

const darkBtn = {
  background: "#1e293b",
  color: "#fff",
  border: "1px solid #334155",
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
  padding: "8px 12px",
  fontWeight: 700,
  fontSize: 12,
  cursor: "pointer",
};