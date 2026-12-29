import React from 'react';
import { HashRouter, Routes, Route } from 'react-router';
import App from '../app';
import PokerPageContainer from '../hand_range/poker_hand_range_container.js';

const AppRouter = () => (
  <HashRouter>
    <Routes>
      <Route path="/" element={<App />}>
        <Route index element={<PokerPageContainer />} />
      </Route>
    </Routes>
  </HashRouter>
);

export default AppRouter;
