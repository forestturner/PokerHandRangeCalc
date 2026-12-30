import React, { useEffect } from 'react';

const Toast = ({ toast, onUndo, onDone }) => {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onDone, 5000);
    return () => clearTimeout(timer);
  }, [toast, onDone]);

  return (
    <div className="toast-area" role="status">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.message}</span>
          <button type="button" onClick={onUndo}>Undo</button>
        </div>
      )}
    </div>
  );
};

export default Toast;
