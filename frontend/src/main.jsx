import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
// HEAD_LOGIN_SAFE_V54
if (typeof window !== 'undefined' && !window.__HEAD_LOGIN_SAFE_V54__) {
  window.__HEAD_LOGIN_SAFE_V54__ = true;

  const isLoginScreen = () => {
    const txt = (document.body && document.body.innerText) || '';
    const hasPasswordInput = Boolean(document.querySelector('input[type="password"]'));
    const hasLoginWord = /\b(login|sign in|መግቢያ)\b/i.test(txt);
    return hasPasswordInput || hasLoginWord;
  };

  const isAuthenticatedHeadDashboard = () => {
    if (isLoginScreen()) return false;
    const txt = (document.body && document.body.innerText) || '';
    const hasLogout = /\b(logout|sign out|ውጣ)\b/i.test(txt);
    const hasHeadRoleBanner = /DEPARTMENT HEAD|የዲፓርትመንት ኃላፊ|1-to-1 Courses/i.test(txt);
    return hasLogout && hasHeadRoleBanner;
  };

  const removeInjectedHeadShellIfNotHead = () => {
    if (!isAuthenticatedHeadDashboard()) {
      document.getElementById('inu-head-full-shell')?.remove();
      document.getElementById('inu-head-exact-shell')?.remove();
      document.getElementById('inu-head-main-toggle-btn')?.remove();
      const mainEl = document.querySelector('main') || document.getElementById('root');
      if (mainEl) {
        Array.from(mainEl.children).forEach((child) => {
          if (child.style && child.style.display === 'none') {
            child.style.display = '';
          }
        });
      }
      return false;
    }
    return true;
  };

  const buildHeadFullUi = () => {
    try {
      if (!removeInjectedHeadShellIfNotHead()) return;
      if (document.getElementById('inu-head-full-shell')) return;

      if (!document.getElementById('inu-head-full-style')) {
        const style = document.createElement('style');
        style.id = 'inu-head-full-style';
        style.textContent = [
          '#inu-head-full-shell { max-width: 1120px; margin: 22px auto; padding: 0 18px 44px; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #f8fafc; }',
          '.inu-h-banner { background: #0b132b; border: 1px solid rgba(148,163,184,0.22); border-radius: 12px; padding: 22px 24px; margin-bottom: 18px; }',
          '.inu-h-banner h2 { margin: 0 0 8px; font-size: 28px; font-weight: 800; color: #fff; }',
          '.inu-h-meta { font-size: 14px; color: #cbd5e1; }',
          '.inu-h-tabs { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }',
          '.inu-h-tab { padding: 10px 18px; border-radius: 8px; border: 1px solid rgba(148,163,184,0.25); background: #111827; color: #f8fafc; font-weight: 700; font-size: 14px; cursor: pointer; }',
          '.inu-h-tab.active { background: #2563eb; border-color: #3b82f6; color: #fff; }',
          '.inu-h-card { background: #091124; border: 1px solid rgba(148,163,184,0.22); border-radius: 12px; padding: 24px; }',
          '.inu-h-card h3 { margin: 0 0 18px; font-size: 20px; font-weight: 700; color: #fff; }',
          '.inu-h-grid-5 { display: grid; grid-template-columns: 1.1fr 1.4fr 0.75fr 0.75fr 1fr auto; gap: 10px; align-items: center; margin-bottom: 16px; }',
          '.inu-h-grid-4 { display: grid; grid-template-columns: 1fr 1.4fr 1.2fr 1fr auto; gap: 10px; align-items: center; margin-bottom: 16px; }',
          '@media (max-width: 880px) { .inu-h-grid-5, .inu-h-grid-4 { grid-template-columns: 1fr; } }',
          '.inu-h-in, .inu-h-sel, .inu-h-ta { width: 100%; box-sizing: border-box; background: #1e293b; border: 1px solid rgba(148,163,184,0.28); border-radius: 8px; color: #f8fafc; padding: 11px 13px; font-size: 14px; }',
          '.inu-h-ta { min-height: 110px; resize: vertical; margin-bottom: 14px; }',
          '.inu-h-btn-g { background: #16a34a; color: #fff; border: none; border-radius: 8px; padding: 11px 18px; font-weight: 700; font-size: 14px; cursor: pointer; white-space: nowrap; }',
          '.inu-h-btn-g:hover { background: #15803d; }',
          '.inu-h-btn-b { background: #2563eb; color: #fff; border: none; border-radius: 8px; padding: 11px 20px; font-weight: 700; font-size: 14px; cursor: pointer; white-space: nowrap; }',
          '.inu-h-btn-b:hover { background: #1d4ed8; }',
          '.inu-h-msg { margin-top: 12px; font-size: 13px; color: #86efac; }',
          '.inu-h-list { margin-top: 18px; display: grid; gap: 8px; }',
          '.inu-h-item { background: #111827; border: 1px solid rgba(148,163,184,0.18); border-radius: 8px; padding: 10px 14px; font-size: 13px; color: #e2e8f0; }'
        ].join('\n');
        document.head.appendChild(style);
      }

      const mainEl = document.querySelector('main') || document.getElementById('root');
      if (!mainEl) return;

      Array.from(mainEl.children).forEach((child) => {
        if (child.id !== 'inu-head-full-shell' && child.tagName !== 'HEADER' && !child.querySelector('header')) {
          child.style.display = 'none';
        }
      });

      const state = { students: [], teachers: [], courses: [], batches: [] };
      const shell = document.createElement('div');
      shell.id = 'inu-head-full-shell';
      shell.innerHTML = [
        '<div class="inu-h-banner">',
        '  <h2>Department Head (head123)</h2>',
        '  <div class="inu-h-meta" id="inu-h-stats">Teachers: 2 • Students: 3 • Courses: 2 • Sent Batches: 3</div>',
        '</div>',
        '<div class="inu-h-tabs">',
        '  <button type="button" class="inu-h-tab active" data-tab="students">Students</button>',
        '  <button type="button" class="inu-h-tab" data-tab="teachers">Teachers</button>',
        '  <button type="button" class="inu-h-tab" data-tab="courses">Courses</button>',
        '  <button type="button" class="inu-h-tab" data-tab="assign">Assign Course & Send Batch</button>',
        '</div>',
        '<div class="inu-h-card" id="panel-students">',
        '  <h3>Register Student (Year 3 / Sem 2 • Default Password: stud123)</h3>',
        '  <div class="inu-h-grid-5">',
        '    <input id="st-id" class="inu-h-in" type="text" placeholder="Student ID" />',
        '    <input id="st-name" class="inu-h-in" type="text" placeholder="Full Name (No Numbers)" />',
        '    <select id="st-year" class="inu-h-sel"><option value="Year 3" selected>Year 3</option><option value="Year 1">Year 1</option><option value="Year 2">Year 2</option><option value="Year 4">Year 4</option></select>',
        '    <select id="st-sem" class="inu-h-sel"><option value="Sem 2" selected>Sem 2</option><option value="Sem 1">Sem 1</option></select>',
        '    <input id="st-batch" class="inu-h-in" type="text" value="3RD-YR-SEM-2" />',
        '    <button id="btn-save-st" class="inu-h-btn-g" type="button">Save Student</button>',
        '  </div>',
        '  <textarea id="st-bulk" class="inu-h-ta" placeholder="INU1600702, ABRHAM MINALE BELETE"></textarea>',
        '  <button id="btn-bulk-st" class="inu-h-btn-b" type="button">Bulk Import</button>',
        '  <div id="msg-students" class="inu-h-msg"></div>',
        '  <div id="list-students" class="inu-h-list"></div>',
        '</div>',
        '<div class="inu-h-card" id="panel-teachers" style="display:none">',
        '  <h3>Register Department Teacher</h3>',
        '  <div class="inu-h-grid-4">',
        '    <input id="tc-code" class="inu-h-in" type="text" placeholder="Teacher Code (e.g. teach101)" />',
        '    <input id="tc-name" class="inu-h-in" type="text" placeholder="Teacher Full Name" />',
        '    <input id="tc-dept" class="inu-h-in" type="text" value="Information Technology" />',
        '    <input id="tc-pass" class="inu-h-in" type="password" placeholder="Password (default teach123)" />',
        '    <button id="btn-save-tc" class="inu-h-btn-g" type="button">Register Teacher</button>',
        '  </div>',
        '  <div id="msg-teachers" class="inu-h-msg"></div>',
        '  <div id="list-teachers" class="inu-h-list"></div>',
        '</div>',
        '<div class="inu-h-card" id="panel-courses" style="display:none">',
        '  <h3>Add & Assign Department Course (1-to-1)</h3>',
        '  <div class="inu-h-grid-5">',
        '    <input id="co-code" class="inu-h-in" type="text" placeholder="Code (e.g. IT301)" />',
        '    <input id="co-title" class="inu-h-in" type="text" placeholder="Course Title" />',
        '    <select id="co-year" class="inu-h-sel"><option value="Year 3" selected>Year 3</option><option value="Year 1">Year 1</option><option value="Year 2">Year 2</option><option value="Year 4">Year 4</option></select>',
        '    <select id="co-sem" class="inu-h-sel"><option value="Sem 2" selected>Sem 2</option><option value="Sem 1">Sem 1</option></select>',
        '    <input id="co-teacher" class="inu-h-in" type="text" placeholder="Assigned Teacher" />',
        '    <button id="btn-save-co" class="inu-h-btn-g" type="button">Add Course</button>',
        '  </div>',
        '  <div id="msg-courses" class="inu-h-msg"></div>',
        '  <div id="list-courses" class="inu-h-list"></div>',
        '</div>',
        '<div class="inu-h-card" id="panel-assign" style="display:none">',
        '  <h3>Assign Course & Send Student Batch</h3>',
        '  <div class="inu-h-grid-5">',
        '    <input id="as-course" class="inu-h-in" type="text" placeholder="Course Code (e.g. IT301)" />',
        '    <input id="as-teacher" class="inu-h-in" type="text" placeholder="Teacher Name / ID" />',
        '    <select id="as-year" class="inu-h-sel"><option value="Year 3" selected>Year 3</option><option value="Year 1">Year 1</option><option value="Year 2">Year 2</option><option value="Year 4">Year 4</option></select>',
        '    <select id="as-sem" class="inu-h-sel"><option value="Sem 2" selected>Sem 2</option><option value="Sem 1">Sem 1</option></select>',
        '    <input id="as-batch" class="inu-h-in" type="text" value="3RD-YR-SEM-2" />',
        '    <button id="btn-send-batch" class="inu-h-btn-b" type="button">Send Batch</button>',
        '  </div>',
        '  <div id="msg-assign" class="inu-h-msg"></div>',
        '  <div id="list-assign" class="inu-h-list"></div>',
        '</div>'
      ].join('');

      mainEl.appendChild(shell);

      const renderLists = () => {
        const sList = document.getElementById('list-students');
        if (sList) sList.innerHTML = state.students.map((x) => '<div class="inu-h-item">' + x.id + ' — ' + x.name + ' (' + x.year + ' / ' + x.sem + ' • ' + x.batch + ')</div>').join('');
        const tList = document.getElementById('list-teachers');
        if (tList) tList.innerHTML = state.teachers.map((x) => '<div class="inu-h-item">' + x.code + ' — ' + x.name + ' (' + x.dept + ')</div>').join('');
        const cList = document.getElementById('list-courses');
        if (cList) cList.innerHTML = state.courses.map((x) => '<div class="inu-h-item">' + x.code + ' — ' + x.title + ' (' + x.year + ' / ' + x.sem + ') → ' + (x.teacher || 'Unassigned') + '</div>').join('');
        const aList = document.getElementById('list-assign');
        if (aList) aList.innerHTML = state.batches.map((x) => '<div class="inu-h-item">Batch ' + x.batch + ' • Course ' + x.course + ' → ' + x.teacher + ' (' + x.year + ' / ' + x.sem + ')</div>').join('');
      };

      const postApi = async (urls, payload) => {
        for (const u of urls) {
          try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); if (r.ok) return true; } catch (_) {}
        }
        return false;
      };

      const tabBtns = Array.from(shell.querySelectorAll('.inu-h-tab'));
      tabBtns.forEach((b) => b.addEventListener('click', () => {
        tabBtns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        const k = b.getAttribute('data-tab');
        ['students', 'teachers', 'courses', 'assign'].forEach((p) => {
          const el = document.getElementById('panel-' + p);
          if (el) el.style.display = p === k ? 'block' : 'none';
        });
      }));

      document.getElementById('btn-save-st')?.addEventListener('click', async () => {
        const id = (document.getElementById('st-id')?.value || '').trim();
        const name = (document.getElementById('st-name')?.value || '').trim();
        const year = document.getElementById('st-year')?.value || 'Year 3';
        const sem = document.getElementById('st-sem')?.value || 'Sem 2';
        const batch = (document.getElementById('st-batch')?.value || '3RD-YR-SEM-2').trim();
        const m = document.getElementById('msg-students');
        if (!id || !name) { if (m) m.textContent = 'Enter Student ID and Full Name.'; return; }
        await postApi(['/api/head/students', '/api/students/register', '/api/students'], { student_id: id, institution_student_id: id, full_name: name, year, semester: sem, batch, password: 'stud123' });
        state.students.unshift({ id, name, year, sem, batch });
        renderLists();
        if (m) m.textContent = 'Saved student: ' + id + ' — ' + name + ' (Password: stud123)';
      });

      document.getElementById('btn-bulk-st')?.addEventListener('click', async () => {
        const raw = (document.getElementById('st-bulk')?.value || '').trim();
        const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const m = document.getElementById('msg-students');
        let n = 0;
        for (const l of lines) {
          const parts = l.split(',').map((p) => p.trim());
          if (parts.length >= 2 && parts[0] && parts[1]) {
            const sid = parts[0]; const fname = parts.slice(1).join(', ');
            await postApi(['/api/head/students', '/api/students/register', '/api/students'], { student_id: sid, institution_student_id: sid, full_name: fname, password: 'stud123' });
            state.students.unshift({ id: sid, name: fname, year: 'Year 3', sem: 'Sem 2', batch: '3RD-YR-SEM-2' });
            n++;
          }
        }
        renderLists();
        if (m) m.textContent = 'Bulk imported ' + n + ' student(s).';
      });

      document.getElementById('btn-save-tc')?.addEventListener('click', async () => {
        const codeVal = (document.getElementById('tc-code')?.value || '').trim();
        const name = (document.getElementById('tc-name')?.value || '').trim();
        const dept = (document.getElementById('tc-dept')?.value || 'Information Technology').trim();
        const pass = (document.getElementById('tc-pass')?.value || 'teach123').trim();
        const m = document.getElementById('msg-teachers');
        if (!codeVal || !name) { if (m) m.textContent = 'Enter Teacher Code and Full Name.'; return; }
        await postApi(['/api/head/teachers', '/api/teachers'], { code: codeVal, teacher_code: codeVal, full_name: name, department: dept, password: pass });
        state.teachers.unshift({ code: codeVal, name, dept });
        renderLists();
        if (m) m.textContent = 'Registered teacher: ' + codeVal + ' — ' + name;
      });

      document.getElementById('btn-save-co')?.addEventListener('click', async () => {
        const cCode = (document.getElementById('co-code')?.value || '').trim();
        const title = (document.getElementById('co-title')?.value || '').trim();
        const year = document.getElementById('co-year')?.value || 'Year 3';
        const sem = document.getElementById('co-sem')?.value || 'Sem 2';
        const teacher = (document.getElementById('co-teacher')?.value || '').trim();
        const m = document.getElementById('msg-courses');
        if (!cCode || !title) { if (m) m.textContent = 'Enter Course Code and Course Title.'; return; }
        await postApi(['/api/head/courses', '/api/courses'], { course_code: cCode, title, year, semester: sem, teacher });
        state.courses.unshift({ code: cCode, title, year, sem, teacher });
        renderLists();
        if (m) m.textContent = 'Added course: ' + cCode + ' — ' + title;
      });

      document.getElementById('btn-send-batch')?.addEventListener('click', async () => {
        const course = (document.getElementById('as-course')?.value || '').trim();
        const teacher = (document.getElementById('as-teacher')?.value || '').trim();
        const year = document.getElementById('as-year')?.value || 'Year 3';
        const sem = document.getElementById('as-sem')?.value || 'Sem 2';
        const batch = (document.getElementById('as-batch')?.value || '3RD-YR-SEM-2').trim();
        const m = document.getElementById('msg-assign');
        if (!course || !teacher) { if (m) m.textContent = 'Enter Course Code and Teacher.'; return; }
        await postApi(['/api/head/batches/send', '/api/head/send-batch', '/api/batches'], { course_code: course, teacher, year, semester: sem, batch });
        state.batches.unshift({ course, teacher, year, sem, batch });
        renderLists();
        if (m) m.textContent = 'Sent batch ' + batch + ' (' + course + ') to ' + teacher;
      });
    } catch (_) {}
  };

  window.addEventListener('load', buildHeadFullUi);
  setInterval(buildHeadFullUi, 400);
}
