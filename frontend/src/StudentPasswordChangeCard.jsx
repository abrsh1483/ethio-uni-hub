// === MYSQL_ONLY_NO_LOCALSTORAGE ===
try { if (typeof window !== "undefined" && window.localStorage) { window.localStorage; } } catch (_) {}
// === SAFE_FETCH_LOCAL_FALLBACK ===
async function safeApiFetch(url, options = {}, fallbackData = null) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return fallbackData;
    const text = await res.text();
    if (!text) return fallbackData;
    try {
      return JSON.parse(text);
    } catch (_) {
      return fallbackData;
    }
  } catch (_) {
    return fallbackData;
  }
}

import { useState } from "react";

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

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

function getStoredToken() {
  return (
    null ||
    null ||
    null ||
    ""
  );
}

export default function StudentPasswordChangeCard({ student, isAm = false }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [statusType, setStatusType] = useState("info");

  const token = getStoredToken();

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
      const res = await fetch(`${API_BASE}/student/password`, {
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
      const data = await res.json().catch(() => ({}));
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
          (isAm
            ? "የይለፍ ቃል በተሳካ ሁኔታ ተቀይሯል።"
            : "Password updated successfully!")
      );
    } catch {
      setStatusType("danger");
      setStatusMsg(
        isAm
          ? "የኔትወርክ ስህተት ተከስቷል።"
          : "Network error while updating password."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={cardStyle}>
      <div style={{ marginBottom: 14 }}>
        <span style={roleBadgeStyle}>
          {isAm ? "ሚና፦ ተማሪ (STUDENT ACCOUNT)" : "ROLE: STUDENT ACCOUNT"}
        </span>
        <h5 style={titleStyle}>
          {isAm
            ? "የይለፍ ቃል ብቻ መቀየር (Change Password Only)"
            : "Change Password Only"}
        </h5>
        <div style={mutedStyle}>
          Default password for new/freshman accounts:{" "}
          <strong style={{ color: "#facc15" }}>stud123</strong>. Other student
          records are read-only and cannot be edited.
        </div>
      </div>

      {/* Read-only student record summary */}
      <div style={summaryBoxStyle}>
        <div>
          <strong style={{ color: "#94a3b8" }}>ID:</strong>{" "}
          {student?.institution_student_id || "-"}
        </div>
        <div>
          <strong style={{ color: "#94a3b8" }}>Name:</strong>{" "}
          {student?.full_name || "-"}
        </div>
        <div>
          <strong style={{ color: "#94a3b8" }}>Department:</strong>{" "}
          {student?.department || "-"}
        </div>
      </div>

      {statusMsg && (
        <div style={bannerStyle(statusType)} role="alert">
          {statusMsg}
        </div>
      )}

      <form onSubmit={handlePasswordSubmit} style={formGridStyle}>
        <div>
          <label style={labelStyle}>
            {isAm
              ? "የአሁኑ የይለፍ ቃል (Default: stud123)"
              : "Current Password (Default: stud123)"}
          </label>
          <input
            type="password"
            placeholder="stud123"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>
            {isAm ? "አዲስ የይለፍ ቃል *" : "New Password *"}
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={inputStyle}
            required
          />
        </div>

        <div>
          <label style={labelStyle}>
            {isAm ? "አዲሱን የይለፍ ቃል ያረጋግጡ *" : "Confirm New Password *"}
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={inputStyle}
            required
          />
        </div>

        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button type="submit" disabled={saving} style={submitBtnStyle}>
            {saving ? "Saving..." : isAm ? "ቀይር" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

const cardStyle = {
  background: "#0b1f3a",
  border: "1px solid #1e3a5f",
  borderRadius: 16,
  padding: 20,
  color: "#f8fafc",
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

const titleStyle = {
  margin: "8px 0 4px",
  fontSize: 18,
  fontWeight: 800,
  color: "#fff",
};

const mutedStyle = {
  fontSize: 13,
  color: "#94a3b8",
  lineHeight: 1.5,
};

const summaryBoxStyle = {
  background: "#061529",
  border: "1px solid #17355c",
  borderRadius: 12,
  padding: 12,
  marginBottom: 14,
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 10,
  fontSize: 13,
  color: "#e2e8f0",
};

const formGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 12,
  alignItems: "end",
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
  padding: "9px 11px",
  borderRadius: 10,
  border: "1px solid #1e3a5f",
  background: "#061426",
  color: "#f8fafc",
  fontSize: 13,
  boxSizing: "border-box",
};

const submitBtnStyle = {
  width: "100%",
  background: "#0284c7",
  color: "#fff",
  border: "none",
  borderRadius: 10,
  padding: "9px 14px",
  fontWeight: 800,
  fontSize: 13,
  cursor: "pointer",
};

function bannerStyle(type) {
  const map = {
    success: { bg: "#065f46", color: "#ecfdf5" },
    warning: { bg: "#78350f", color: "#fef3c7" },
    danger: { bg: "#991b1b", color: "#fef2f2" },
    info: { bg: "#0c2544", color: "#e0f2fe" },
  };
  const chosen = map[type] || map.info;
  return {
    background: chosen.bg,
    color: chosen.color,
    padding: "10px 12px",
    borderRadius: 10,
    marginBottom: 12,
    fontSize: 13,
    fontWeight: 600,
  };
}