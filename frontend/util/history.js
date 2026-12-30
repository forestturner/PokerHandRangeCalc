// Undo and redo over whole spots, each kept as its address-bar text.
const LIMIT = 100;

export const start = (present = null) => ({ past: [], present, future: [] });

export const record = (history, spot) => {
  if (spot === history.present) return history;
  if (history.present === null) return start(spot);
  return { past: [...history.past, history.present].slice(-LIMIT), present: spot, future: [] };
};

export const undo = ({ past, present, future }) => (past.length
  ? { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future] }
  : { past, present, future });

export const redo = ({ past, present, future }) => (future.length
  ? { past: [...past, present], present: future[0], future: future.slice(1) }
  : { past, present, future });
