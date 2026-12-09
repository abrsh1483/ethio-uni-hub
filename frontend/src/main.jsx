import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
// HEAD_BUTTON_TOGGLE_LIST_V50
if (typeof window !== 'undefined' && !window.__HEAD_BUTTON_TOGGLE_LIST_V50__) {
  window.__HEAD_BUTTON_TOGGLE_LIST_V50__ = true;

  const isHeadDashboardView = () => {
    const t = (document.body && document.body.innerText) || '';
    return (
      /HEAD\s*(DASHBOARD|PORTAL)/i.test(t) ||
      /የሄድ\s*(ዳሽቦርድ|ፖርታል)/i.test(t) ||
      /Department\s*Head/i.test(t) ||
      /head_student_batches/i.test(t)
    );
  };

  const applyHeadButtonOnlyList = () => {
    try {
      if (!isHeadDashboardView()) return;
      const rootContainer =
        document.querySelector('main') ||
        document.querySelector('[class*="head"]') ||
        document.getElementById('root');
      if (!rootContainer) return;

      if (!document.getElementById('inu-head-toggle-style')) {
        const st = document.createElement('style');
        st.id = 'inu-head-toggle-style';
        st.textContent = [
          '#inu-head-main-toggle-btn {',
          '  display: inline-flex; align-items: center; justify-content: center; gap: 8px;',
          '  padding: 10px 18px; margin: 12px 0; border-radius: 8px;',
          '  border: 1px solid rgba(125, 211, 252, 0.55); background: #0369a1;',
          '  color: #ffffff; font-size: 14px; font-weight: 700; cursor: pointer;',
          '}',
          '#inu-head-main-toggle-btn:hover { background: #0284c7; }',
          '.inu-head-list-hidden { display: none !important; }',
          '.inu-head-list-shown { display: block !important; }'
        ].join('\n');
        document.head.appendChild(st);
      }

      if (!document.getElementById('inu-head-main-toggle-btn')) {
        const btn = document.createElement('button');
        btn.id = 'inu-head-main-toggle-btn';
        btn.type = 'button';
        btn.textContent = 'ዝርዝር ክፈት (Show List)';

        const detailSections = Array.from(
          rootContainer.querySelectorAll('section, article, table, form, [class*="list"], [class*="table"], [class*="grid"]')
        ).filter((el) => !el.contains(btn) && el !== rootContainer);

        let isOpen = false;
        const setListState = (open) => {
          isOpen = open;
          detailSections.forEach((sec) => {
            sec.classList.toggle('inu-head-list-hidden', !open);
            sec.classList.toggle('inu-head-list-shown', open);
          });
          btn.textContent = open ? 'ዝርዝር ዝጋ (Hide List)' : 'ዝርዝር ክፈት (Show List)';
        };

        setListState(false);
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          setListState(!isOpen);
        });

        rootContainer.insertBefore(btn, rootContainer.firstChild);
      }
    } catch (_) {}
  };

  window.addEventListener('load', applyHeadButtonOnlyList);
  setTimeout(applyHeadButtonOnlyList, 300);
}
