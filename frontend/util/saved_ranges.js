// Named ranges kept in this browser. Each is { name, range }, with the range encoded as in links.
const KEY = 'pokerRanges';

const valid = (entry) => entry && typeof entry.name === 'string' && typeof entry.range === 'string';

export const readRanges = (storage) => {
  try {
    const list = JSON.parse(storage.getItem(KEY));
    return Array.isArray(list) ? list.filter(valid) : [];
  } catch {
    return []; // nothing saved, damaged, or storage switched off
  }
};

// Returns false if the browser would not keep it.
export const writeRanges = (storage, list) => {
  try {
    storage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
};

// Saving under a name already in use replaces that range.
export const addRange = (list, name, range, extras) => {
  const entry = { name: name.trim(), range, ...extras };
  const at = list.findIndex((other) => other.name === entry.name);
  return at === -1 ? [...list, entry] : list.map((other, i) => (i === at ? entry : other));
};
