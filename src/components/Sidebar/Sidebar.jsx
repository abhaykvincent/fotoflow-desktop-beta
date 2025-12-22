import React from 'react';
import './Sidebar.scss';
import { NavLink, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setThemeMode, selectThemeMode } from '../../app/slices/themeSlice';

const Sidebar = () => {
    const { studioName } = useParams();
    const dispatch = useDispatch();
    const themeMode = useSelector(selectThemeMode);
    // Fallback or use a context/selector if studioName is needed dynamically
    const currentStudio = studioName || "monalisa"; 

    const handleThemeChange = (mode) => {
        dispatch(setThemeMode(mode));
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h2>{currentStudio.charAt(0).toUpperCase() + currentStudio.slice(1)}</h2>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-group">
                    <NavLink 
                        to={`/${currentStudio}/home`} 
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        <span className="icon">📂</span>
                        Projects
                    </NavLink>
                </div>

                <div className="nav-group">
                    <div className="group-title">Type</div>
                    <div className="nav-item"><span className="icon">♡</span> Wedding</div>
                    <div className="nav-item"><span className="icon">🕊️</span> Baptism</div>
                    <div className="nav-item"><span className="icon">🎂</span> Birthday</div>
                    <div className="nav-item"><span className="icon">☺</span> Portrait</div>
                </div>

                <div className="nav-group">
                    <div className="group-title">2025</div>
                    <div className="nav-item"><span className="icon">📅</span> May</div>
                    <div className="nav-item"><span className="icon">📅</span> April</div>
                    <div className="nav-item"><span className="icon">📅</span> March</div>
                    <div className="nav-item"><span className="icon">📅</span> February</div>
                    <div className="nav-item"><span className="icon">📅</span> January</div>
                </div>
            </nav>

            <div className="sidebar-footer">
                <div className="theme-toggle">
                    <button 
                        className={`theme-btn ${themeMode === 'light' ? 'active' : ''}`}
                        onClick={() => handleThemeChange('light')}
                        title="Light Mode"
                    >
                        ☀️
                    </button>
                    <button 
                        className={`theme-btn ${themeMode === 'dark' ? 'active' : ''}`}
                        onClick={() => handleThemeChange('dark')}
                        title="Dark Mode"
                    >
                        🌙
                    </button>
                    <button 
                        className={`theme-btn ${themeMode === 'system' ? 'active' : ''}`}
                        onClick={() => handleThemeChange('system')}
                        title="System Default"
                    >
                        🖥️
                    </button>
                </div>
                <div className="user-profile">
                    <div className="avatar">
                        <img src={`https://ui-avatars.com/api/?name=${currentStudio}&background=random`} alt="User" />
                    </div>
                    <span className="username">{currentStudio.charAt(0).toUpperCase() + currentStudio.slice(1)}</span>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
