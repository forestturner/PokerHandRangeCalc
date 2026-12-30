import React, { useEffect, useState } from 'react';

// It waits while the pointer or keyboard focus is on it, so it can't vanish as you reach for Undo.
const Toast = ({ toast, onUndo, onDone }) => {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!toast || held) return undefined;
    const timer = setTimeout(onDone, 5000);
    return () => clearTimeout(timer);
  }, [toast, held, onDone]);
  useEffect(() => {
    if (!toast) return undefined;
    // Escape belongs to an open box first
    const escape = (e) => { if (e.key === 'Escape' && !document.querySelector('.overlay, .options-menu')) onDone(); };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [toast, onDone]);

  return (
    <div className="toast-area" role="status">
      {toast && (
        <div className="toast" key={toast.id} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <span>{toast.message}</span>
          {onUndo && <button type="button" onClick={() => { setHeld(false); onUndo(); }}>Undo</button>}
          <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => { setHeld(false); onDone(); }}>×</button>
        </div>
      )}
    </div>
  );
};

export default Toast;
