import React from 'react';
import './MainHeader.scss';

export const HeaderLeft = ({ children }) => (
    <div className="header-left">
        {children}
    </div>
);

export const HeaderRight = ({ children }) => (
    <div className="header-right">
        {children}
    </div>
);

export const NavigationControls = ({ onBack, onForward, canGoBack = true, canGoForward = true }) => (
    <div className="navigation-controls">
        <button className="nav-btn" onClick={onBack} disabled={!canGoBack}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
            </svg>
        </button>
        <button className="nav-btn" onClick={onForward} disabled={!canGoForward} style={{ transform: 'rotate(180deg)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
            </svg>
        </button>
    </div>
);

export const ViewControls = ({ viewMode, setViewMode }) => (
    <div className="view-controls">
        <button 
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} 
            onClick={() => setViewMode('grid')}
        >
            <span className="icon-grid">⊞</span>
        </button>
        <button 
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`} 
            onClick={() => setViewMode('list')}
        >
            <span className="icon-list">≣</span>
        </button>
    </div>
);

export const SearchBar = ({ value, onChange, placeholder = "Search" }) => (
    <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input 
            type="text" 
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
        />
    </div>
);

const MainHeader = ({ children, className = "" }) => {
    return (
        <header className={`main-header ${className}`}>
            {children}
        </header>
    );
};

export default MainHeader;
