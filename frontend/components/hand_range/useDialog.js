import { useEffect, useRef } from 'react';

const INSIDE = 'button:not(:disabled), input, textarea, select, summary, a[href]';

// For a box that opens over the page: Tab stays inside it, and closing it puts the keyboard
// back where it was.
const useDialog = (open) => {
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    const node = box.current;
    const trap = (e) => {
      if (e.key !== 'Tab' || !node) return;
      const items = [...node.querySelectorAll(INSIDE)].filter((item) => item.tabIndex >= 0);
      if (!items.length) return;
      const at = items.indexOf(document.activeElement);
      const next = e.shiftKey ? (at <= 0 ? items.length - 1 : -1) : (at === items.length - 1 ? 0 : -1);
      if (next < 0) return;
      e.preventDefault();
      items[next].focus();
    };
    node?.addEventListener('keydown', trap);
    return () => {
      node?.removeEventListener('keydown', trap);
      // only if nothing else has taken the keyboard since
      if (document.activeElement === document.body && before?.isConnected) before.focus();
    };
  }, [open]);
  return box;
};

export default useDialog;
