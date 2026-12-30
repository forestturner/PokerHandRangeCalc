import React, { useEffect, useState } from 'react';
import { chooseTheme, currentTheme, systemQuery } from '../../util/theme.js';

const ThemeButton = () => {
  const [theme, setTheme] = useState(currentTheme);

  useEffect(() => {
    const query = systemQuery();
    const update = () => setTheme(currentTheme());
    query?.addEventListener('change', update);
    window.addEventListener('themechosen', update); // picked from the command search
    return () => {
      query?.removeEventListener('change', update);
      window.removeEventListener('themechosen', update);
    };
  }, []);

  const other = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" onClick={() => { chooseTheme(other); setTheme(other); }}>
      {other === 'dark' ? 'Dark theme' : 'Light theme'}
    </button>
  );
};

export default ThemeButton;
