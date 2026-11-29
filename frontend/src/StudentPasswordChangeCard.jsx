import { useState } from "react";

const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export default function StudentPasswordChangeCard({ student, isAm = false }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusType, setStatusType] = useState("info");

  const token =
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("token") ||
    "";

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg("");

    if (newPassword.length < 4) {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "አዲሱ የይለፍ ቃል ቢያንስ 4 ፊደላት/ቁጥሮች መሆን አለበት።"
          : "New password must be at least 4 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "አዲሱ የይለፍ ቃል እና ማረጋገጫው አልተመሳሰሉም።"
          : "New password and confirmation do not match."
      );
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/student/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          current_password: currentPassword.trim() || undefined,
          new_password: newPassword.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusType("danger");
        setStatusMsg(data.error || "Failed to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatusType("success");
      setStatusMsg(
        data.message ||
          (isAm ? "የይለፍ ቃል በተሳካ ሁኔታ ተቀይሯል።" : "Password updated successfully!")
      );
    } catch {
      setStatusType("danger");
      setStatusMsg(
        isAm ? "የኔትወርክ ስህተት ተከስቷል።" : "Network error while updating password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
      <div className="mb-3">
        <span className="badge bg-dark text-info mb-1">STUDENT ACCOUNT</span>
        <h5 className="fw-bold mb-1">
          {isAm ? "የይለፍ ቃል ብቻ መቀየር (Change Password Only)" : "Change Password Only"}
        </h5>
        <small className="text-muted d-block">
          Default password for new/freshman accounts: <strong>stud123</strong>. Other student records are read-only and cannot be edited.
        </small>
      </div>

      {/* Read-only student record summary */}
      <div className="row g-2 p-3 mb-3 bg-light rounded-3 small">
        <div className="col-md-4">
          <strong>ID:</strong> {student?.institution_student_id || "-"}
        </div>
        <div className="col-md-4">
          <strong>Name:</strong> {student?.full_name || "-"}
        </div>
        <div className="col-md-4">
          <strong>Department:</strong> {student?.department || "-"}
        </div>
      </div>

      {statusMsg && (
        <div className={`alert alert-${statusType} py-2 small`} role="alert">
          {statusMsg}
        </div>
      )}

      <form onSubmit={handlePasswordSubmit} className="row g-2 align-items-end">
        <div className="col-md-4">
          <label className="form-label small fw-semibold mb-1">
            {isAm ? "የአሁኑ የይለፍ ቃል (Default: stud123)" : "Current Password (Default: stud123)"}
          </label>
          <input
            type="password"
            className="form-control form-control-sm"
            placeholder="stud123"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <label className="form-label small fw-semibold mb-1">
            {isAm ? "አዲስ የይለፍ ቃል *" : "New Password *"}
          </label>
          <input
            type="password"
            className="form-control form-control-sm"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <div className="col-md-3">
          <label className="form-label small fw-semibold mb-1">
            {isAm ? "አዲሱን የይለፍ ቃል ያረጋግጡ *" : "Confirm New Password *"}
          </label>
          <input
            type="password"
            className="form-control form-control-sm"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        <div className="col-md-2">
          <button
            type="submit"
            className="btn btn-sm btn-primary fw-bold w-100"
            disabled={saving}
          >
            {saving ? "Saving..." : isAm ? "ቀይር" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}