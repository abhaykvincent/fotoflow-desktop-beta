import React, { useState, useRef, useEffect } from 'react';
import './Sidebar.scss';
import { NavLink, useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setThemeMode, selectThemeMode } from '../../app/slices/themeSlice';
import { selectUser, selectUserStudio, logout } from '../../app/slices/authSlice';

const Sidebar = () => {
    const { studioName } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const themeMode = useSelector(selectThemeMode);
    const user = useSelector(selectUser);
    const studio = useSelector(selectUserStudio);
    
    const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
    const accountMenuRef = useRef(null);

    // Use actual studio domain from Redux or params
    const currentStudioDomain = studio?.domain || studioName || "monalisa";
    const currentStudioName = studio?.name || (currentStudioDomain.charAt(0).toUpperCase() + currentStudioDomain.slice(1));

    const handleThemeChange = (mode) => {
        dispatch(setThemeMode(mode));
    };

    const handleLogout = async () => {
        await dispatch(logout());
        navigate('/login');
    };

    const toggleAccountMenu = () => {
        setIsAccountMenuOpen(!isAccountMenuOpen);
    };

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (accountMenuRef.current && !accountMenuRef.current.contains(event.target)) {
                setIsAccountMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h2>{currentStudioName}</h2>
            </div>

            <nav className="sidebar-nav">
                <div className="nav-group">
                    <NavLink 
                        to={`/${currentStudioDomain}/home`} 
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
                
                <div className="account-panel" ref={accountMenuRef}>
                    {isAccountMenuOpen && (
                        <div className="account-menu">
                            <div className="menu-header">
                                <p className="user-email">{user?.email || 'guest@fotoflow.io'}</p>
                            </div>
                            <div className="menu-divider"></div>
                            <button className="menu-item">
                                <span className="menu-icon">⚙️</span>
                                Studio Settings
                            </button>
                            <button className="menu-item">
                                <span className="menu-icon">👤</span>
                                My Profile
                            </button>
                            <div className="menu-divider"></div>
                            <button className="menu-item logout" onClick={handleLogout}>
                                <span className="menu-icon">🚪</span>
                                Log out
                            </button>
                        </div>
                    )}
                    
                    <div className={`user-profile ${isAccountMenuOpen ? 'active' : ''}`} onClick={toggleAccountMenu}>
                        <div className="avatar">
                            <img src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName || currentStudioName}&background=random`} alt="User" />
                        </div>
                        <div className="user-info">
                            <span className="username">{user?.displayName || currentStudioName}</span>
                            <span className="dropdown-arrow">▾</span>
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
