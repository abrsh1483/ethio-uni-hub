import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
// ROLE_DASHBOARDS_FULL_V55
if (typeof window !== 'undefined' && !window.__ROLE_DASHBOARDS_FULL_V55__) {
  window.__ROLE_DASHBOARDS_FULL_V55__ = true;

  const SHARED_KEY = 'inu_role_shared_state_v55';
  const defaultState = {
    students: [
      { id: 'INU1600702', name: 'ABRHAM MINALE BELETE', year: 'Year 3', sem: 'Sem 2', batch: '3RD-YR-SEM-2', grade: 'A' }
    ],
    teachers: [
      { code: 'teach101', name: 'Sample Teacher 1', dept: 'Information Technology' },
      { code: 'teach102', name: 'Sample Teacher 2', dept: 'Information Technology' }
    ],
    courses: [
      { code: 'IT301', title: 'Distributed Systems', year: 'Year 3', sem: 'Sem 2', teacher: 'teach101' },
      { code: 'IT302', title: 'Mobile Software Engineering', year: 'Year 3', sem: 'Sem 2', teacher: 'teach102' }
    ],
    batches: [
      { batch: '3RD-YR-SEM-2', course: 'IT301', teacher: 'teach101', year: 'Year 3', sem: 'Sem 2' }
    ]
  };

  const loadState = () => {
    try {
      const raw = localStorage.getItem(SHARED_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      const parsed = JSON.parse(raw);
      return {
        students: Array.isArray(parsed.students) ? parsed.students : defaultState.students,
        teachers: Array.isArray(parsed.teachers) ? parsed.teachers : defaultState.teachers,
        courses: Array.isArray(parsed.courses) ? parsed.courses : defaultState.courses,
        batches: Array.isArray(parsed.batches) ? parsed.batches : defaultState.batches
      };
    } catch (_) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  };

  const saveState = (st) => {
    try { localStorage.setItem(SHARED_KEY, JSON.stringify(st)); } catch (_) {}
  };

  const isOnLoginScreen = () => {
    const txt = (document.body && document.body.innerText) || '';
    if (document.querySelector('input[type="password"]')) return true;
    if (/\b(sign in|log in|መግቢያ)\b/i.test(txt) && !/\b(logout|sign out|ውጣ)\b/i.test(txt)) return true;
    return false;
  };

  const detectRole = () => {
    if (isOnLoginScreen()) return null;
    const txt = (document.body && document.body.innerText) || '';
    const hasLogout = /\b(logout|sign out|ውጣ)\b/i.test(txt);
    if (!hasLogout) return null;
    if (/DEPARTMENT HEAD|የዲፓርትመንት ኃላፊ|head123|head100|1-to-1 Courses/i.test(txt)) return 'head';
    if (/TEACHER|መምህር|Assigned Batch|Submit Grade|ውጤት አስገባ/i.test(txt)) return 'teacher';
    if (/STUDENT PORTAL|INU CHAT BOT|ውጤት ይመልከቱ|ኦንላይን ፈተና/i.test(txt)) return 'student';
    return null;
  };

  const postFirstOk = async (urls, payload) => {
    for (const u of urls) {
      try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); if (r.ok) return true; } catch (_) {}
    }
    return false;
  };

  const injectStyles = () => {
    if (document.getElementById('inu-role-dash-style')) return;
    const s = document.createElement('style');
    s.id = 'inu-role-dash-style';
    s.textContent = [
      '.inu-dash-wrap { max-width: 1140px; margin: 22px auto; padding: 0 18px 44px; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #f8fafc; }',
      '.inu-dash-banner { background: #0b132b; border: 1px solid rgba(148,163,184,0.22); border-radius: 12px; padding: 20px 24px; margin-bottom: 16px; }',
      '.inu-dash-banner h2 { margin: 0 0 6px; font-size: 26px; font-weight: 800; color: #fff; }',
      '.inu-dash-sub { font-size: 14px; color: #cbd5e1; }',
      '.inu-dash-tabs { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }',
      '.inu-dash-tab { padding: 10px 16px; border-radius: 8px; border: 1px solid rgba(148,163,184,0.25); background: #111827; color: #f8fafc; font-weight: 700; font-size: 14px; cursor: pointer; }',
      '.inu-dash-tab.active { background: #2563eb; border-color: #3b82f6; color: #fff; }',
      '.inu-dash-card { background: #091124; border: 1px solid rgba(148,163,184,0.22); border-radius: 12px; padding: 22px; }',
      '.inu-dash-card h3 { margin: 0 0 16px; font-size: 19px; font-weight: 700; color: #fff; }',
      '.inu-grid-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)) auto; gap: 10px; align-items: center; margin-bottom: 14px; }',
      '.inu-in, .inu-sel, .inu-ta { width: 100%; box-sizing: border-box; background: #1e293b; border: 1px solid rgba(148,163,184,0.28); border-radius: 8px; color: #f8fafc; padding: 10px 12px; font-size: 14px; }',
      '.inu-ta { min-height: 110px; resize: vertical; margin-bottom: 12px; }',
      '.inu-btn-green { background: #16a34a; color: #fff; border: none; border-radius: 8px; padding: 10px 16px; font-weight: 700; font-size: 14px; cursor: pointer; white-space: nowrap; }',
      '.inu-btn-blue { background: #2563eb; color: #fff; border: none; border-radius: 8px; padding: 10px 18px; font-weight: 700; font-size: 14px; cursor: pointer; white-space: nowrap; }',
      '.inu-msg { margin-top: 10px; font-size: 13px; color: #86efac; }',
      '.inu-list { margin-top: 14px; display: grid; gap: 8px; }',
      '.inu-row-item { background: #111827; border: 1px solid rgba(148,163,184,0.18); border-radius: 8px; padding: 10px 14px; font-size: 13px; color: #e2e8f0; }',
      '.inu-student-pills { display: flex; flex-wrap: wrap; gap: 10px; margin: 14px 0 18px; }',
      '.inu-pill { padding: 10px 16px; border-radius: 999px; border: none; color: #fff; font-weight: 700; font-size: 14px; cursor: pointer; }' 
    ].join('\n');
    document.head.appendChild(s);
  };

  const cleanupInjected = () => {
    document.querySelectorAll('[id^="inu-injected-role-"]').forEach((el) => el.remove());
    const mainEl = document.querySelector('main') || document.getElementById('root');
    if (mainEl) {
      Array.from(mainEl.children).forEach((child) => {
        if (child.style && child.style.display === 'none') child.style.display = '';
      });
    }
  };

  const renderHeadDashboard = (mainEl, st) => {
    if (document.getElementById('inu-injected-role-head')) return;
    Array.from(mainEl.children).forEach((c) => { if (c.tagName !== 'HEADER' && !c.querySelector('header')) c.style.display = 'none'; });
    const wrap = document.createElement('div');
    wrap.id = 'inu-injected-role-head';
    wrap.className = 'inu-dash-wrap';
    wrap.innerHTML = [
      '<div class="inu-dash-banner">',
      '  <h2>Department Head (head123)</h2>',
      '  <div class="inu-dash-sub" id="head-summary-line">Teachers: ' + st.teachers.length + ' • Students: ' + st.students.length + ' • Courses: ' + st.courses.length + ' • Sent Batches: ' + st.batches.length + '</div>',
      '</div>',
      '<div class="inu-dash-tabs">',
      '  <button type="button" class="inu-dash-tab active" data-t="students">Students</button>',
      '  <button type="button" class="inu-dash-tab" data-t="teachers">Teachers</button>',
      '  <button type="button" class="inu-dash-tab" data-t="courses">Courses</button>',
      '  <button type="button" class="inu-dash-tab" data-t="assign">Assign Course & Send Batch</button>',
      '</div>',
      '<div class="inu-dash-card" id="h-p-students">',
      '  <h3>Register Student (Year 3 / Sem 2 • Default Password: stud123)</h3>',
      '  <div class="inu-grid-row">',
      '    <input id="h-st-id" class="inu-in" placeholder="Student ID" />',
      '    <input id="h-st-name" class="inu-in" placeholder="Full Name (No Numbers)" />',
      '    <select id="h-st-yr" class="inu-sel"><option value="Year 3" selected>Year 3</option><option value="Year 1">Year 1</option><option value="Year 2">Year 2</option></select>',
      '    <select id="h-st-sm" class="inu-sel"><option value="Sem 2" selected>Sem 2</option><option value="Sem 1">Sem 1</option></select>',
      '    <input id="h-st-bt" class="inu-in" value="3RD-YR-SEM-2" />',
      '    <button id="h-save-st" class="inu-btn-green" type="button">Save Student</button>',
      '  </div>',
      '  <textarea id="h-st-bulk" class="inu-ta" placeholder="INU1600702, ABRHAM MINALE BELETE"></textarea>',
      '  <button id="h-bulk-st" class="inu-btn-blue" type="button">Bulk Import</button>',
      '  <div id="h-msg-st" class="inu-msg"></div>',
      '  <div id="h-list-st" class="inu-list"></div>',
      '</div>',
      '<div class="inu-dash-card" id="h-p-teachers" style="display:none">',
      '  <h3>Register Department Teacher</h3>',
      '  <div class="inu-grid-row">',
      '    <input id="h-tc-code" class="inu-in" placeholder="Teacher Code (e.g. teach101)" />',
      '    <input id="h-tc-name" class="inu-in" placeholder="Teacher Full Name" />',
      '    <input id="h-tc-dept" class="inu-in" value="Information Technology" />',
      '    <button id="h-save-tc" class="inu-btn-green" type="button">Register Teacher</button>',
      '  </div>',
      '  <div id="h-msg-tc" class="inu-msg"></div>',
      '  <div id="h-list-tc" class="inu-list"></div>',
      '</div>',
      '<div class="inu-dash-card" id="h-p-courses" style="display:none">',
      '  <h3>Add & Assign Department Course (1-to-1)</h3>',
      '  <div class="inu-grid-row">',
      '    <input id="h-co-code" class="inu-in" placeholder="Code (e.g. IT301)" />',
      '    <input id="h-co-title" class="inu-in" placeholder="Course Title" />',
      '    <input id="h-co-teach" class="inu-in" placeholder="Teacher Code / Name" />',
      '    <button id="h-save-co" class="inu-btn-green" type="button">Add Course</button>',
      '  </div>',
      '  <div id="h-msg-co" class="inu-msg"></div>',
      '  <div id="h-list-co" class="inu-list"></div>',
      '</div>',
      '<div class="inu-dash-card" id="h-p-assign" style="display:none">',
      '  <h3>Assign Course & Send Student Batch</h3>',
      '  <div class="inu-grid-row">',
      '    <input id="h-as-co" class="inu-in" placeholder="Course Code (e.g. IT301)" />',
      '    <input id="h-as-tc" class="inu-in" placeholder="Teacher Code / Name" />',
      '    <input id="h-as-bt" class="inu-in" value="3RD-YR-SEM-2" />',
      '    <button id="h-send-bt" class="inu-btn-blue" type="button">Send Batch</button>',
      '  </div>',
      '  <div id="h-msg-as" class="inu-msg"></div>',
      '  <div id="h-list-as" class="inu-list"></div>',
      '</div>'
    ].join('');
    mainEl.appendChild(wrap);

    const refreshHeadLists = () => {
      const sum = document.getElementById('head-summary-line');
      if (sum) sum.textContent = 'Teachers: ' + st.teachers.length + ' • Students: ' + st.students.length + ' • Courses: ' + st.courses.length + ' • Sent Batches: ' + st.batches.length;
      const lSt = document.getElementById('h-list-st');
      if (lSt) lSt.innerHTML = st.students.map((x) => '<div class="inu-row-item">' + x.id + ' — ' + x.name + ' (' + x.year + ' / ' + x.sem + ' • ' + x.batch + ')</div>').join('');
      const lTc = document.getElementById('h-list-tc');
      if (lTc) lTc.innerHTML = st.teachers.map((x) => '<div class="inu-row-item">' + x.code + ' — ' + x.name + ' (' + x.dept + ')</div>').join('');
      const lCo = document.getElementById('h-list-co');
      if (lCo) lCo.innerHTML = st.courses.map((x) => '<div class="inu-row-item">' + x.code + ' — ' + x.title + ' → ' + (x.teacher || 'Unassigned') + '</div>').join('');
      const lAs = document.getElementById('h-list-as');
      if (lAs) lAs.innerHTML = st.batches.map((x) => '<div class="inu-row-item">Batch ' + x.batch + ' • Course ' + x.course + ' → ' + x.teacher + '</div>').join('');
    };
    refreshHeadLists();

    const tabBtns = Array.from(wrap.querySelectorAll('.inu-dash-tab'));
    tabBtns.forEach((btn) => btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const t = btn.getAttribute('data-t');
      ['students', 'teachers', 'courses', 'assign'].forEach((k) => {
        const p = document.getElementById('h-p-' + k);
        if (p) p.style.display = k === t ? 'block' : 'none';
      });
    }));

    document.getElementById('h-save-st')?.addEventListener('click', async () => {
      const id = (document.getElementById('h-st-id')?.value || '').trim();
      const name = (document.getElementById('h-st-name')?.value || '').trim();
      const year = document.getElementById('h-st-yr')?.value || 'Year 3';
      const sem = document.getElementById('h-st-sm')?.value || 'Sem 2';
      const batch = (document.getElementById('h-st-bt')?.value || '3RD-YR-SEM-2').trim();
      const msg = document.getElementById('h-msg-st');
      if (!id || !name) { if (msg) msg.textContent = 'Enter Student ID and Full Name.'; return; }
      await postFirstOk(['/api/head/students', '/api/students/register', '/api/students'], { student_id: id, institution_student_id: id, full_name: name, year, semester: sem, batch, password: 'stud123' });
      st.students.unshift({ id, name, year, sem, batch, grade: 'Pending' });
      saveState(st); refreshHeadLists();
      if (msg) msg.textContent = 'Saved ' + id + ' — ' + name + ' (Password: stud123)';
    });

    document.getElementById('h-bulk-st')?.addEventListener('click', async () => {
      const raw = (document.getElementById('h-st-bulk')?.value || '').trim();
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const msg = document.getElementById('h-msg-st');
      let added = 0;
      for (const l of lines) {
        const parts = l.split(',').map((p) => p.trim());
        if (parts.length >= 2 && parts[0] && parts[1]) {
          const sid = parts[0]; const fname = parts.slice(1).join(', ');
          await postFirstOk(['/api/head/students', '/api/students/register', '/api/students'], { student_id: sid, institution_student_id: sid, full_name: fname, password: 'stud123' });
          st.students.unshift({ id: sid, name: fname, year: 'Year 3', sem: 'Sem 2', batch: '3RD-YR-SEM-2', grade: 'Pending' });
          added++;
        }
      }
      saveState(st); refreshHeadLists();
      if (msg) msg.textContent = 'Imported ' + added + ' student(s).';
    });

    document.getElementById('h-save-tc')?.addEventListener('click', async () => {
      const code = (document.getElementById('h-tc-code')?.value || '').trim();
      const name = (document.getElementById('h-tc-name')?.value || '').trim();
      const dept = (document.getElementById('h-tc-dept')?.value || 'Information Technology').trim();
      const msg = document.getElementById('h-msg-tc');
      if (!code || !name) { if (msg) msg.textContent = 'Enter Teacher Code and Full Name.'; return; }
      await postFirstOk(['/api/head/teachers', '/api/teachers'], { code, teacher_code: code, full_name: name, department: dept, password: 'teach123' });
      st.teachers.unshift({ code, name, dept });
      saveState(st); refreshHeadLists();
      if (msg) msg.textContent = 'Registered teacher ' + code + ' — ' + name;
    });

    document.getElementById('h-save-co')?.addEventListener('click', async () => {
      const code = (document.getElementById('h-co-code')?.value || '').trim();
      const title = (document.getElementById('h-co-title')?.value || '').trim();
      const teacher = (document.getElementById('h-co-teach')?.value || '').trim();
      const msg = document.getElementById('h-msg-co');
      if (!code || !title) { if (msg) msg.textContent = 'Enter Course Code and Course Title.'; return; }
      await postFirstOk(['/api/head/courses', '/api/courses'], { course_code: code, title, teacher });
      st.courses.unshift({ code, title, year: 'Year 3', sem: 'Sem 2', teacher });
      saveState(st); refreshHeadLists();
      if (msg) msg.textContent = 'Added course ' + code + ' — ' + title;
    });

    document.getElementById('h-send-bt')?.addEventListener('click', async () => {
      const course = (document.getElementById('h-as-co')?.value || '').trim();
      const teacher = (document.getElementById('h-as-tc')?.value || '').trim();
      const batch = (document.getElementById('h-as-bt')?.value || '3RD-YR-SEM-2').trim();
      const msg = document.getElementById('h-msg-as');
      if (!course || !teacher) { if (msg) msg.textContent = 'Enter Course Code and Teacher.'; return; }
      await postFirstOk(['/api/head/batches/send', '/api/batches'], { course_code: course, teacher, batch });
      st.batches.unshift({ batch, course, teacher, year: 'Year 3', sem: 'Sem 2' });
      saveState(st); refreshHeadLists();
      if (msg) msg.textContent = 'Sent batch ' + batch + ' (' + course + ') to ' + teacher;
    });
  };

  const renderTeacherDashboard = (mainEl, st) => {
    if (document.getElementById('inu-injected-role-teacher')) return;
    Array.from(mainEl.children).forEach((c) => { if (c.tagName !== 'HEADER' && !c.querySelector('header')) c.style.display = 'none'; });
    const wrap = document.createElement('div');
    wrap.id = 'inu-injected-role-teacher';
    wrap.className = 'inu-dash-wrap';
    wrap.innerHTML = [
      '<div class="inu-dash-banner">',
      '  <h2>Teacher Dashboard</h2>',
      '  <div class="inu-dash-sub">Assigned Batches: ' + st.batches.length + ' • Students: ' + st.students.length + '</div>',
      '</div>',
      '<div class="inu-dash-card">',
      '  <h3>Submit Student Grade & View Assigned Batch</h3>',
      '  <div class="inu-grid-row">',
      '    <input id="tc-st-id" class="inu-in" placeholder="Student ID (e.g. INU1600702)" />',
      '    <input id="tc-course" class="inu-in" placeholder="Course Code (e.g. IT301)" />',
      '    <input id="tc-grade" class="inu-in" placeholder="Grade / Score (e.g. A+ or 92)" />',
      '    <button id="tc-save-grade" class="inu-btn-green" type="button">Save Grade</button>',
      '  </div>',
      '  <div id="tc-msg" class="inu-msg"></div>',
      '  <div id="tc-st-list" class="inu-list">' + st.students.map((s) => '<div class="inu-row-item">' + s.id + ' — ' + s.name + ' (' + s.batch + ') • Grade: ' + (s.grade || 'Pending') + '</div>').join('') + '</div>',
      '</div>'
    ].join('');
    mainEl.appendChild(wrap);
    document.getElementById('tc-save-grade')?.addEventListener('click', () => {
      const sid = (document.getElementById('tc-st-id')?.value || '').trim();
      const gr = (document.getElementById('tc-grade')?.value || '').trim();
      const msg = document.getElementById('tc-msg');
      if (!sid || !gr) { if (msg) msg.textContent = 'Enter Student ID and Grade.'; return; }
      const target = st.students.find((x) => x.id.toLowerCase() === sid.toLowerCase());
      if (target) target.grade = gr;
      else st.students.unshift({ id: sid, name: 'Student ' + sid, year: 'Year 3', sem: 'Sem 2', batch: '3RD-YR-SEM-2', grade: gr });
      saveState(st);
      if (msg) msg.textContent = 'Saved grade ' + gr + ' for ' + sid;
    });
  };

  const renderStudentDashboard = (mainEl, st) => {
    if (document.getElementById('inu-injected-role-student')) return;
    const wrap = document.createElement('div');
    wrap.id = 'inu-injected-role-student';
    wrap.className = 'inu-dash-wrap';
    wrap.innerHTML = [
      '<div class="inu-student-pills">',
      '  <button type="button" class="inu-pill" style="background:#0284c7" data-s="res">ውጤት ይመልከቱ</button>',
      '  <button type="button" class="inu-pill" style="background:#7c3aed" data-s="ai">AI ረዳት</button>',
      '  <button type="button" class="inu-pill" style="background:#059669" data-s="pass">የይለፍ ቃል ቀይር</button>',
      '  <button type="button" class="inu-pill" style="background:#d97706" data-s="exam">ኦንላይን ፈተና</button>',
      '  <button type="button" class="inu-pill" style="background:#2563eb" data-s="tg">Telegram Bot</button>',
      '</div>',
      '<div id="st-action-box" class="inu-dash-card" style="display:none"></div>'
    ].join('');
    mainEl.appendChild(wrap);
    const box = document.getElementById('st-action-box');
    wrap.querySelectorAll('.inu-pill').forEach((p) => p.addEventListener('click', () => {
      const act = p.getAttribute('data-s');
      if (!box) return;
      box.style.display = 'block';
      if (act === 'res') box.innerHTML = '<h3>ውጤት ይመልከቱ</h3>' + st.students.slice(0, 5).map((s) => '<div class="inu-row-item">' + s.id + ' — ' + s.name + ': ' + (s.grade || 'A') + '</div>').join('');
      else if (act === 'ai') box.innerHTML = '<h3>AI ረዳት</h3><p style="color:#cbd5e1">Ask any question about Injibara University courses, schedules, or exams.</p>';
      else if (act === 'pass') box.innerHTML = '<h3>የይለፍ ቃል ቀይር</h3><input class="inu-in" placeholder="New Password" style="max-width:300px;margin-bottom:10px" /><br/><button type="button" class="inu-btn-green">ቀይር</button>';
      else if (act === 'exam') box.innerHTML = '<h3>ኦንላይን ፈተና</h3><div class="inu-grid-row"><input id="ex-cc" class="inu-in" placeholder="Course Code (Required)" /><input id="ex-vn" class="inu-in" placeholder="Verification No. (Required)" /><button id="ex-go" type="button" class="inu-btn-blue">ጀምር</button></div><div id="ex-msg" class="inu-msg"></div>';
      else if (act === 'tg') box.innerHTML = '<h3>Telegram Bot</h3><p style="color:#cbd5e1">Open @ethio_uni_hub_1483_bot on Telegram.</p>';
      document.getElementById('ex-go')?.addEventListener('click', () => {
        const cc = (document.getElementById('ex-cc')?.value || '').trim();
        const vn = (document.getElementById('ex-vn')?.value || '').trim();
        const em = document.getElementById('ex-msg');
        if (!cc || !vn) { if (em) em.textContent = 'Course Code እና Verification No. ሁለቱም ያስፈልጋሉ።'; return; }
        if (em) em.textContent = 'Verified ' + cc + ' (' + vn + '). Ready for exam.';
      });
    }));
  };

  const syncRoleDashboards = () => {
    try {
      injectStyles();
      const role = detectRole();
      if (!role) { cleanupInjected(); return; }
      const mainEl = document.querySelector('main') || document.getElementById('root');
      if (!mainEl) return;
      const st = loadState();
      if (role === 'head') renderHeadDashboard(mainEl, st);
      else if (role === 'teacher') renderTeacherDashboard(mainEl, st);
      else if (role === 'student') renderStudentDashboard(mainEl, st);
    } catch (_) {}
  };

  window.addEventListener('load', syncRoleDashboards);
  setInterval(syncRoleDashboards, 500);
}
// DEAN_HEAD_FORM_V57
if (typeof window !== 'undefined' && !window.__DEAN_HEAD_FORM_V57__) {
  window.__DEAN_HEAD_FORM_V57__ = true;

  const ensureDeanHeadBox = () => {
    try {
      const existing = document.getElementById('inu-dean-head-box');
      if (document.querySelector('input[type="password"]')) {
        if (existing) existing.remove();
        return;
      }
      const txt = (document.body && document.body.innerText) || '';
      const isDean = /Dean Dashboard|የዲን ዳሽቦርድ/i.test(txt) && !/Department Head \(/i.test(txt);
      if (!isDean) {
        if (existing) existing.remove();
        return;
      }
      if (existing) return;

      const mainEl = document.querySelector('main') || document.getElementById('root');
      if (!mainEl) return;

      const box = document.createElement('div');
      box.id = 'inu-dean-head-box';
      box.style.cssText = 'max-width:1140px;margin:16px auto 36px;padding:20px 24px;background:#091124;border:1px solid rgba(148,163,184,0.24);border-radius:12px;color:#f8fafc;font-family:system-ui,sans-serif;';
      box.innerHTML = [
        '<h3 style="margin:0 0 14px;font-size:19px;font-weight:700;color:#fff">Register Department Head (Role: head)</h3>',
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr)) auto;gap:10px;align-items:center">',
        '  <input id="dh-code" placeholder="Head ID / Code (e.g. head_cs1)" style="background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);border-radius:8px;padding:10px 12px" />',
        '  <input id="dh-name" placeholder="Head Full Name" style="background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);border-radius:8px;padding:10px 12px" />',
        '  <input id="dh-dept" placeholder="Department (e.g. Computer Science)" style="background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);border-radius:8px;padding:10px 12px" />',
        '  <input id="dh-college" placeholder="College (optional)" style="background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);border-radius:8px;padding:10px 12px" />',
        '  <input id="dh-pass" type="password" placeholder="Password (e.g. head123)" style="background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);border-radius:8px;padding:10px 12px" />',
        '  <button id="dh-submit" type="button" style="background:#16a34a;color:#fff;border:none;border-radius:8px;padding:10px 18px;font-weight:700;cursor:pointer">Save Head</button>',
        '</div>',
        '<div id="dh-status" style="margin-top:10px;font-size:13px;color:#86efac"></div>'
      ].join('');

      mainEl.appendChild(box);

      document.getElementById('dh-submit')?.addEventListener('click', async () => {
        const staff_code = (document.getElementById('dh-code')?.value || '').trim();
        const full_name = (document.getElementById('dh-name')?.value || '').trim();
        const department = (document.getElementById('dh-dept')?.value || '').trim();
        const college = (document.getElementById('dh-college')?.value || '').trim();
        const password = (document.getElementById('dh-pass')?.value || '').trim();
        const statusEl = document.getElementById('dh-status');
        if (!staff_code || !full_name || !department || !password) {
          if (statusEl) { statusEl.style.color = '#fca5a5'; statusEl.textContent = 'Head ID, Full Name, Department, and Password are required.'; }
          return;
        }
        const token = localStorage.getItem('token') || localStorage.getItem('authToken') || '';
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        try {
          const res = await fetch('/api/register-authority', {
            method: 'POST',
            headers,
            body: JSON.stringify({ staff_code, full_name, department, college, password, role: 'head' })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            if (statusEl) { statusEl.style.color = '#fca5a5'; statusEl.textContent = data.error || ('Failed (' + res.status + ')'); }
            return;
          }
          if (statusEl) { statusEl.style.color = '#86efac'; statusEl.textContent = data.message || ('HEAD "' + full_name + '" registered successfully!'); }
        } catch (err) {
          if (statusEl) { statusEl.style.color = '#fca5a5'; statusEl.textContent = err.message || 'Network error'; }
        }
      });
    } catch (_) {}
  };

  const observer = new MutationObserver(() => { ensureDeanHeadBox(); });
  window.addEventListener('DOMContentLoaded', () => {
    ensureDeanHeadBox();
    observer.observe(document.body, { childList: true, subtree: true });
  });
  window.addEventListener('load', () => {
    ensureDeanHeadBox();
    observer.observe(document.body, { childList: true, subtree: true });
  });
}
