import { useEffect } from 'react';

// Not the boxes that open over the page.
const TITLES = '.layout .panel:not(.palette) > .panel-head > h2';

// Makes every panel title a switch that folds its panel away. Puts everything back when removed.
const Folding = () => {
  useEffect(() => {
    const mark = () => document.querySelectorAll(TITLES).forEach((title) => {
      if (title.tabIndex === 0) return;
      title.tabIndex = 0;
      title.setAttribute('role', 'button');
      title.setAttribute('aria-expanded', 'true');
    });
    const fold = (title) => {
      const folded = title.closest('.panel').classList.toggle('folded');
      title.setAttribute('aria-expanded', String(!folded));
    };
    const click = (e) => {
      const title = e.target.closest?.(TITLES);
      if (title) fold(title);
    };
    const key = (e) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.matches?.(TITLES)) return;
      e.preventDefault();
      fold(e.target);
    };
    mark();
    const watch = new MutationObserver(mark); // panels come and go
    watch.observe(document.querySelector('.layout'), { childList: true, subtree: true });
    document.addEventListener('click', click);
    document.addEventListener('keydown', key);
    return () => {
      watch.disconnect();
      document.removeEventListener('click', click);
      document.removeEventListener('keydown', key);
      document.querySelectorAll(TITLES).forEach((title) => {
        ['tabindex', 'role', 'aria-expanded'].forEach((name) => title.removeAttribute(name));
        title.closest('.panel').classList.remove('folded');
      });
    };
  }, []);
  return null;
};

export default Folding;
