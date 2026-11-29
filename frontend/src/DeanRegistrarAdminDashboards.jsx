import React, { useEffect, useState } from "react";
import { apiFetch } from "../api";

export function DeanDashboard({ user, onLogout }) {
  const [heads, setHeads] = useState([]);
  const [form, setForm] = useState({ staff_code: "", full_name: "", department: "", password: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    loadHeads();
  }, []);

  async function loadHeads() {
    try {
      const data = await apiFetch("/api/staff/authorities");
      setHeads(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function registerHead(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch("/api/staff/register-authority", {
        method: "POST",
        body: JSON.stringify({ ...form, role: "head", college: user.college }),
      });
      setMsg(res.message);
      setForm({ staff_code: "", full_name: "", department: "", password: "" });
      loadHeads();
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div style={{ padding: 20, maxWidth: 900, margin: "0 auto", color: "#fff" }}>
      <header style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2>የኮሌጅ ዲን ዳሽቦርድ (College Dean)</h2>
          <p>{user.full_name} • {user.college}</p>
        </div>
        <button onClick={onLogout} style={{ background: "#dc2626", color: "#fff", padding: "8px 16px", border: "none", borderRadius: 6 }}>ውጣ</button>
      </header>
      {msg && <div style={{ background: "#065f46", padding: 10, marginBottom: 10 }}>{msg}</div>}
      {err && <div style={{ background: "#991b1b", padding: 10, marginBottom: 10 }}>{err}</div>}

      <form onSubmit={registerHead} style={{ maxWidth: 420, display: "grid", gap: 10, marginBottom: 24 }}>
        <h3>አዲስ Department Head መመዝገቢያ</h3>
        <input placeholder="Head Code (ለምሳሌ head_cs)" value={form.staff_code} onChange={(e) => setForm({ ...form, staff_code: e.target.value })} required />
        <input placeholder="ሙሉ ስም" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
        <input placeholder="ዲፓርትመንት (ለምሳሌ Computer Science)" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
        <input type="password" placeholder="የይለፍ ቃል" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button type="submit">Department Head መዝግብ</button>
      </form>

      <h3>የተመዘገቡ Department Heads</h3>
      {heads.map((h) => (
        <div key={h.staff_code} style={{ background: "#1e293b", padding: 10, marginBottom: 8, borderRadius: 6 }}>
          {h.full_name} ({h.staff_code}) — {h.department} [{h.role}]
        </div>
      ))}
    </div>
  );
}

export function RegistrarDashboard({ user, onLogout }) {
  const [registrations, setRegistrations] = useState([]);
  const [grades, setGrades] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    const cData = await apiFetch("/api/courses");
    setRegistrations(cData.registrations || []);
    const gData = await apiFetch("/api/staff/grades");
    setGrades(Array.isArray(gData) ? gData : []);
  }

  async function updateReg(id, status) {
    const res = await apiFetch(`/api/staff/registrations/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
    setMsg(res.message);
    loadAll();
  }

  async function toggleRelease(release) {
    const res = await apiFetch("/api/staff/grades/release", {
      method: "POST",
      body: JSON.stringify({ release }),
    });
    setMsg(res.message);
    loadAll();
  }

  return (
    <div style={{ padding: 20, maxWidth: 950, margin: "0 auto", color: "#fff" }}>
      <header style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2>የሬጅስትራር ዳሽቦርድ (Registrar Staff)</h2>
          <p>{user.full_name} • {user.department}</p>
        </div>
        <button onClick={onLogout} style={{ background: "#dc2626", color: "#fff", padding: "8px 16px", border: "none", borderRadius: 6 }}>ውጣ</button>
      </header>
      {msg && <div style={{ background: "#065f46", padding: 10, marginBottom: 10 }}>{msg}</div>}

      <div style={{ marginBottom: 20 }}>
        <h3>የውጤት መልቀቂያ መቆጣጠሪያ ({grades.length} ውጤቶች)</h3>
        <button onClick={() => toggleRelease(true)} style={{ marginRight: 10 }}>ሁሉንም ውጤቶች ለተማሪዎች ልቀቅ</button>
        <button onClick={() => toggleRelease(false)}>ውጤቶችን ደብቅ</button>
      </div>

      <h3>የኮርስ ምዝገባ ጥያቄዎች</h3>
      {registrations.map((r) => (
        <div key={r.registration_id} style={{ background: "#1e293b", padding: 10, marginBottom: 8, borderRadius: 6, display: "flex", justifyContent: "space-between" }}>
          <span>Student #{r.student_id} • Dept: {r.department} • Status: <strong>{r.status}</strong></span>
          <div>
            <button onClick={() => updateReg(r.registration_id, "approved")} style={{ marginRight: 6 }}>Approve</button>
            <button onClick={() => updateReg(r.registration_id, "rejected")}>Reject</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminDashboard({ user, onLogout }) {
  const [authorities, setAuthorities] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ staff_code: "", full_name: "", role: "dean", department: "", college: "Injibara University", password: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const aData = await apiFetch("/api/staff/authorities");
      setAuthorities(Array.isArray(aData) ? aData : []);
      const sData = await apiFetch("/api/staff/students");
      setStudents(Array.isArray(sData) ? sData : []);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function createAccount(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch("/api/staff/register-authority", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setMsg(res.message);
      setForm({ staff_code: "", full_name: "", role: "dean", department: "", college: "Injibara University", password: "" });
      loadAll();
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div style={{ padding: 20, maxWidth: 1000, margin: "0 auto", color: "#fff" }}>
      <header style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2>የሲስተም አስተዳዳሪ ዳሽቦርድ (System Admin)</h2>
          <p>{user.full_name} • ጠቅላላ ተማሪዎች: {students.length} • ጠቅላላ ሰራተኞች: {authorities.length}</p>
        </div>
        <button onClick={onLogout} style={{ background: "#dc2626", color: "#fff", padding: "8px 16px", border: "none", borderRadius: 6 }}>ውጣ</button>
      </header>
      {msg && <div style={{ background: "#065f46", padding: 10, marginBottom: 10 }}>{msg}</div>}
      {err && <div style={{ background: "#991b1b", padding: 10, marginBottom: 10 }}>{err}</div>}

      <form onSubmit={createAccount} style={{ maxWidth: 450, display: "grid", gap: 8, marginBottom: 24 }}>
        <h3>ማንኛውንም የስራ ኃላፊ (Dean / Head / Teacher / Staff) መፍጠሪያ</h3>
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="dean">College Dean</option>
          <option value="head">Department Head</option>
          <option value="teacher">Teacher</option>
          <option value="staff">Registrar Staff</option>
          <option value="admin">System Admin</option>
        </select>
        <input placeholder="Staff Code" value={form.staff_code} onChange={(e) => setForm({ ...form, staff_code: e.target.value })} required />
        <input placeholder="ሙሉ ስም" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
        <input placeholder="ዲፓርትመንት" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
        <input type="password" placeholder="የይለፍ ቃል" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button type="submit">መለያ ፍጠር</button>
      </form>

      <h3>ሁሉም የስርዓቱ ኃላፊዎች (All Authorities)</h3>
      {authorities.map((a) => (
        <div key={a.staff_code} style={{ background: "#1e293b", padding: 10, marginBottom: 6, borderRadius: 6 }}>
          <strong>[{a.role.toUpperCase()}]</strong> {a.full_name} ({a.staff_code}) — {a.department}
        </div>
      ))}
    </div>
  );
}

