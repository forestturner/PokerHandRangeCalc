// Small things remembered in this browser. Failing to read or write is never an error.
export const readStored = (key, fallback) => {
  try {
    return JSON.parse(window.localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const writeStored = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event('pokerstored')); // for anything showing what is kept
  } catch {
    // Storage is switched off: the value lasts until the page is closed.
  }
};
