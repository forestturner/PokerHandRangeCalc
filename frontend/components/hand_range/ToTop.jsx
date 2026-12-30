import React, { useEffect, useState } from 'react';

const ToTop = () => {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const look = () => {
      const y = window.scrollY;
      const end = y + window.innerHeight >= document.documentElement.scrollHeight - 8;
      setShown(y > 500 && (y < last || end));
      last = y;
    };
    look();
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, []);
  if (!shown) return null;
  return <button type="button" className="to-top" aria-label="Back to the top" onClick={() => window.scrollTo({ top: 0 })}>↑</button>;
};

export default ToTop;
