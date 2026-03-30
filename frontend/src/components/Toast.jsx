import { useState, useCallback } from 'react';

let _addToast = null;

export function showToast(msg, type = 'info') {
  if (_addToast) _addToast(msg, type);
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  _addToast = useCallback((msg, type) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  const icons = { success: '✓', error: '✕', info: '◆' };
  const iconColors = { success: '#27AE60', error: '#C0392B', info: '#E8831A' };

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: '#2A1F0E', color: '#fff', padding: '12px 18px',
          borderRadius: 12, fontSize: 13, fontFamily: 'DM Sans, sans-serif',
          boxShadow: '0 8px 40px rgba(42,31,14,0.14)',
          display: 'flex', alignItems: 'center', gap: 10,
          animation: 'slideIn 0.3s ease', maxWidth: 300,
        }}>
          <span style={{ color: iconColors[t.type], fontWeight: 700 }}>{icons[t.type]}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
