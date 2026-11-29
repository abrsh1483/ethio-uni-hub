import { useEffect, useState } from "react";

const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function getStoredToken() {
  return (
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("token") ||
    ""
  );
}

export default function StaffDashboard({
  staffUser,
  students = [],
  courses = [],
  grades = [],
  registrations = [],
  lang,
  onUpdateRegistration,
  onRefresh,
}) {
  const isAm = lang === "am";
  const role = String(staffUser?.role || "staff").toLowerCase();
  const isAdmin = role === "admin";
  const isDean = role === "dean";
  const myCode = String(staffUser?.staff_code || "").trim().toLowerCase();
  const myDept = String(staffUser?.department || "").trim().toLowerCase();
  const token = getStoredToken();

  // Current profile state (editable name & password)
  const [profileName, setProfileName] = useState(staffUser?.full_name || "");
  const [profilePassword, setProfilePassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Register Head / Authority state (Admin -> Head/Authority, Dean -> Head)
  const [authCode, setAuthCode] = useState("");
  const [authName, setAuthName] = useState("");
  const [authDept, setAuthDept] = useState(staffUser?.department || "");
  const [authPass, setAuthPass] = useState("");
  const [authRole, setAuthRole] = useState("head");
  const [registeringAuth, setRegisteringAuth] = useState(false);

  // Edit registered Head state (for Dean or Admin)
  const [editingHeadCode, setEditingHeadCode] = useState("");
  const [editHeadName, setEditHeadName] = useState("");
  const [editHeadDept, setEditHeadDept] = useState("");
  const [editHeadPass, setEditHeadPass] = useState("");
  const [savingHeadEdit, setSavingHeadEdit] = useState(false);

  // Authorities list strictly scoped per actor
  const [authorities, setAuthorities] = useState([]);

  // Student batch & filter state
  const [yearFilter, setYearFilter] = useState("ALL");
  const [batchLabel, setBatchLabel] = useState("BATCH-1");
  const [selectedIds, setSelectedIds] = useState([]);

  // Grade release & PDF upload state
  const [releaseToStudents, setReleaseToStudents] = useState(true);
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfType, setPdfType] = useState("Handout");
  const [pdfFile, setPdfFile] = useState(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  // Feedback banner
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("info");

  const authHeaders = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  useEffect(() => {
    setProfileName(staffUser?.full_name || "");
    if (staffUser?.department) {
      setAuthDept(staffUser.department);
    }
  }, [staffUser]);

  const filterAuthoritiesForActor = (list) => {
    const arr = Array.isArray(list) ? list : [];
    if (isAdmin) return arr;

    if (isDean) {
      // Strictly own profile + Heads registered by THIS Dean only
      return arr.filter((item) => {
        const itemCode = String(item.staff_code || "").trim().toLowerCase();
        const itemRole = String(item.role || "").trim().toLowerCase();
        const creator = String(item.created_by_staff_code || "").trim().toLowerCase();
        if (itemCode === myCode) return true;
        return itemRole === "head" && creator === myCode;
      });
    }

    return arr.filter(
      (item) => String(item.staff_code || "").trim().toLowerCase() === myCode
    );
  };

  async function loadStaffExtras() {
    const activeToken = getStoredToken();
    if (!activeToken) return;
    try {
      const res = await fetch(`${API_BASE}/api/staff/authorities`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`,
        },
      });
      if (res.ok) {
        const list = await res.json();
        setAuthorities(filterAuthoritiesForActor(list));
      }
    } catch {
      // Ignore transient error
    }
  }

  useEffect(() => {
    loadStaffExtras();
  }, [token, staffUser]);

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

  const handleRegisterAuthority = async (e) => {
    e.preventDefault();
    if (!authCode.trim() || !authName.trim() || !authPass.trim()) return;
    setRegisteringAuth(true);
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/staff/register-authority`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          staff_code: authCode.trim(),
          full_name: authName.trim(),
          department: authDept.trim(),
          password: authPass.trim(),
          role: isDean ? "head" : authRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNoticeType("danger");
        setNotice(data.error || "Failed to register authority.");
        return;
      }

      setAuthCode("");
      setAuthName("");
      setAuthPass("");
      setNoticeType("success");
      setNotice(data.message || "Account registered successfully!");
      await loadStaffExtras();
      if (onRefresh) await onRefresh();
    } catch {
      setNoticeType("danger");
      setNotice("Network error while registering account.");
    } finally {
      setRegisteringAuth(false);
    }
  };

  const startEditingHead = (headRow) => {
    setEditingHeadCode(headRow.staff_code);
    setEditHeadName(headRow.full_name || "");
    setEditHeadDept(headRow.department || "");
    setEditHeadPass("");
  };

  const handleSaveEditedHead = async (e) => {
    e.preventDefault();
    if (!editingHeadCode) return;
    setSavingHeadEdit(true);
    setNotice("");
    try {
      const res = await fetch(
        `${API_BASE}/api/staff/authorities/${encodeURIComponent(editingHeadCode)}`,
        {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify({
            full_name: editHeadName.trim(),
            department: editHeadDept.trim(),
            ...(editHeadPass.trim() ? { password: editHeadPass.trim() } : {}),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setNoticeType("danger");
        setNotice(data.error || "Failed to update Head.");
        return;
      }
      setEditingHeadCode("");
      setEditHeadPass("");
      setNoticeType("success");
      setNotice(data.message || "Head updated successfully!");
      await loadStaffExtras();
      if (onRefresh) await onRefresh();
    } catch {
      setNoticeType("danger");
      setNotice("Network error while updating Head.");
    } finally {
      setSavingHeadEdit(false);
    }
  };

  const scopedStudents =
    isAdmin || role === "staff"
      ? students
      : students.filter((s) => {
          const sDept = String(s.department || "").trim().toLowerCase();
          if (!myDept || !sDept) return false;
          return sDept === myDept || sDept.includes(myDept) || myDept.includes(sDept);
        });

  const filteredStudents =
    yearFilter === "ALL"
      ? scopedStudents
      : scopedStudents.filter((s) => String(s.year_of_study || 3) === String(yearFilter));

  const toggleStudent = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredStudents.map((s) => s.student_id);
    const allChecked =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allChecked) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleSendBatchToHead = async () => {
    if (!token) return;
    setNotice("");
    const ids =
      selectedIds.length > 0 ? selectedIds : filteredStudents.map((s) => s.student_id);
    try {
      const res = await fetch(`${API_BASE}/api/staff/send-batch-to-head`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          batch_label: batchLabel.trim() || "BATCH-1",
          year_of_study: yearFilter === "ALL" ? null : Number(yearFilter),
          student_ids: ids,
        }),
      });
      const data = await res.json();
      setNoticeType(res.ok ? "success" : "danger");
      setNotice(data.message || data.error || "Batch sent.");
      setSelectedIds([]);
      if (onRefresh) await onRefresh();
    } catch {
      setNoticeType("danger");
      setNotice("Network error while sending batch to Head.");
    }
  };

  const handleReleaseGradesToSystem = async () => {
    if (!token) return;
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/staff/grades/release`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ release: releaseToStudents }),
      });
      const data = await res.json();
      setNoticeType(res.ok ? "success" : "danger");
      setNotice(data.message || data.error || "Grades updated.");
      if (onRefresh) await onRefresh();
    } catch {
      setNoticeType("danger");
      setNotice("Network error while releasing grades.");
    }
  };

  const handleUploadPdf = async (e) => {
    e.preventDefault();
    if (!pdfTitle.trim() || !pdfFile) return;
    setUploadingPdf(true);
    setNotice("");
    try {
      const formData = new FormData();
      formData.append("title", pdfTitle.trim());
      formData.append("doc_type", pdfType);
      formData.append("pdf", pdfFile);

      const res = await fetch(`${API_BASE}/api/staff/pdfs/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setNoticeType("danger");
        setNotice(data.error || "Failed to upload PDF.");
        return;
      }
      setPdfTitle("");
      setPdfFile(null);
      setNoticeType("success");
      setNotice(data.message || "PDF uploaded successfully!");
      if (onRefresh) await onRefresh();
    } catch {
      setNoticeType("danger");
      setNotice("Network error while uploading PDF.");
    } finally {
      setUploadingPdf(false);
    }
  };

  const scopedRegistrations =
    isAdmin || role === "staff"
      ? registrations
      : registrations.filter((r) => {
          const rDept = String(r.department || "").trim().toLowerCase();
          if (!myDept || !rDept) return false;
          return rDept === myDept || rDept.includes(myDept) || myDept.includes(rDept);
        });

  return (
    <div className="container py-4">
      <div className="card border-0 shadow-sm rounded-4 mb-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-dark text-info mb-1">{role.toUpperCase()}</span>
            <h3 className="fw-bold mb-0">
              {isDean
                ? isAm
                  ? "የዲን ዳሽቦርድ (Dean Dashboard)"
                  : "Dean Dashboard"
                : isAdmin
                ? isAm
                  ? "የአድሚን ዳሽቦርድ (Admin Dashboard)"
                  : "Admin Dashboard"
                : isAm
                ? "የሬጅስትራር / ሰራተኛ ዳሽቦርድ"
                : "Staff / Registrar Dashboard"}
            </h3>
            <small className="text-muted">
              {profileName || staffUser?.full_name} ({staffUser?.staff_code})
              {staffUser?.department ? ` • ${staffUser.department}` : ""}
            </small>
          </div>
          <button
            type="button"
            className="btn btn-outline-dark btn-sm rounded-pill"
            onClick={async () => {
              await loadStaffExtras();
              if (onRefresh) await onRefresh();
            }}
          >
            {isAm ? "አድስ" : "Refresh"}
          </button>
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
              {isAm ? "ሙሉ ስም ቀይር (Edit Full Name)" : "Edit Full Name"}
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
              {isAm ? "አዲስ የይለፍ ቃል (Optional)" : "New Password (Optional)"}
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
              {savingProfile ? "Saving..." : isAm ? "ፕሮፋይል አድስ" : "Update Profile"}
            </button>
          </div>
        </form>
      </div>

      {(isAdmin || isDean) && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
          <h5 className="fw-bold mb-1">
            {isDean
              ? isAm
                ? "የዲፓርትመንት ኃላፊ (Head) መመዝገብ እና ማስተካከል"
                : "Register & Edit Department Heads (Dean)"
              : isAm
              ? "አዲስ የአመራር / ሰራተኛ መለያ መመዝገብ"
              : "Register Authority / Staff Account"}
          </h5>
          <small className="text-muted d-block mb-3">
            {isDean
              ? "As Dean, you view ONLY your own profile and the Department Heads you registered, and you can edit any Head you registered."
              : "Register Head, Dean, Teacher, or Staff accounts."}
          </small>

          <form onSubmit={handleRegisterAuthority} className="row g-2 align-items-end mb-3">
            <div className="col-md-2">
              <label className="form-label small fw-semibold mb-1">Code / ID *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="e.g. head101"
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value)}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">Full Name *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Full Name"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold mb-1">Department *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={authDept}
                onChange={(e) => setAuthDept(e.target.value)}
                required
              />
            </div>
            {!isDean && (
              <div className="col-md-2">
                <label className="form-label small fw-semibold mb-1">Role *</label>
                <select
                  className="form-select form-select-sm"
                  value={authRole}
                  onChange={(e) => setAuthRole(e.target.value)}
                >
                  <option value="head">Head</option>
                  <option value="dean">Dean</option>
                  <option value="teacher">Teacher</option>
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}
            <div className={isDean ? "col-md-3" : "col-md-1"}>
              <label className="form-label small fw-semibold mb-1">Password *</label>
              <input
                type="password"
                className="form-control form-control-sm"
                placeholder="Password"
                value={authPass}
                onChange={(e) => setAuthPass(e.target.value)}
                required
              />
            </div>
            <div className="col-md-2">
              <button
                type="submit"
                className="btn btn-sm btn-primary fw-bold w-100"
                disabled={registeringAuth}
              >
                {registeringAuth ? "Saving..." : isAm ? "መዝግብ" : "Register"}
              </button>
            </div>
          </form>

          {editingHeadCode && (
            <form
              onSubmit={handleSaveEditedHead}
              className="row g-2 p-3 mb-3 bg-light rounded-3 border"
            >
              <div className="col-12">
                <strong className="small">Editing Head: {editingHeadCode}</strong>
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Head Full Name"
                  value={editHeadName}
                  onChange={(e) => setEditHeadName(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-3">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Department"
                  value={editHeadDept}
                  onChange={(e) => setEditHeadDept(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-3">
                <input
                  type="password"
                  className="form-control form-control-sm"
                  placeholder="New Password (Optional)"
                  value={editHeadPass}
                  onChange={(e) => setEditHeadPass(e.target.value)}
                />
              </div>
              <div className="col-md-2 d-flex gap-1">
                <button
                  type="submit"
                  className="btn btn-sm btn-success w-100"
                  disabled={savingHeadEdit}
                >
                  {savingHeadEdit ? "..." : "Save"}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setEditingHeadCode("")}
                >
                  X
                </button>
              </div>
            </form>
          )}

          <div className="table-responsive" style={{ maxHeight: 220, overflowY: "auto" }}>
            <table className="table table-bordered table-sm align-middle small mb-0">
              <thead className="table-light">
                <tr>
                  <th>Code</th>
                  <th>Full Name</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {authorities.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-2">
                      No records in your own scope.
                    </td>
                  </tr>
                ) : (
                  authorities.map((a, idx) => (
                    <tr key={a.staff_id || `${a.staff_code}-${idx}`}>
                      <td>{a.staff_code}</td>
                      <td>{a.full_name}</td>
                      <td>{a.department}</td>
                      <td>
                        <span className="badge bg-secondary text-uppercase">{a.role}</span>
                      </td>
                      <td>
                        {String(a.role).toLowerCase() === "head" ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary py-0 px-2"
                            onClick={() => startEditingHead(a)}
                          >
                            Edit
                          </button>
                        ) : (
                          <span className="text-muted">Self</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0">
              {isAm ? "ተማሪዎች እና በባጅ ለ Department Head መላክ" : "Students & Send Batch to Department Head"}
            </h5>
            <small className="text-muted">
              Scoped Students: {scopedStudents.length} • Courses: {courses.length}
            </small>
          </div>
          <div className="d-flex gap-1 flex-wrap">
            <button
              type="button"
              className={`btn btn-sm ${yearFilter === "ALL" ? "btn-dark" : "btn-outline-dark"}`}
              onClick={() => setYearFilter("ALL")}
            >
              All ({scopedStudents.length})
            </button>
            {[1, 2, 3, 4, 5].map((yr) => {
              const cnt = scopedStudents.filter((s) => Number(s.year_of_study || 3) === yr).length;
              return (
                <button
                  key={yr}
                  type="button"
                  className={`btn btn-sm ${
                    String(yearFilter) === String(yr) ? "btn-primary" : "btn-outline-primary"
                  }`}
                  onClick={() => setYearFilter(String(yr))}
                >
                  Year {yr} ({cnt})
                </button>
              );
            })}
          </div>
        </div>

        <div className="row g-2 mb-3 p-3 bg-light rounded-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Batch Code</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={batchLabel}
              onChange={(e) => setBatchLabel(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <button
              type="button"
              className="btn btn-sm btn-success fw-bold w-100"
              onClick={handleSendBatchToHead}
            >
              {isAm ? "ባጅ ለ Department Head ላክ" : "Send Selected / Shown Batch to Head"}
            </button>
          </div>
          <div className="col-md-4 small text-muted">
            Selected: {selectedIds.length} students
          </div>
        </div>

        <div className="table-responsive" style={{ maxHeight: 280, overflowY: "auto" }}>
          <table className="table table-bordered table-sm align-middle small mb-0">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <input
                    type="checkbox"
                    checked={
                      filteredStudents.length > 0 &&
                      filteredStudents.every((s) => selectedIds.includes(s.student_id))
                    }
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>Student ID</th>
                <th>Full Name</th>
                <th>Department</th>
                <th>Year / Sem</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-3">
                    No students in your scope.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.student_id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(s.student_id)}
                        onChange={() => toggleStudent(s.student_id)}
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
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h5 className="fw-bold mb-3">
              {isAm ? "የምዝገባ ጥያቄዎች (Registrations)" : "Student Registrations"}
            </h5>
            <div className="table-responsive" style={{ maxHeight: 260, overflowY: "auto" }}>
              <table className="table table-bordered table-sm align-middle small mb-0">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course / Dept</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {scopedRegistrations.map((r) => (
                    <tr key={r.registration_id}>
                      <td>{r.student_name || r.full_name}</td>
                      <td>{r.course_code || r.department}</td>
                      <td>{r.status}</td>
                      <td className="d-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => onUpdateRegistration(r.registration_id, "approved")}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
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
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
            <h5 className="fw-bold mb-3">
              {isAm ? "ውጤት መልቀቅ (Release Grades to Students)" : "Grade Release Control"}
            </h5>
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
              <label className="form-check-label small fw-semibold">
                <input
                  type="checkbox"
                  className="form-check-input me-2"
                  checked={releaseToStudents}
                  onChange={(e) => setReleaseToStudents(e.target.checked)}
                />
                {isAm
                  ? "ውጤቶች ለተማሪዎች እንዲታዩ ፍቀድ"
                  : "Allow students to view released grades"}
              </label>
              <button
                type="button"
                className="btn btn-sm btn-dark fw-bold"
                onClick={handleReleaseGradesToSystem}
              >
                {isAm ? "ውጤት አስተላልፍ / አዘምን" : "Update Grade Release"}
              </button>
            </div>
            <div className="small text-muted">Total grade records: {grades.length}</div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h5 className="fw-bold mb-3">
              {isAm ? "PDF ሰነድ ጫን (Upload PDF)" : "Upload PDF Document"}
            </h5>
            <form onSubmit={handleUploadPdf} className="row g-2">
              <div className="col-md-5">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Document Title"
                  value={pdfTitle}
                  onChange={(e) => setPdfTitle(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-3">
                <select
                  className="form-select form-select-sm"
                  value={pdfType}
                  onChange={(e) => setPdfType(e.target.value)}
                >
                  <option value="Handout">Handout</option>
                  <option value="Syllabus">Syllabus</option>
                  <option value="Guide">Guide</option>
                  <option value="Exam">Exam</option>
                </select>
              </div>
              <div className="col-md-4">
                <input
                  type="file"
                  accept="application/pdf"
                  className="form-control form-control-sm"
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
              <div className="col-12">
                <button
                  type="submit"
                  className="btn btn-sm btn-primary fw-bold"
                  disabled={uploadingPdf}
                >
                  {uploadingPdf ? "Uploading..." : isAm ? "PDF ጫን" : "Upload PDF"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}