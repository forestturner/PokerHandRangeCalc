import React from 'react';
import { Outlet } from 'react-router';
import NavBarContainer from './navbar/navbar_container';
import './app.less';

const App = () => (
  <div>
    <header>
      <NavBarContainer />
    </header>
    <Outlet />
  </div>
);


export default App;
