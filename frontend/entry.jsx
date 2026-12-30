import React from 'react';
import { createRoot } from 'react-dom/client';
import Root from './components/root';
import configureStore from './store/store';
import { applySavedTheme } from './util/theme.js';
import { applyOptions, readOptions } from './util/options.js';

// Before anything is drawn, so a saved theme never flashes the other one.
applySavedTheme();
applyOptions(readOptions());

document.addEventListener("DOMContentLoaded", () => {
  const store = configureStore();
  window.store = store;
  createRoot(document.getElementById('main')).render(<Root store={store}/>);
});
