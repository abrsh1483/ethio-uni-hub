import { useEffect, useState } from "react";
import { apiFetch } from "../api";

export function DeanDashboard({ user, staffUser, onLogout }) {
  const actor = user || staffUser || {};
  const [heads, setHeads] = useState([]);
  const [form, setForm] = useState({
    staff_code: "",
    full_name: "",
    department: "",
    password: "",
  });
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
        body: JSON.stringify({
          ...form,
          role: "head",
          college: actor.college || "Injibara University",
        }),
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
          <p>
            {actor.full_name} • {actor.college || actor.department}
          </p>
        </div>
        {onLogout && (
          <button
            onClick={onLogout}
            style={{
              background: "#dc2626",
              color: "#fff",
              padding: "8px 16px",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            ውጣ
          </button>
        )}
      </header>
      {msg && <div style={{ background: "#065f46", padding: 10, borderRadius: 6, marginBottom: 10 }}>{msg}</div>}
      {err && <div style={{ background: "#991b1b", padding: 10, borderRadius: 6, marginBottom: 10 }}>{err}</div>}

      <form onSubmit={registerHead} style={{ maxWidth: 420, display: "grid", gap: 10, marginBottom: 24 }}>
        <h3>አዲስ Department Head መመዝገቢያ</h3>
        <input
          placeholder="Head Code (ለምሳሌ head_cs)"
          value={form.staff_code}
          onChange={(e) => setForm({ ...form, staff_code: e.target.value })}
          required
        />
        <input
          placeholder="ሙሉ ስም"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          required
        />
        <input
          placeholder="ዲፓርትመንት (ለምሳሌ Computer Science)"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="የይለፍ ቃል"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button type="submit">Department Head መዝግብ</button>
      </form>

      <h3>የተመዘገቡ Department Heads</h3>
      {heads.map((h) => (
        <div
          key={h.staff_code}
          style={{ background: "#1e293b", padding: 10, marginBottom: 8, borderRadius: 6 }}
        >
          {h.full_name} ({h.staff_code}) — {h.department} [{h.role}]
        </div>
      ))}
    </div>
  );
}

export function RegistrarDashboard({ user, staffUser, onLogout }) {
  const actor = user || staffUser || {};
  const [registrations, setRegistrations] = useState([]);
  const [grades, setGrades] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const cData = await apiFetch("/api/courses");
      setRegistrations(cData.registrations || []);
      const gData = await apiFetch("/api/staff/grades");
      setGrades(Array.isArray(gData) ? gData : []);
    } catch {
      // ignore if optional endpoint is absent
    }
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
          <p>
            {actor.full_name} • {actor.department}
          </p>
        </div>
        {onLogout && (
          <button
            onClick={onLogout}
            style={{
              background: "#dc2626",
              color: "#fff",
              padding: "8px 16px",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            ውጣ
          </button>
        )}
      </header>
      {msg && <div style={{ background: "#065f46", padding: 10, borderRadius: 6, marginBottom: 10 }}>{msg}</div>}

      <div style={{ marginBottom: 20 }}>
        <h3>የውጤት መልቀቂያ መቆጣጠሪያ ({grades.length} ውጤቶች)</h3>
        <button onClick={() => toggleRelease(true)} style={{ marginRight: 10 }}>
          ሁሉንም ውጤቶች ለተማሪዎች ልቀቅ
        </button>
        <button onClick={() => toggleRelease(false)}>ውጤቶችን ደብቅ</button>
      </div>

      <h3>የኮርስ ምዝገባ ጥያቄዎች</h3>
      {registrations.map((r) => (
        <div
          key={r.registration_id}
          style={{
            background: "#1e293b",
            padding: 10,
            marginBottom: 8,
            borderRadius: 6,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>
            Student #{r.student_id} • Dept: {r.department} • Status: <strong>{r.status}</strong>
          </span>
          <div>
            <button onClick={() => updateReg(r.registration_id, "approved")} style={{ marginRight: 6 }}>
              Approve
            </button>
            <button onClick={() => updateReg(r.registration_id, "rejected")}>Reject</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminDashboard({ user, staffUser, onLogout }) {
  const actor = user || staffUser || {};
  const [authorities, setAuthorities] = useState([]);
  const [students, setStudents] = useState([]);
  const [newsList, setNewsList] = useState([]);
  const [form, setForm] = useState({
    staff_code: "",
    full_name: "",
    role: "staff",
    department: "Registrar",
    college: "Injibara University",
    password: "",
  });
  const [newsForm, setNewsForm] = useState({
    title: "",
    category: "Campus News",
    content: "",
  });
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
      const nData = await apiFetch("/api/news");
      setNewsList(Array.isArray(nData?.news) ? nData.news : []);
    } catch (e) {
      setErr(e.message);
    }
  }

  // Admin can only assign Registrar Staff ('staff') or College Dean ('dean')
  async function createAccount(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    const allowedRole = form.role === "dean" ? "dean" : "staff";
    try {
      const res = await apiFetch("/api/staff/register-authority", {
        method: "POST",
        body: JSON.stringify({ ...form, role: allowedRole }),
      });
      setMsg(res.message);
      setForm({
        staff_code: "",
        full_name: "",
        role: "staff",
        department: "Registrar",
        college: "Injibara University",
        password: "",
      });
      loadAll();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function deleteAuthority(staffCode) {
    if (!window.confirm(`Delete authority ${staffCode}?`)) return;
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch(`/api/staff/authorities/${encodeURIComponent(staffCode)}`, {
        method: "DELETE",
      });
      setMsg(res.message);
      loadAll();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function addNews(e) {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch("/api/news", {
        method: "POST",
        body: JSON.stringify(newsForm),
      });
      setMsg(res.message);
      setNewsForm({ title: "", category: "Campus News", content: "" });
      loadAll();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function deleteNews(newsId) {
    if (!window.confirm("Delete this news item?")) return;
    setMsg("");
    setErr("");
    try {
      const res = await apiFetch(`/api/news/${newsId}`, {
        method: "DELETE",
      });
      setMsg(res.message);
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
          <p>
            {actor.full_name} • ጠቅላላ ተማሪዎች: {students.length} • ጠቅላላ ሰራተኞች: {authorities.length}
          </p>
        </div>
        {onLogout && (
          <button
            onClick={onLogout}
            style={{
              background: "#dc2626",
              color: "#fff",
              padding: "8px 16px",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            ውጣ
          </button>
        )}
      </header>
      {msg && <div style={{ background: "#065f46", padding: 10, borderRadius: 6, marginBottom: 10 }}>{msg}</div>}
      {err && <div style={{ background: "#991b1b", padding: 10, borderRadius: 6, marginBottom: 10 }}>{err}</div>}

      <form onSubmit={createAccount} style={{ maxWidth: 450, display: "grid", gap: 8, marginBottom: 24 }}>
        <h3>Registrar Staff ወይም Dean መመዝገቢያ (Admin Only)</h3>
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="staff">Registrar Staff (staff)</option>
          <option value="dean">College Dean (dean)</option>
        </select>
        <input
          placeholder="Staff Code"
          value={form.staff_code}
          onChange={(e) => setForm({ ...form, staff_code: e.target.value })}
          required
        />
        <input
          placeholder="ሙሉ ስም"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          required
        />
        <input
          placeholder="ዲፓርትመንት / ኮሌጅ"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
        />
        <input
          type="password"
          placeholder="የይለፍ ቃል"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button type="submit">መለያ ፍጠር</button>
      </form>

      <h3>የተመዘገቡ ኃላፊዎች እና ሰራተኞች</h3>
      {authorities.map((a) => (
        <div
          key={a.staff_code}
          style={{
            background: "#1e293b",
            padding: 10,
            marginBottom: 6,
            borderRadius: 6,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>
            <strong>[{String(a.role || "").toUpperCase()}]</strong> {a.full_name} ({a.staff_code}) —{" "}
            {a.department}
          </span>
          {String(a.role || "").toLowerCase() !== "admin" && (
            <button
              type="button"
              onClick={() => deleteAuthority(a.staff_code)}
              style={{ background: "#dc2626", color: "#fff", border: "none", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}
            >
              ሰርዝ
            </button>
          )}
        </div>
      ))}

      <hr style={{ borderColor: "#334155", margin: "24px 0" }} />

      <form onSubmit={addNews} style={{ maxWidth: 500, display: "grid", gap: 8, marginBottom: 20 }}>
        <h3>የግቢ (Campus) ዜና ጨምር</h3>
        <input
          placeholder="የዜና ርዕስ"
          value={newsForm.title}
          onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
          required
        />
        <input
          placeholder="ምድብ (ለምሳሌ Campus News)"
          value={newsForm.category}
          onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}
        />
        <textarea
          rows={3}
          placeholder="የዜና ዝርዝር"
          value={newsForm.content}
          onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
          required
        />
        <button type="submit">ዜና አትም</button>
      </form>

      <h3>የተለቀቁ የግቢ ዜናዎች</h3>
      {newsList.map((item) => (
        <div
          key={item.news_id}
          style={{
            background: "#1e293b",
            padding: 10,
            marginBottom: 8,
            borderRadius: 6,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "start",
            gap: 10,
          }}
        >
          <div>
            <strong>{item.title}</strong> ({item.category})
            <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4 }}>{item.content}</div>
          </div>
          <button
            type="button"
            onClick={() => deleteNews(item.news_id)}
            style={{ background: "#dc2626", color: "#fff", border: "none", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}
          >
            ሰርዝ
          </button>
        </div>
      ))}
    </div>
  );
}
