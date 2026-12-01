import { useEffect, useState } from "react";

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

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
  onToggleGradePermission,
  onRefresh,
}) {
  const isAm = lang === "am";
  const [section, setSection] = useState("control");

  const [myName, setMyName] = useState(staffUser?.full_name || "");
  const [myDept, setMyDept] = useState(staffUser?.department || "Administration");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [idPrefix, setIdPrefix] = useState(governance?.id_prefix || "IU2026");

  // Admin can only assign Registrar Staff ('staff') or Dean ('dean')
  const [editingId, setEditingId] = useState(null);
  const [staffCode, setStaffCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("staff");
  const [department, setDepartment] = useState("Registrar");
  const [college, setCollege] = useState("Injibara University");
  const [password, setPassword] = useState("");

  // Campus News state
  const [newsList, setNewsList] = useState([]);
  const [newsTitle, setNewsTitle] = useState("");
  const [newsCategory, setNewsCategory] = useState("Campus News");
  const [newsContent, setNewsContent] = useState("");
  const [newsLoading, setNewsLoading] = useState(false);

  useEffect(() => {
    setMyName(staffUser?.full_name || "");
    setMyDept(staffUser?.department || "Administration");
  }, [staffUser]);

  useEffect(() => {
    if (governance?.id_prefix) setIdPrefix(governance.id_prefix);
  }, [governance]);

  const authToken = () =>
    localStorage.getItem("ethio_uni_token") || localStorage.getItem("inu_token") || "";

  const loadCampusNews = async () => {
    try {
      setNewsLoading(true);
      const res = await fetch(`${API_BASE}/news`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.news)) {
        setNewsList(data.news);
      }
    } catch {
      // ignore network error
    } finally {
      setNewsLoading(false);
    }
  };

  useEffect(() => {
    loadCampusNews();
  }, []);

  const handleSaveMyProfile = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/staff/me/profile`, {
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
    setRole("staff");
    setDepartment("Registrar");
    setCollege("Injibara University");
    setPassword("");
  };

  const handleAuthoritySubmit = async (e) => {
    e.preventDefault();
    const safeRole = role === "dean" ? "dean" : "staff";
    if (editingId) {
      const ok = await onUpdateAccount(editingId, {
        full_name: fullName,
        email,
        role: safeRole,
        department,
        college,
        password: password || undefined,
      });
      if (ok) resetAuthorityForm();
    } else {
      const ok = await onCreateAccount({
        staff_code: staffCode,
        full_name: fullName,
        email,
        role: safeRole,
        department,
        college,
        password,
      });
      if (ok) resetAuthorityForm();
    }
  };

  const startEditAuthority = (acc) => {
    const accId = acc.authority_id || acc.staff_id;
    setEditingId(accId);
    setStaffCode(acc.staff_code);
    setFullName(acc.full_name);
    setEmail(acc.email || "");
    setRole(String(acc.role || "").toLowerCase() === "dean" ? "dean" : "staff");
    setDepartment(acc.department || "");
    setCollege(acc.college || "Injibara University");
    setPassword("");
  };

  const handleAddNews = async (e) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsContent.trim()) return;
    const res = await fetch(`${API_BASE}/news`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${authToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: newsTitle.trim(),
        category: newsCategory.trim() || "Campus News",
        content: newsContent.trim(),
      }),
    });
    const data = await res.json();
    alert(data.message || data.error);
    if (res.ok) {
      setNewsTitle("");
      setNewsContent("");
      await loadCampusNews();
    }
  };

  const handleDeleteNews = async (newsId) => {
    if (!window.confirm(isAm ? "ይህን ዜና ልሰርዘው ነው?" : "Delete this campus news item?")) return;
    const res = await fetch(`${API_BASE}/news/${newsId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${authToken()}`,
      },
    });
    const data = await res.json();
    alert(data.message || data.error);
    if (res.ok) {
      await loadCampusNews();
    }
  };

  const gradesAllowed = Number(governance?.results_visible) === 1;
  const metrics = dashboardData?.metrics || {};
  const adminManagedAccounts = accounts.filter((a) =>
    ["staff", "dean"].includes(String(a.role || "").toLowerCase())
  );

  return (
    <div className="container py-4">
      <div className="card border-0 shadow-sm rounded-4 mb-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-danger mb-1">
              ADMIN — OVERALL SYSTEM CONTROL, REGISTRAR & DEAN, CAMPUS NEWS
            </span>
            <h3 className="fw-bold mb-0">
              {isAm ? "የአስተዳዳሪ (Admin) ዳሽቦርድ" : "Administrator Control Dashboard"}
            </h3>
            <small className="text-muted">
              {staffUser?.full_name} ({staffUser?.staff_code}) • {staffUser?.department}
            </small>
          </div>
          <button
            className="btn btn-outline-dark btn-sm rounded-pill"
            onClick={async () => {
              await loadCampusNews();
              if (onRefresh) await onRefresh();
            }}
          >
            {isAm ? "አድስ" : "Refresh"}
          </button>
        </div>

        <div className="row g-3 mt-2">
          <div className="col-md-3">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">
                {isAm ? "የተመዘገቡ ተማሪዎች (Read-Only)" : "Registered Students"}
              </div>
              <div className="fs-4 fw-bold">{metrics.total_students ?? freshmen.length}</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">
                {isAm ? "የኮርሶች / ዲፓርትመንቶች ብዛት" : "Total Courses"}
              </div>
              <div className="fs-4 fw-bold text-primary">{metrics.total_courses ?? courses.length}</div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="p-3 rounded-3 bg-light border">
              <div className="small text-muted">{isAm ? "የውጤት እይታ ቁጥጥር" : "Grade Visibility"}</div>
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
              <div className="small text-muted">{isAm ? "የግቢ ዜናዎች" : "Campus News"}</div>
              <div className="fs-4 fw-bold text-dark">{newsList.length}</div>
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
            {isAm ? "አጠቃላይ የስርዓት ቁጥጥር" : "System Control & Oversight"}
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill ${
              section === "accounts" ? "active bg-danger" : "bg-white text-dark border"
            }`}
            onClick={() => setSection("accounts")}
          >
            {isAm ? "Registrar Staff እና Dean መመደብ" : "Assign Registrar Staff & Dean"}
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link rounded-pill ${
              section === "news" ? "active bg-danger" : "bg-white text-dark border"
            }`}
            onClick={() => setSection("news")}
          >
            {isAm ? "የግቢ (Campus) ዜና ጨምር / ሰርዝ" : "Campus News & Announcements"}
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
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
              <h5 className="fw-bold mb-2">
                {isAm ? "የውጤት መታየት እና ID Prefix ቁጥጥር" : "Grade Visibility & ID Prefix Control"}
              </h5>
              <p className="small text-muted">
                {isAm
                  ? "ማሳሰቢያ፦ ተማሪዎችን መመዝገብ እና የዲፓርትመንት ኃላፊ (Head) መመደብ በ Registrar እና በ Dean ይከናወናል። Admin አጠቃላይ ስርዓቱን ይቆጣጠራል።"
                  : "Note: Student registration and Department Head assignment belong to Registrar and Dean. Admin controls overall system governance."}
              </p>
              <div className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control"
                  value={idPrefix}
                  onChange={(e) => setIdPrefix(e.target.value)}
                />
                <button
                  className={`btn fw-bold ${gradesAllowed ? "btn-danger" : "btn-success"}`}
                  onClick={() => onToggleGradePermission && onToggleGradePermission(!gradesAllowed, idPrefix)}
                >
                  {gradesAllowed ? "Lock Grades" : "Allow Grades"}
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-2">
                {isAm ? "የፈተና ታማኝነት (Exam Integrity) ክትትል" : "Exam Integrity / Tab Switch Logs"}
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
                        <th>Status</th>
                        <th>Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {integrityLogs.map((l, i) => (
                        <tr key={l.log_id || i}>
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
                    ? "Registrar Staff ወይም Dean አርም"
                    : "Edit Registrar Staff or Dean"
                  : isAm
                  ? "Registrar Staff ወይም Dean መድብ"
                  : "Assign Registrar Staff or Dean"}
              </h5>
              <form onSubmit={handleAuthoritySubmit}>
                <div className="mb-2">
                  <label className="form-label small">{isAm ? "ሚና (Role)" : "Role"}</label>
                  <select
                    className="form-select"
                    value={role}
                    onChange={(e) => {
                      const nextRole = e.target.value;
                      setRole(nextRole);
                      if (nextRole === "staff" && !department) setDepartment("Registrar");
                    }}
                  >
                    <option value="staff">Registrar Staff (staff)</option>
                    <option value="dean">College Dean (dean)</option>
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
                  <label className="form-label small">
                    {role === "dean"
                      ? isAm
                        ? "የኮሌጅ ስም (College)"
                        : "College"
                      : isAm
                      ? "ዲፓርትመንት / ቢሮ"
                      : "Department / Office"}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={role === "dean" ? college : department}
                    onChange={(e) =>
                      role === "dean" ? setCollege(e.target.value) : setDepartment(e.target.value)
                    }
                    required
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
                      ? "መድብ / ፍጠር"
                      : "Assign Account"}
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
                {isAm
                  ? "የተመደቡ Registrar Staff እና Deans"
                  : "Assigned Registrar Staff & Deans"}
              </h5>
              <div className="table-responsive">
                <table className="table table-bordered align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Department / College</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminManagedAccounts.map((acc) => {
                      const accId = acc.authority_id || acc.staff_id;
                      return (
                        <tr key={accId || acc.staff_code}>
                          <td>{acc.staff_code}</td>
                          <td>{acc.full_name}</td>
                          <td>
                            <span className="badge bg-dark text-uppercase">{acc.role}</span>
                          </td>
                          <td>{acc.department || acc.college}</td>
                          <td className="d-flex gap-1">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => startEditAuthority(acc)}
                            >
                              {isAm ? "አርም" : "Edit"}
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => onDeleteAccount && onDeleteAccount(accId, acc.staff_code)}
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
            </div>
          </div>
        </div>
      )}

      {section === "news" && (
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-3">
                {isAm ? "አዲስ የግቢ (Campus) ዜና ጨምር" : "Add Campus News"}
              </h5>
              <form onSubmit={handleAddNews}>
                <div className="mb-2">
                  <label className="form-label small">{isAm ? "የዜና ርዕስ" : "News Title"}</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Injibara University Semester Schedule"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small">{isAm ? "ምድብ (Category)" : "Category"}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newsCategory}
                    onChange={(e) => setNewsCategory(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label small">{isAm ? "የዜና ዝርዝር" : "News Content"}</label>
                  <textarea
                    rows="4"
                    className="form-control"
                    placeholder={isAm ? "ስለ ግቢው ዜና ወይም ማስታወቂያ ይጻፉ..." : "Write campus announcement..."}
                    value={newsContent}
                    onChange={(e) => setNewsContent(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-danger fw-bold w-100">
                  {isAm ? "ዜና አትም (Publish News)" : "Publish Campus News"}
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h5 className="fw-bold mb-3">
                {isAm ? "የተለቀቁ የግቢ ዜናዎች" : "Published Campus News"}
              </h5>
              {newsLoading ? (
                <p className="text-muted">Loading...</p>
              ) : newsList.length === 0 ? (
                <p className="text-muted mb-0">
                  {isAm ? "እስካሁን የተለቀቀ የግቢ ዜና የለም።" : "No campus news published yet."}
                </p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {newsList.map((item) => (
                    <div key={item.news_id} className="p-3 border rounded-3 bg-light">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <span className="badge bg-secondary mb-1">{item.category || "Campus News"}</span>
                          <h6 className="fw-bold mb-1">{item.title}</h6>
                          <p className="mb-0 small text-dark">{item.content}</p>
                        </div>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteNews(item.news_id)}
                        >
                          {isAm ? "ሰርዝ" : "Delete"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
                {isAm
                  ? "የአሁኑ Password (Password ለመቀየር)"
                  : "Current Password (required if changing password)"}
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