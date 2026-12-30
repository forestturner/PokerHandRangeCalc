// Light or dark. With nothing saved, the page follows the computer's setting.
const KEY = 'pokerTheme';

export const systemQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)');
const systemTheme = () => (systemQuery()?.matches ? 'dark' : 'light');

const saved = () => {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
};

export const currentTheme = () => document.documentElement.dataset.theme || systemTheme();

export const applySavedTheme = () => {
  const theme = saved();
  if (theme) document.documentElement.dataset.theme = theme;
};

// Picking the computer's own theme goes back to following it.
export const chooseTheme = (theme) => {
  const follow = theme === systemTheme();
  if (follow) delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  tintBrowser();
  try {
    if (follow) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, theme);
  } catch {
    // Storage is switched off: the choice lasts until the page is closed.
  }
};

// Phones and some browsers tint their own bars with this, so it follows the page's colour.
export const tintBrowser = () => {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta || !document.body) return;
  const colour = getComputedStyle(document.body).backgroundColor;
  if (colour) meta.content = colour;
};
