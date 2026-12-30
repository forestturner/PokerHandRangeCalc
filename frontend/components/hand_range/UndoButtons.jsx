import React, { useEffect } from 'react';

const UndoButtons = ({ canUndo, canRedo, onUndo, onRedo }) => {
  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.toLowerCase();
      // Text boxes keep their own undo.
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.target.matches?.('input:not([type="range"], [type="checkbox"]), textarea')) return;
      if (key === 'z' && !e.shiftKey) onUndo();
      else if (key === 'z' || key === 'y') onRedo();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUndo, onRedo]);

  return (
    <>
      <button type="button" disabled={!canUndo} title="Undo (Cmd or Ctrl + Z)" onClick={onUndo}>Undo</button>
      <button type="button" disabled={!canRedo} title="Redo (Shift + Cmd or Ctrl + Z)" onClick={onRedo}>Redo</button>
    </>
  );
};

export default UndoButtons;
