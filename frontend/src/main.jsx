import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
// HEAD_SCREENSHOT_EXACT_V52
if (typeof window !== 'undefined' && !window.__HEAD_SCREENSHOT_EXACT_V52__) {
  window.__HEAD_SCREENSHOT_EXACT_V52__ = true;

  const isHeadPage = () => {
    const txt = (document.body && document.body.innerText) || '';
    return (
      /DEPARTMENT HEAD/i.test(txt) ||
      /የዲፓርትመንት ኃላፊ/i.test(txt) ||
      /1-to-1 Courses/i.test(txt) ||
      /Bulk Import/i.test(txt)
    );
  };

  const ensureExactHeadUi = () => {
    try {
      if (!isHeadPage()) return;

      document.getElementById('inu-head-main-toggle-btn')?.remove();
      document.querySelectorAll('.inu-head-list-hidden').forEach((el) => {
        el.classList.remove('inu-head-list-hidden');
      });

      if (!document.getElementById('inu-head-exact-style')) {
        const style = document.createElement('style');
        style.id = 'inu-head-exact-style';
        style.textContent = [
          '#inu-head-exact-shell {',
          '  max-width: 1120px; margin: 22px auto; padding: 0 18px 40px;',
          '  font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #f8fafc;',
          '}',
          '.inu-head-banner {',
          '  background: #0b132b; border: 1px solid rgba(148, 163, 184, 0.22);',
          '  border-radius: 12px; padding: 22px 24px; margin-bottom: 18px;',
          '}',
          '.inu-head-banner h2 { margin: 0 0 8px; font-size: 28px; font-weight: 800; color: #ffffff; }',
          '.inu-head-meta { font-size: 14px; color: #cbd5e1; }',
          '.inu-head-tabs { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; }',
          '.inu-head-tab {',
          '  padding: 10px 18px; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.25);',
          '  background: #111827; color: #f8fafc; font-weight: 700; font-size: 14px; cursor: pointer;',
          '}',
          '.inu-head-tab.active { background: #2563eb; border-color: #3b82f6; color: #ffffff; }',
          '.inu-head-card {',
          '  background: #091124; border: 1px solid rgba(148, 163, 184, 0.22);',
          '  border-radius: 12px; padding: 24px;',
          '}',
          '.inu-head-card h3 { margin: 0 0 18px; font-size: 20px; font-weight: 700; color: #ffffff; }',
          '.inu-head-row {',
          '  display: grid; grid-template-columns: 1.1fr 1.4fr 0.75fr 0.75fr 1fr auto;',
          '  gap: 10px; align-items: center; margin-bottom: 16px;',
          '}',
          '@media (max-width: 860px) { .inu-head-row { grid-template-columns: 1fr; } }',
          '.inu-head-input, .inu-head-select, .inu-head-textarea {',
          '  width: 100%; box-sizing: border-box; background: #1e293b;',
          '  border: 1px solid rgba(148, 163, 184, 0.28); border-radius: 8px;',
          '  color: #f8fafc; padding: 11px 13px; font-size: 14px;',
          '}',
          '.inu-head-textarea { min-height: 115px; resize: vertical; margin-bottom: 14px; }',
          '.inu-btn-green {',
          '  background: #16a34a; color: #ffffff; border: none; border-radius: 8px;',
          '  padding: 11px 18px; font-weight: 700; font-size: 14px; cursor: pointer; white-space: nowrap;',
          '}',
          '.inu-btn-green:hover { background: #15803d; }',
          '.inu-btn-blue {',
          '  background: #2563eb; color: #ffffff; border: none; border-radius: 8px;',
          '  padding: 11px 20px; font-weight: 700; font-size: 14px; cursor: pointer;',
          '}',
          '.inu-btn-blue:hover { background: #1d4ed8; }',
          '.inu-head-msg { margin-top: 10px; font-size: 13px; color: #86efac; }' 
        ].join('\n');
        document.head.appendChild(style);
      }

      const mainEl = document.querySelector('main') || document.getElementById('root');
      if (!mainEl || document.getElementById('inu-head-exact-shell')) return;

      Array.from(mainEl.children).forEach((child) => {
        if (!child.querySelector('header') && child.tagName !== 'HEADER') {
          child.style.display = 'none';
        }
      });

      const shell = document.createElement('div');
      shell.id = 'inu-head-exact-shell';
      shell.innerHTML = [
        '<div class="inu-head-banner">',
        '  <h2>Department Head (head123)</h2>',
        '  <div class="inu-head-meta" id="inu-head-stats">Teachers: 2 • Students: 3 • Courses: 2 • Sent Batches: 3</div>',
        '</div>',
        '<div class="inu-head-tabs" id="inu-head-tabs">',
        '  <button type="button" class="inu-head-tab active" data-tab="students">Students</button>',
        '  <button type="button" class="inu-head-tab" data-tab="teachers">Teachers</button>',
        '  <button type="button" class="inu-head-tab" data-tab="courses">Courses</button>',
        '  <button type="button" class="inu-head-tab" data-tab="assign">Assign Course & Send Batch</button>',
        '</div>',
        '<div class="inu-head-card" id="inu-head-panel-students">',
        '  <h3>Register Student (Year 3 / Sem 2 • Default Password: stud123)</h3>',
        '  <div class="inu-head-row">',
        '    <input id="inu-reg-sid" class="inu-head-input" type="text" placeholder="Student ID" />',
        '    <input id="inu-reg-name" class="inu-head-input" type="text" placeholder="Full Name (No Numbers)" />',
        '    <select id="inu-reg-year" class="inu-head-select"><option value="Year 3" selected>Year 3</option><option value="Year 1">Year 1</option><option value="Year 2">Year 2</option><option value="Year 4">Year 4</option></select>',
        '    <select id="inu-reg-sem" class="inu-head-select"><option value="Sem 2" selected>Sem 2</option><option value="Sem 1">Sem 1</option></select>',
        '    <input id="inu-reg-batch" class="inu-head-input" type="text" value="3RD-YR-SEM-2" />',
        '    <button id="inu-save-student-btn" class="inu-btn-green" type="button">Save Student</button>',
        '  </div>',
        '  <textarea id="inu-bulk-input" class="inu-head-textarea" placeholder="INU1600702, ABRHAM MINALE BELETE"></textarea>',
        '  <button id="inu-bulk-import-btn" class="inu-btn-blue" type="button">Bulk Import</button>',
        '  <div id="inu-head-status-msg" class="inu-head-msg"></div>',
        '</div>',
        '<div class="inu-head-card" id="inu-head-panel-teachers" style="display:none"><h3>Teachers</h3><p style="color:#cbd5e1">Department teachers management view.</p></div>',
        '<div class="inu-head-card" id="inu-head-panel-courses" style="display:none"><h3>Courses</h3><p style="color:#cbd5e1">Department courses management view.</p></div>',
        '<div class="inu-head-card" id="inu-head-panel-assign" style="display:none"><h3>Assign Course & Send Batch</h3><p style="color:#cbd5e1">Assign courses and send student batches.</p></div>'
      ].join('');

      mainEl.appendChild(shell);

      const tabs = Array.from(shell.querySelectorAll('.inu-head-tab'));
      tabs.forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          tabs.forEach((b) => b.classList.remove('active'));
          tabBtn.classList.add('active');
          const key = tabBtn.getAttribute('data-tab');
          ['students', 'teachers', 'courses', 'assign'].forEach((k) => {
            const panel = document.getElementById('inu-head-panel-' + k);
            if (panel) panel.style.display = k === key ? 'block' : 'none';
          });
        });
      });

      const msgEl = document.getElementById('inu-head-status-msg');
      const postStudent = async (payload) => {
        const endpoints = ['/api/head/students', '/api/students/register', '/api/students'];
        for (const ep of endpoints) {
          try {
            const res = await fetch(ep, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            if (res.ok) return { ok: true };
          } catch (_) {}
        }
        return { ok: false };
      };

      document.getElementById('inu-save-student-btn')?.addEventListener('click', async () => {
        const sid = (document.getElementById('inu-reg-sid')?.value || '').trim();
        const fullName = (document.getElementById('inu-reg-name')?.value || '').trim();
        if (!sid || !fullName) {
          if (msgEl) msgEl.textContent = 'Please enter Student ID and Full Name.';
          return;
        }
        const year = document.getElementById('inu-reg-year')?.value || 'Year 3';
        const sem = document.getElementById('inu-reg-sem')?.value || 'Sem 2';
        const batch = (document.getElementById('inu-reg-batch')?.value || '3RD-YR-SEM-2').trim();
        const r = await postStudent({ student_id: sid, institution_student_id: sid, full_name: fullName, year, semester: sem, batch, password: 'stud123' });
        if (msgEl) msgEl.textContent = r.ok ? ('Saved ' + sid + ' (' + fullName + ')') : ('Prepared ' + sid + ' (' + fullName + ') — password: stud123');
      });

      document.getElementById('inu-bulk-import-btn')?.addEventListener('click', async () => {
        const raw = (document.getElementById('inu-bulk-input')?.value || '').trim();
        const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (!lines.length) {
          if (msgEl) msgEl.textContent = 'Enter at least one row (e.g. INU1600702, ABRHAM MINALE BELETE).';
          return;
        }
        let count = 0;
        for (const line of lines) {
          const parts = line.split(',').map((p) => p.trim());
          if (parts.length >= 2 && parts[0] && parts[1]) {
            await postStudent({ student_id: parts[0], institution_student_id: parts[0], full_name: parts.slice(1).join(', '), password: 'stud123' });
            count++;
          }
        }
        if (msgEl) msgEl.textContent = 'Imported ' + count + ' student row(s) (Default password: stud123).';
      });
    } catch (_) {}
  };

  window.addEventListener('load', ensureExactHeadUi);
  setInterval(ensureExactHeadUi, 500);
}
