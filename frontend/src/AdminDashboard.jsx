import { useEffect, useState } from "react";

export default function AdminDashboard({
  staffUser,
  dashboardData,
  governance,
  freshmen = [],
  integrityLogs = [],
  courses = [],
  accounts = [],
  lang,
  onCreateAccount,
  onUpdateAccount,
  onDeleteAccount,
  onCreateCourse,
  onToggleGradePermission,
  onAssignAlphabeticalIds,
  onRunPlacementByScore,
  onRefresh,
}) {
  const isAm = lang === "am";
  const [section, setSection] = useState("control");
  const [orderMode, setOrderMode] = useState("alpha"); // "alpha" | "score"

  const [myName, setMyName] = useState(staffUser?.full_name || "");
  const [myDept, setMyDept] = useState(staffUser?.department || "Administration");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [idPrefix, setIdPrefix] = useState(governance?.id_prefix || "IU2026");

  // Add student with Entrance + Sem1 + Sem2 + COC scores
  const [freshName, setFreshName] = useState("");
  const [entranceScore, setEntranceScore] = useState("");
  const [sem1Score, setSem1Score] = useState("");
  const [sem2Score, setSem2Score] = useState("");
  const [cocScore, setCocScore] = useState("");

  // Edit score breakdown modal/inline state
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editEntrance, setEditEntrance] = useState("0");
  const [editSem1, setEditSem1] = useState("0");
  const [editSem2, setEditSem2] = useState("0");
  const [editCoc, setEditCoc] = useState("0");

  // Admin department list form
  const [deptCode, setDeptCode] = useState("");
  const [deptTitle, setDeptTitle] = useState("");

  // Authority account CRUD form
  const [editingId, setEditingId] = useState(null);
  const [staffCode, setStaffCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("head");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    setMyName(staffUser?.full_name || "");
    setMyDept(staffUser?.department || "Administration");
  }, [staffUser]);

  useEffect(() => {
    if (governance?.id_prefix) setIdPrefix(governance.id_prefix);
  }, [governance]);

  const authToken = () => localStorage.getItem("ethio_uni_token");

  const handleSaveMyProfile = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/api/staff/me/profile", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${authToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: myName,
        department: myDept,
        current_password: currentPassword || undefined,
        new_password: newPassword || undefined,
      }),
    });
    const data = await res.json();
    alert(data.message || data.error);
    if (res.ok && data.staff) {
      localStorage.setItem("ethio_uni_staff", JSON.stringify(data.staff));
      setCurrentPassword("");
      setNewPassword("");
      await onRefresh();
    }
  };

  const resetAuthorityForm = () => {
    setEditingId(null);
    setStaffCode("");
    setFullName("");
    setEmail("");
    setRole("head");
    setDepartment("");
    setPassword("");
  };

  const handleAuthoritySubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      const ok = await onUpdateAccount(editingId, {
        full_name: fullName,
        email,
        role,
        department,
        password: password || undefined,
      });
      if (ok) resetAuthorityForm();
    } else {
      const ok = await onCreateAccount({
        staff_code: staffCode,
        full_name: fullName,
        email,
        role,
        department,
        password,
      });
      if (ok) resetAuthorityForm();
    }
  };

  const startEditAuthority = (acc) => {
    setEditingId(acc.authority_id);
    setStaffCode(acc.staff_code);
    setFullName(acc.full_name);
    setEmail(acc.email || "");
    setRole(acc.role);
    setDepartment(acc.department);
    setPassword("");
  };

  const handleAddDepartmentSubmit = async (e) => {
    e.preventDefault();
    if (!deptCode.trim() || !deptTitle.trim()) return;
    const ok = await onCreateCourse({
      code: deptCode.trim().toUpperCase(),
      title: deptTitle.trim(),
      modality: "regular",
    });
    if (ok) {
      setDeptCode("");
      setDeptTitle("");
    }
  };

  const handleAddStudentWithScores = async (e) => {
    e.preventDefault();
    if (!freshName.trim()) return;
    const res = await fetch("http://localhost:5000/api/system/freshmen", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: freshName.trim(),
        entrance_score: Number(entranceScore || 0),
        sem1_score: Number(sem1Score || 0),
        sem2_score: Number(sem2Score || 0),
        coc_score: Number(cocScore || 0),
      }),
    });
    const data = await res.json();
    alert(data.message || data.error);
    if (res.ok) {
      setFreshName("");
      setEntranceScore("");
      setSem1Score("");
      setSem2Score("");
      setCocScore("");
      await onRefresh();
    }
  };

  const startEditStudentScores = (st) => {
    setEditingStudentId(st.intake_id);
    setEditEntrance(String(st.entrance_score ?? 0));
    setEditSem1(String(st.sem1_score ?? 0));
    setEditSem2(String(st.sem2_score ?? 0));
    setEditCoc(String(st.coc_score ?? 0));
  };

  const saveStudentScores = async (intakeId) => {
    const res = await fetch(`http://localhost:5000/api/system/freshmen/${intakeId}/scores`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${authToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        entrance_score: Number(editEntrance || 0),
        sem1_score: Number(editSem1 || 0),
        sem2_score: Number(editSem2 || 0),
        coc_score: Number(editCoc || 0),
      }),
    });
    const data = await res.json();
    alert(data.message || data.error);
    if (res.ok) {
      setEditingStudentId(null);
      await onRefresh();
    }
  };

  const sortedFreshmen = [...freshmen].sort((a, b) => {
    if (orderMode === "score") {
      return Number(b.cumulative_score || 0) - Number(a.cumulative_score || 0);
    }
    return String(a.full_name || "").localeCompare(String(b.full_name || ""));
  });

  const gradesAllowed = Number(governance?.results_visible) === 1;
  const metrics = dashboardData?.metrics || {};

  return (
    <div className="container py-4">
      <div className="card border-0 shadow-sm rounded-4 mb-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-danger mb-1">ADMIN ONLY — SYSTEM ORDER, ID & PLACEMENT</span>
            <h3 className="fw-bold mb-0">
              {isAm ? "የአስተዳዳሪ (Admin) ዳሽቦርድ" : "Administrator Control Dashboard"}
            </h3>
            <small className="text-muted">
              {staffUser?.full_name} ({staffUser?.staff_code}) • {staffUser?.department}
            </small>
          </div>
          <button className="btn btn-outline-dark btn-sm rounded-pill" onClick={onRefresh}>
            {isAm ? "አድስ" : "Refresh"}
          </button>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-md-3">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">{isAm ? "የተማሪዎች ዝርዝር ብዛት" : "Student List Count"}</div>
              <div className="fs-4 fw-bold">{freshmen.length}</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">{isAm ? "የዲፓርትመንቶች ዝርዝር" : "Admin Departments"}</div>
              <div className="fs-4 fw-bold text-primary">{courses.length}</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">{isAm ? "የውጤት እይታ" : "Grade Viewing"}</div>
              <div className={`fs-6 fw-bold ${gradesAllowed ? "text-success" : "text-danger"}`}>
                {gradesAllowed
                  ? isAm
                    ? "ተፈቅዷል (ALLOWED)"
                    : "ALLOWED"
                  : isAm
                  ? "ተዘግቷል (LOCKED)"
                  : "LOCKED"}
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">{isAm ? "የኩረጃ ጥቆማ" : "Flagged Exams"}</div>
              <div className="fs-4 fw-bold text-danger">{metrics.flagged_exams ?? 0}</div>
            </div>
          </div>
        </div>
      </div>

      <ul className="nav nav-pills mb-3 flex-wrap gap-2">
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill ${
              section === "control" ? "active bg-danger" : "bg-white text-dark border"
            }`}
            onClick={() => setSection("control")}
          >
            {isAm
              ? "የተማሪ ዝርዝር፣ ID፣ ድምር ውጤት እና ዲፓርትመንት ምደባ"
              : "Student Order, Auto ID, Cumulative Score & Placement"}
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill ${
              section === "accounts" ? "active bg-danger" : "bg-white text-dark border"
            }`}
            onClick={() => setSection("accounts")}
          >
            {isAm ? "Head / Dean / Staff አስተዳደር" : "Manage Head, Dean & Staff"}
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill ${
              section === "profile" ? "active bg-danger" : "bg-white text-dark border"
            }`}
            onClick={() => setSection("profile")}
          >
            {isAm ? "የራሴ Profile እና Password" : "My Profile & Password"}
          </button>
        </li>
      </ul>

      {section === "control" && (
        <div className="row g-4">
          {/* Left column: Admin Departments List + Add Student Scores + Grade Visibility */}
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
              <h5 className="fw-bold mb-2">
                {isAm ? "1. የዲፓርትመንቶች ዝርዝር ጨምር (Department List)" : "1. Add Departments for Placement"}
              </h5>
              <p className="small text-muted">
                {isAm
                  ? "ድምር ውጤት ከተሰላ በኋላ ተማሪዎች ከዚህ በታች ከተጨመሩት ዲፓርትመንቶች በራሱ ይመደባሉ።"
                  : "Students are automatically assigned to departments added here based on cumulative score."}
              </p>
              <form onSubmit={handleAddDepartmentSubmit} className="row g-2 mb-3">
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Code (CS)"
                    value={deptCode}
                    onChange={(e) => setDeptCode(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-5">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Department Name"
                    value={deptTitle}
                    onChange={(e) => setDeptTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <button type="submit" className="btn btn-dark w-100">
                    {isAm ? "ጨምር" : "Add"}
                  </button>
                </div>
              </form>
              <div className="d-flex flex-wrap gap-1">
                {courses.map((c) => (
                  <span key={c.course_id} className="badge bg-light text-dark border">
                    {c.code}: {c.title}
                  </span>
                ))}
              </div>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
              <h5 className="fw-bold mb-2">
                {isAm
                  ? "2. ተማሪ እና ውጤት ጨምር (Entrance + Sem1 + Sem2 + COC)"
                  : "2. Add Student & Score Components"}
              </h5>
              <form onSubmit={handleAddStudentWithScores}>
                <div className="mb-2">
                  <label className="form-label small">{isAm ? "የተማሪ ሙሉ ስም" : "Student Full Name"}</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Abebe Bikila"
                    value={freshName}
                    onChange={(e) => setFreshName(e.target.value)}
                    required
                  />
                </div>
                <div className="row g-2 mb-2">
                  <div className="col-6">
                    <label className="form-label small">Entrance Score</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={entranceScore}
                      onChange={(e) => setEntranceScore(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small">1st Year Sem 1</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={sem1Score}
                      onChange={(e) => setSem1Score(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small">1st Year Sem 2</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={sem2Score}
                      onChange={(e) => setSem2Score(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small">COC Score</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={cocScore}
                      onChange={(e) => setCocScore(e.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary fw-bold w-100">
                  {isAm ? "ተማሪን በዝርዝር ጨምር" : "Add Student to System List"}
                </button>
              </form>
            </div>

            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h6 className="fw-bold mb-2">
                {isAm ? "የውጤት እይታ እና ID Prefix" : "Grade Visibility & ID Prefix"}
              </h6>
              <div className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control"
                  value={idPrefix}
                  onChange={(e) => setIdPrefix(e.target.value)}
                />
                <button
                  className={`btn fw-bold ${gradesAllowed ? "btn-danger" : "btn-success"}`}
                  onClick={() => onToggleGradePermission(!gradesAllowed, idPrefix)}
                >
                  {gradesAllowed ? "Lock Grades" : "Allow Grades"}
                </button>
              </div>
            </div>
          </div>

          {/* Right column: Admin Student List, Auto ID, Cumulative Score & Auto Department Assignment */}
          <div className="col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                  <h5 className="fw-bold mb-0">
                    {isAm
                      ? "3. የአስተዳዳሪ ተማሪዎች ዝርዝር፣ ቅደም ተከተል፣ ID እና ዲፓርትመንት"
                      : "3. Admin Student List: Auto ID, Cumulative Score & Department"}
                  </h5>
                  <small className="text-muted">
                    Cumulative = Entrance + 1st Year Sem1 + 1st Year Sem2 + COC
                  </small>
                </div>
                <div className="d-flex gap-2">
                  <button
                    className={`btn btn-sm ${orderMode === "alpha" ? "btn-dark" : "btn-outline-dark"}`}
                    onClick={() => setOrderMode("alpha")}
                  >
                    Order A–Z
                  </button>
                  <button
                    className={`btn btn-sm ${orderMode === "score" ? "btn-dark" : "btn-outline-dark"}`}
                    onClick={() => setOrderMode("score")}
                  >
                    Order by Cumulative
                  </button>
                </div>
              </div>

              <div className="d-flex gap-2 flex-wrap mb-3">
                <button
                  className="btn btn-outline-primary btn-sm fw-bold"
                  onClick={() => onAssignAlphabeticalIds(idPrefix)}
                >
                  {isAm ? "በራሱ ID ስጥ (Auto Assign ID A–Z)" : "Auto Assign Student IDs (A–Z)"}
                </button>
                <button className="btn btn-success btn-sm fw-bold" onClick={onRunPlacementByScore}>
                  {isAm
                    ? "በድምር ውጤት ዲፓርትመንት መድብ (Auto Assign Dept)"
                    : "Auto Assign Department by Cumulative Score"}
                </button>
              </div>

              <div className="table-responsive">
                <table className="table table-bordered table-sm align-middle">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Student Name</th>
                      <th>Auto ID</th>
                      <th>Ent</th>
                      <th>S1</th>
                      <th>S2</th>
                      <th>COC</th>
                      <th>Cumulative</th>
                      <th>Assigned Dept</th>
                      <th>Edit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedFreshmen.map((f, idx) => {
                      const isEditing = editingStudentId === f.intake_id;
                      return (
                        <tr key={f.intake_id}>
                          <td>{idx + 1}</td>
                          <td className="fw-semibold">{f.full_name}</td>
                          <td>
                            <span className="badge bg-secondary">{f.assigned_student_id || "-"}</span>
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.01"
                                className="form-control form-control-sm"
                                style={{ width: 65 }}
                                value={editEntrance}
                                onChange={(e) => setEditEntrance(e.target.value)}
                              />
                            ) : (
                              f.entrance_score ?? 0
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.01"
                                className="form-control form-control-sm"
                                style={{ width: 65 }}
                                value={editSem1}
                                onChange={(e) => setEditSem1(e.target.value)}
                              />
                            ) : (
                              f.sem1_score ?? 0
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.01"
                                className="form-control form-control-sm"
                                style={{ width: 65 }}
                                value={editSem2}
                                onChange={(e) => setEditSem2(e.target.value)}
                              />
                            ) : (
                              f.sem2_score ?? 0
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.01"
                                className="form-control form-control-sm"
                                style={{ width: 65 }}
                                value={editCoc}
                                onChange={(e) => setEditCoc(e.target.value)}
                              />
                            ) : (
                              f.coc_score ?? 0
                            )}
                          </td>
                          <td className="fw-bold text-primary">{f.cumulative_score ?? 0}</td>
                          <td>
                            <span className="badge bg-info text-dark">
                              {f.assigned_department || f.assigned_course_code || "Pending"}
                            </span>
                          </td>
                          <td>
                            {isEditing ? (
                              <button
                                className="btn btn-sm btn-success"
                                onClick={() => saveStudentScores(f.intake_id)}
                              >
                                Save
                              </button>
                            ) : (
                              <button
                                className="btn btn-sm btn-outline-dark"
                                onClick={() => startEditStudentScores(f)}
                              >
                                Scores
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-2">
                {isAm ? "የፈተና ታማኝነት (Anti-Cheating) ሪፖርት" : "Exam Integrity / Anti-Cheating Logs"}
              </h5>
              {integrityLogs.length === 0 ? (
                <p className="text-muted mb-0">
                  {isAm ? "የተመዘገበ የኩረጃ ጥቆማ የለም።" : "No exam integrity flags recorded yet."}
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-bordered">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Exam</th>
                        <th>Violations</th>
                        <th>Flagged</th>
                        <th>Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {integrityLogs.map((l) => (
                        <tr key={l.log_id}>
                          <td>{l.student_name}</td>
                          <td>{l.exam_title}</td>
                          <td>{l.violation_count}</td>
                          <td>{l.flagged ? "FLAGGED" : "Normal"}</td>
                          <td>{l.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {section === "accounts" && (
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-3">
                {editingId
                  ? isAm
                    ? "አካውንት አስተካክል"
                    : "Edit Authority / Staff Account"
                  : isAm
                  ? "አዲስ Head / Dean / Staff ጨምር"
                  : "Add Head, Dean, Teacher or Staff"}
              </h5>
              <form onSubmit={handleAuthoritySubmit}>
                <div className="mb-2">
                  <label className="form-label small">{isAm ? "ሚና (Role)" : "Role"}</label>
                  <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="head">Department Head (head)</option>
                    <option value="dean">Dean (dean)</option>
                    <option value="staff">Staff / Registrar (staff)</option>
                    <option value="teacher">Teacher / Instructor (teacher)</option>
                    <option value="admin">Admin (admin)</option>
                  </select>
                </div>
                <div className="mb-2">
                  <label className="form-label small">{isAm ? "Staff / Authority ID" : "Staff ID"}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={staffCode}
                    onChange={(e) => setStaffCode(e.target.value)}
                    disabled={Boolean(editingId)}
                    required
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small">{isAm ? "ሙሉ ስም" : "Full Name"}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small">{isAm ? "ዲፓርትመንት" : "Department"}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small">
                    {isAm ? "የይለፍ ቃል (Password)" : "Password"}{" "}
                    {editingId && <span className="text-muted">(leave blank to keep current)</span>}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required={!editingId}
                  />
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-danger fw-bold">
                    {editingId
                      ? isAm
                        ? "ለውጥ አስቀምጥ"
                        : "Save Changes"
                      : isAm
                      ? "አካውንት ፍጠር"
                      : "Create Account"}
                  </button>
                  {editingId && (
                    <button type="button" className="btn btn-secondary" onClick={resetAuthorityForm}>
                      {isAm ? "ሰርዝ" : "Cancel"}
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-3">
                {isAm ? "የተመዘገቡ ኃላፊዎች እና ሰራተኞች" : "Registered Authorities & Staff"}
              </h5>
              <div className="table-responsive">
                <table className="table table-bordered align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((acc) => (
                      <tr key={acc.authority_id}>
                        <td>{acc.staff_code}</td>
                        <td>{acc.full_name}</td>
                        <td>
                          <span className="badge bg-dark text-uppercase">{acc.role}</span>
                        </td>
                        <td>{acc.department}</td>
                        <td className="d-flex gap-1">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => startEditAuthority(acc)}
                          >
                            {isAm ? "አርም" : "Edit"}
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => onDeleteAccount(acc.authority_id)}
                          >
                            {isAm ? "ሰርዝ" : "Delete"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {section === "profile" && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white" style={{ maxWidth: 560 }}>
          <h5 className="fw-bold mb-3">
            {isAm ? "የራሴን Profile ስም እና Password ቀይር" : "Edit My Profile Name & Password"}
          </h5>
          <form onSubmit={handleSaveMyProfile}>
            <div className="mb-3">
              <label className="form-label">{isAm ? "ሙሉ ስም" : "Full Name"}</label>
              <input
                type="text"
                className="form-control"
                value={myName}
                onChange={(e) => setMyName(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">{isAm ? "ዲፓርትመንት" : "Department"}</label>
              <input
                type="text"
                className="form-control"
                value={myDept}
                onChange={(e) => setMyDept(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">
                {isAm ? "የአሁኑ Password (Password ለመቀየር)" : "Current Password (required if changing password)"}
              </label>
              <input
                type="password"
                className="form-control"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">{isAm ? "አዲስ Password" : "New Password"}</label>
              <input
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-danger fw-bold">
              {isAm ? "Profile አስቀምጥ" : "Save Profile"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}