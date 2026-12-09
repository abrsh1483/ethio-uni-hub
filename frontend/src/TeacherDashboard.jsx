import React, { useState } from "react";

export default function TeacherDashboard({ user, currentUser, onLogout }) {
  const activeUser = user || currentUser || {};
  const teacherName = activeUser.fullName || activeUser.name || "Teacher";
  const teacherCode = activeUser.teacherId || activeUser.code || activeUser.id || "";
  const [note, setNote] = useState("");

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#041021",
        color: "#f1f5f9",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
      }}
    >
      <header
        style={{
          background: "#07172e",
          borderBottom: "1px solid #152c4e",
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              background: "#f59e0b",
              color: "#041021",
              fontWeight: 800,
              padding: "5px 9px",
              borderRadius: 6,
              fontSize: 13,
            }}
          >
            INU
          </span>
          <strong>እንጅባራ ዩኒቨርሲቲ — አዲስ የመምህር ዳሽቦርድ</strong>
        </div>

        {typeof onLogout === "function" && (
          <button
            type="button"
            onClick={onLogout}
            style={{
              background: "#dc2626",
              color: "#ffffff",
              border: "none",
              borderRadius: 6,
              padding: "7px 14px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            ውጣ
          </button>
        )}
      </header>

      <main style={{ maxWidth: 1040, margin: "0 auto", padding: "24px 18px" }}>
        <div
          style={{
            background: "#071b36",
            border: "1px solid #16345e",
            borderRadius: 12,
            padding: 20,
          }}
        >
          <h2 style={{ margin: "0 0 6px" }}>የመምህር ዳሽቦርድ (Starter)</h2>
          <p style={{ margin: "0 0 16px", color: "#93c5fd", fontSize: 14 }}>
            {teacherName} {teacherCode ? `(${teacherCode})` : ""} — በ Department Head የተመዘገበ መለያ
          </p>

          <div style={{ background: "#051429", border: "1px solid #183661", borderRadius: 10, padding: 16 }}>
            <div style={{ fontSize: 14, marginBottom: 10 }}>
              መነሻ ዳሽቦርድ ዝግጁ ነው። የሚቀጥለውን ክፍል አንድ በአንድ እናስተካክላለን።
            </div>
            <input
              type="text"
              placeholder="የሙከራ ማስታወሻ..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{
                width: "100%",
                maxWidth: 420,
                padding: "8px 10px",
                borderRadius: 6,
                border: "1px solid #274978",
                background: "#081c38",
                color: "#fff",
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
