import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, History, Activity, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import './Layout.css';

const Layout = ({ children }) => {
  const { isDark, toggleTheme } = useTheme();
  
  return (
    <div className="layout">
      <header className="header">
        <div className="header-container">
          <div className="header-brand">
            <Activity className="brand-icon" size={32} />
            <div>
              <h1 className="brand-title">Ladle Monitoring</h1>
              <p className="brand-subtitle">Crankshaft Usage Tracker</p>
            </div>
          </div>
          
          <div className="header-right">
            <nav className="nav">
              <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <LayoutDashboard size={20} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/input" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <PlusCircle size={20} />
                <span>Input Data</span>
              </NavLink>
              <NavLink to="/history" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <History size={20} />
                <span>History</span>
              </NavLink>
            </nav>

            <button 
              onClick={toggleTheme} 
              className="theme-toggle"
              aria-label="Toggle theme"
            >
              <div className={`theme-toggle-inner ${isDark ? 'dark' : 'light'}`}>
                <Sun size={18} className="theme-icon sun-icon" />
                <Moon size={18} className="theme-icon moon-icon" />
              </div>
            </button>
          </div>
        </div>
      </header>
      
      <main className="main-content">
        <div className="container">
          {children}
        </div>
      </main>
      
      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 TMMIN - Ladle Crankshaft Monitoring System</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
