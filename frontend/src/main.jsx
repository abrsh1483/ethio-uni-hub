import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
// HEAD_DIRECT_VIEW_V51
if (typeof window !== 'undefined' && !window.__HEAD_DIRECT_VIEW_V51__) {
  window.__HEAD_DIRECT_VIEW_V51__ = true;
  const showHeadDirectly = () => {
    try {
      document.getElementById('inu-head-main-toggle-btn')?.remove();
      document.querySelectorAll('.inu-head-list-hidden').forEach((el) => {
        el.classList.remove('inu-head-list-hidden');
      });
    } catch (_) {}
  };
  window.addEventListener('load', showHeadDirectly);
  setInterval(showHeadDirectly, 400);
}
