import { useEffect, useState } from "react";

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

export default function DeanDashboard({
  staffUser,
  actorRole = "dean",
  dashboardData,
  freshmen = [],
  courses = [],
  accounts = [],
  lang,
  onCreateAccount,
  onUpdateAccount,
  onDeleteAccount,
  onRefresh,
}) {
  const isAm = lang === "am";
  const resolvedRole = String(actorRole || staffUser?.role || "dean").toLowerCase();

  const [section, setSection] = useState("overview");

  // Assign / Edit Department Head ('head') under the Dean's college
  const [editingCode, setEditingCode] = useState("");
  const [headCode, setHeadCode] = useState("");
  const [headName, setHeadName] = useState("");
  const [headEmail, setHeadEmail] = useState("");
  const [headDept, setHeadDept] = useState("Information Technology");
  const [headCollege, setHeadCollege] = useState(
    staffUser?.college || "College of Engineering and Technology"
  );
  const [headPassword, setHeadPassword] = useState("");
  const [savingHead, setSavingHead] = useState(false);

  // Dean profile update state
  const [myName, setMyName] = useState(staffUser?.full_name || "");
  const [myCollege, setMyCollege] = useState(
    staffUser?.college || staffUser?.department || "College of Engineering and Technology"
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    setMyName(staffUser?.full_name || "");
    setMyCollege(
      staffUser?.college || staffUser?.department || "College of Engineering and Technology"
    );
    if (staffUser?.college) {
      setHeadCollege(staffUser.college);
    }
  }, [staffUser]);

  const getToken = () =>
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("inu_token") ||
    localStorage.getItem("token") ||
    "";

  const safeStudents = Array.isArray(freshmen) ? freshmen : [];
  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeAccounts = Array.isArray(accounts) ? accounts : [];

  const departmentHeads = safeAccounts.filter((acc) =>
    ["head", "department_head", "dept_head"].includes(String(acc.role || "").toLowerCase())
  );

  const resetHeadForm = () => {
    setEditingCode("");
    setHeadCode("");
    setHeadName("");
    setHeadEmail("");
    setHeadDept("Information Technology");
    setHeadCollege(staffUser?.college || "College of Engineering and Technology");
    setHeadPassword("");
  };

  const startEditHead = (acc) => {
    setEditingCode(acc.staff_code || "");
    setHeadCode(acc.staff_code || "");
    setHeadName(acc.full_name || "");
    setHeadEmail(acc.email || "");
    setHeadDept(acc.department || "");
    setHeadCollege(acc.college || staffUser?.college || "College of Engineering and Technology");
    setHeadPassword("");
  };

  const handleHeadSubmit = async (e) => {
    e.preventDefault();
    setSavingHead(true);
    try {
      if (editingCode) {
        if (onUpdateAccount) {
          const ok = await onUpdateAccount(editingCode, {
            full_name: headName.trim(),
            email: headEmail.trim(),
            role: "head",
            department: headDept.trim(),
            college: headCollege.trim(),
            password: headPassword || undefined,
          });
          if (ok) resetHeadForm();
        } else {
          const res = await fetch(
            `${API_BASE}/staff/authorities/${encodeURIComponent(editingCode)}`,
            {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${getToken()}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                full_name: headName.trim(),
                email: headEmail.trim(),
                role: "head",
                department: headDept.trim(),
                college: headCollege.trim(),
                password: headPassword || undefined,
              }),
            }
          );
          const data = await res.json().catch(() => ({}));
          alert(data.message || data.error || (res.ok ? "Updated" : "Failed"));
          if (res.ok) {
            resetHeadForm();
            if (onRefresh) await onRefresh();
          }
        }
      } else {
        if (onCreateAccount) {
          const ok = await onCreateAccount({
            staff_code: headCode.trim(),
            full_name: headName.trim(),
            email: headEmail.trim(),
            role: "head",
            department: headDept.trim(),
            college: headCollege.trim(),
            password: headPassword,
          });
          if (ok) resetHeadForm();
        } else {
          const __ctrl = new AbortController();
      const __t = setTimeout(() => __ctrl.abort(), 20000);
      let res;
      try {
        res = await fetch(`${API_BASE}/staff/register-authority`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${getToken()}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              staff_code: headCode.trim(),
              full_name: headName.trim(),
              email: headEmail.trim(),
              role: "head",
              department: headDept.trim(),
              college: headCollege.trim(),
              password: headPassword,
            }),
          
        signal: __ctrl.signal,
      });
      } finally {
        clearTimeout(__t);
      }
          const data = await res.json().catch(() => ({}));
          alert(data.message || data.error || (res.ok ? "Assigned" : "Failed"));
          if (res.ok) {
            resetHeadForm();
            if (onRefresh) await onRefresh();
          }
        }
      }
    } finally {
      setSavingHead(false);
    }
  };

  const handleDeleteHead = async (acc) => {
    const code = acc.staff_code;
    if (!code) return;
    if (onDeleteAccount) {
      await onDeleteAccount(acc.authority_id || acc.staff_id || code, code);
      return;
    }
    if (!window.confirm(isAm ? `የዲፓርትመንት ኃላፊ ${code} ይሰረዝ?` : `Delete department head ${code}?`)) {
      return;
    }
    const res = await fetch(`${API_BASE}/staff/authorities/${encodeURIComponent(code)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    const data = await res.json().catch(() => ({}));
    alert(data.message || data.error || (res.ok ? "Deleted" : "Failed"));
    if (res.ok && onRefresh) {
      await onRefresh();
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_BASE}/staff/profile`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: myName.trim(),
        department: myCollege.trim(),
        current_password: currentPassword || undefined,
        password: newPassword || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    alert(data.message || data.error || (res.ok ? "Profile updated" : "Update failed"));
    if (res.ok && data.staff) {
      localStorage.setItem("ethio_uni_staff", JSON.stringify(data.staff));
      setCurrentPassword("");
      setNewPassword("");
      if (onRefresh) await onRefresh();
    }
  };

  const totalStudents = dashboardData?.metrics?.total_students ?? safeStudents.length;
  const totalCourses = dashboardData?.metrics?.total_courses ?? safeCourses.length;

  return (
    <div style={{ maxWidth: 1140, margin: "0 auto", padding: "8px 0 40px" }}>
      {/* Role Header & Scope Banner */}
      <div style={panelStyle}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div>
            <span style={roleBadgeStyle}>
              ROLE: {resolvedRole.toUpperCase()} — COLLEGE OVERSIGHT & DEPARTMENT HEAD ASSIGNMENT
            </span>
            <h2 style={{ fontSize: 23, fontWeight: 800, color: "#fff", margin: "10px 0 4px" }}>
              {isAm ? "የኮሌጅ ዲን (College Dean) ዳሽቦርድ" : "College Dean Academic Dashboard"}
            </h2>
            <div style={{ fontSize: 13, color: "#94a3b8" }}>
              {staffUser?.full_name} ({staffUser?.staff_code}) •{" "}
              {staffUser?.college || staffUser?.department || "College Oversight"}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRefresh && onRefresh()}
            style={secondaryBtnStyle}
          >
            {isAm ? "አድስ (Refresh)" : "Refresh"}
          </button>
        </div>

        <p style={roleScopeNoteStyle}>
          {isAm
            ? "የዲን ሚና ገደብ፦ የኮሌጅ ዲን የዲፓርትመንት ኃላፊዎችን (Department Heads) ይመድባል፣ የኮሌጁን የተማሪዎችና የኮርሶች ሂደት ይከታተላል። አጠቃላይ የሲስተም ቅንብር እና የሬጅስትራር መለያዎች በ Admin ይከናወናሉ።"
            : "Dean Role Scope: Assigns Department Heads, oversees college students and courses, and reviews academic progress. System-wide settings and registrar accounts belong to Admin."}
        </p>

        {/* Summary Metrics */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 14,
            marginTop: 16,
          }}
        >
          <div style={statBoxStyle}>
            <div style={statLabelStyle}>
              {isAm ? "የተመደቡ የዲፓርትመንት ኃላፊዎች" : "Department Heads"}
            </div>
            <div style={{ ...statValueStyle, color: "#facc15" }}>{departmentHeads.length}</div>
          </div>

          <div style={statBoxStyle}>
            <div style={statLabelStyle}>
              {isAm ? "የኮርሶች ብዛት" : "Total Courses"}
            </div>
            <div style={{ ...statValueStyle, color: "#38bdf8" }}>{totalCourses}</div>
          </div>

          <div style={statBoxStyle}>
            <div style={statLabelStyle}>
              {isAm ? "የተማሪዎች ብዛት" : "Registered Students"}
            </div>
            <div style={{ ...statValueStyle, color: "#4ade80" }}>{totalStudents}</div>
          </div>
        </div>
      </div>

      {/* Section Switcher */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
        <button
          type="button"
          onClick={() => setSection("overview")}
          style={tabBtnStyle(section === "overview")}
        >
          {isAm ? "የኮሌጅ ዕይታ እና ኮርሶች" : "College Overview & Courses"}
        </button>
        <button
          type="button"
          onClick={() => setSection("heads")}
          style={tabBtnStyle(section === "heads")}
        >
          {isAm ? "የዲፓርትመንት ኃላፊ (Head) መድብ" : "Assign Department Heads"}
        </button>
        <button
          type="button"
          onClick={() => setSection("students")}
          style={tabBtnStyle(section === "students")}
        >
          {isAm ? "የተማሪዎች ዝርዝር" : "College Students"}
        </button>
        <button
          type="button"
          onClick={() => setSection("profile")}
          style={tabBtnStyle(section === "profile")}
        >
          {isAm ? "የራሴ Profile እና Password" : "My Profile & Password"}
        </button>
      </div>

      {/* Tab 1: Overview & Courses */}
      {section === "overview" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 18,
          }}
        >
          <div style={panelStyle}>
            <h3 style={sectionTitleStyle}>
              {isAm ? "የተመደቡ የዲፓርትመንት ኃላፊዎች" : "Assigned Department Heads"}
            </h3>
            {departmentHeads.length === 0 ? (
              <p style={mutedTextStyle}>
                {isAm
                  ? "እስካሁን የተመደበ የዲፓርትመንት ኃላፊ የለም።"
                  : "No department heads assigned yet."}
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Code</th>
                      <th style={thStyle}>Name</th>
                      <th style={thStyle}>Department</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departmentHeads.map((h) => (
                      <tr key={h.staff_code}>
                        <td style={tdStyle}>{h.staff_code}</td>
                        <td style={tdStyle}>{h.full_name}</td>
                        <td style={tdStyle}>{h.department || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div style={panelStyle}>
            <h3 style={sectionTitleStyle}>
              {isAm ? "የኮርሶች ዝርዝር" : "Academic Courses"}
            </h3>
            {safeCourses.length === 0 ? (
              <p style={mutedTextStyle}>
                {isAm ? "ምንም የተመዘገበ ኮርስ አልተገኘም።" : "No courses available."}
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Course</th>
                      <th style={thStyle}>Department</th>
                    </tr>
                  </thead>
                  <tbody>
                    {safeCourses.map((c, idx) => (
                      <tr key={c.course_id || c.id || idx}>
                        <td style={tdStyle}>
                          {c.course_code ? `${c.course_code} - ` : ""}
                          {c.course_name || c.title || c.name || "Course"}
                        </td>
                        <td style={tdStyle}>{c.department || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Assign / Manage Department Heads */}
      {section === "heads" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 18,
          }}
        >
          <div style={panelStyle}>
            <h3 style={sectionTitleStyle}>
              {editingCode
                ? isAm
                  ? "የዲፓርትመንት ኃላፊ አርም"
                  : "Edit Department Head"
                : isAm
                ? "አዲስ የዲፓርትመንት ኃላፊ መድብ"
                : "Assign Department Head"}
            </h3>

            <form onSubmit={handleHeadSubmit} style={{ display: "grid", gap: 12 }}>
              <div>
                <label style={labelStyle}>
                  {isAm ? "የኃላፊ መለያ ኮድ (Head ID)" : "Head Staff Code"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. head123"
                  value={headCode}
                  onChange={(e) => setHeadCode(e.target.value)}
                  disabled={Boolean(editingCode)}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>{isAm ? "ሙሉ ስም" : "Full Name"}</label>
                <input
                  type="text"
                  value={headName}
                  onChange={(e) => setHeadName(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>{isAm ? "ዲፓርትመንት" : "Department"}</label>
                <input
                  type="text"
                  placeholder="e.g. Information Technology"
                  value={headDept}
                  onChange={(e) => setHeadDept(e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>{isAm ? "ኮሌጅ" : "College"}</label>
                <input
                  type="text"
                  value={headCollege}
                  onChange={(e) => setHeadCollege(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Email</label>
                <input
                  type="email"
                  value={headEmail}
                  onChange={(e) => setHeadEmail(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>
                  {isAm ? "የይለፍ ቃል (Password)" : "Password"}{" "}
                  {editingCode && <span style={{ color: "#94a3b8" }}>(leave blank to keep)</span>}
                </label>
                <input
                  type="password"
                  value={headPassword}
                  onChange={(e) => setHeadPassword(e.target.value)}
                  style={inputStyle}
                  required={!editingCode}
                />
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button type="submit" disabled={savingHead} style={primaryBtnStyle}>
                  {savingHead
                    ? isAm
                      ? "በማስቀመጥ ላይ..."
                      : "Saving..."
                    : editingCode
                    ? isAm
                      ? "ለውጥ አስቀምጥ"
                      : "Save Changes"
                    : isAm
                    ? "ኃላፊ መድብ"
                    : "Assign Head"}
                </button>

                {editingCode && (
                  <button type="button" onClick={resetHeadForm} style={secondaryBtnStyle}>
                    {isAm ? "ሰርዝ" : "Cancel"}
                  </button>
                )}
              </div>
            </form>
          </div>

          <div style={panelStyle}>
            <h3 style={sectionTitleStyle}>
              {isAm ? "የዲፓርትመንት ኃላፊዎች ዝርዝር" : "Department Heads Directory"}
            </h3>

            {departmentHeads.length === 0 ? (
              <p style={mutedTextStyle}>
                {isAm ? "የተመዘገበ የዲፓርትመንት ኃላፊ የለም።" : "No department heads found."}
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>ID</th>
                      <th style={thStyle}>Name</th>
                      <th style={thStyle}>Department</th>
                      <th style={thStyle}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departmentHeads.map((acc) => (
                      <tr key={acc.staff_code}>
                        <td style={tdStyle}>{acc.staff_code}</td>
                        <td style={tdStyle}>{acc.full_name}</td>
                        <td style={tdStyle}>{acc.department || "-"}</td>
                        <td style={tdStyle}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              onClick={() => startEditHead(acc)}
                              style={editBtnStyle}
                            >
                              {isAm ? "አርም" : "Edit"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteHead(acc)}
                              style={deleteBtnStyle}
                            >
                              {isAm ? "ሰርዝ" : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Students List */}
      {section === "students" && (
        <div style={panelStyle}>
          <h3 style={sectionTitleStyle}>
            {isAm ? "የተመዘገቡ ተማሪዎች" : "Registered Students"}
          </h3>
          {safeStudents.length === 0 ? (
            <p style={mutedTextStyle}>
              {isAm ? "ምንም የተማሪ መረጃ አልተገኘም።" : "No student records available."}
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>Student ID</th>
                    <th style={thStyle}>Full Name</th>
                    <th style={thStyle}>Department</th>
                  </tr>
                </thead>
                <tbody>
                  {safeStudents.map((st, i) => (
                    <tr key={st.institution_student_id || st.student_id || i}>
                      <td style={tdStyle}>{st.institution_student_id || st.student_id || "-"}</td>
                      <td style={tdStyle}>{st.full_name || "-"}</td>
                      <td style={tdStyle}>{st.department || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Dean Own Profile */}
      {section === "profile" && (
        <div style={{ ...panelStyle, maxWidth: 560 }}>
          <h3 style={sectionTitleStyle}>
            {isAm ? "የራሴን Profile እና Password ቀይር" : "Edit My Profile & Password"}
          </h3>
          <form onSubmit={handleProfileSave} style={{ display: "grid", gap: 12 }}>
            <div>
              <label style={labelStyle}>{isAm ? "ሙሉ ስም" : "Full Name"}</label>
              <input
                type="text"
                value={myName}
                onChange={(e) => setMyName(e.target.value)}
                style={inputStyle}
                required
              />
            </div>

            <div>
              <label style={labelStyle}>{isAm ? "ኮሌጅ / ቢሮ" : "College / Office"}</label>
              <input
                type="text"
                value={myCollege}
                onChange={(e) => setMyCollege(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>
                {isAm
                  ? "የአሁኑ Password (Password ለመቀየር)"
                  : "Current Password (required if changing password)"}
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>{isAm ? "አዲስ Password" : "New Password"}</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={inputStyle}
              />
            </div>

            <button type="submit" style={primaryBtnStyle}>
              {isAm ? "Profile አስቀምጥ" : "Save Profile"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

const panelStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 20,
  marginBottom: 16,
};

const roleBadgeStyle = {
  background: "#eab308",
  color: "#051324",
  padding: "4px 10px",
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 0.4,
};

const roleScopeNoteStyle = {
  marginTop: 14,
  marginBottom: 0,
  padding: "10px 14px",
  borderRadius: 10,
  background: "#061529",
  border: "1px solid #17355c",
  color: "#cbd5e1",
  fontSize: 13,
  lineHeight: 1.6,
};

const statBoxStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 12,
  padding: 14,
};

const statLabelStyle = {
  fontSize: 12,
  color: "#94a3b8",
};

const statValueStyle = {
  fontSize: 24,
  fontWeight: 800,
  marginTop: 4,
};

const sectionTitleStyle = {
  fontSize: 17,
  fontWeight: 700,
  color: "#facc15",
  marginTop: 0,
  marginBottom: 12,
};

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#cbd5e1",
  marginBottom: 5,
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 14,
  boxSizing: "border-box",
};

const primaryBtnStyle = {
  background: "#eab308",
  color: "#051324",
  border: "none",
  borderRadius: 10,
  padding: "10px 16px",
  fontWeight: 800,
  cursor: "pointer",
};

const secondaryBtnStyle = {
  background: "#0c2544",
  color: "#f8fafc",
  border: "1px solid #2b4c7e",
  borderRadius: 10,
  padding: "8px 14px",
  fontWeight: 600,
  cursor: "pointer",
};

const editBtnStyle = {
  background: "#0284c7",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  padding: "5px 10px",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer",
};

const deleteBtnStyle = {
  background: "#dc2626",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  padding: "5px 10px",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
};

const thStyle = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "1px solid #17355c",
  color: "#facc15",
};

const tdStyle = {
  padding: "8px 10px",
  borderBottom: "1px solid #122947",
  color: "#e2e8f0",
};

const mutedTextStyle = {
  color: "#94a3b8",
  fontSize: 14,
  margin: 0,
};

function tabBtnStyle(active) {
  return {
    background: active ? "#eab308" : "#081d36",
    color: active ? "#051324" : "#fff",
    border: active ? "none" : "1px solid #1e3a5f",
    borderRadius: 999,
    padding: "9px 16px",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  };
}