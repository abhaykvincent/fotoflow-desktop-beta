import React, { useState } from 'react';
import './Selected.scss';

function Selected() {
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <main className="selected-container">
            <header className="main-header">
                <div className="header-left">
                    <div className="navigation-controls">
                        <button className="nav-btn">{'<'}</button>
                        <button className="nav-btn">{'>'}</button>
                    </div>
                    <h1>Selected Photos</h1>
                </div>
                
                <div className="header-right">
                    <div className="view-controls">
                        <button className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
                            <span className="icon-grid">⊞</span>
                        </button>
                        <button className={`view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
                            <span className="icon-list">≣</span>
                        </button>
                    </div>
                    <div className="search-bar">
                        <span className="search-icon">🔍</span>
                        <input 
                            type="text" 
                            placeholder="Search" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </header>

            <div className="content-placeholder">
                <p>No selected items yet.</p>
            </div>
        </main>
    );
}

export default Selected;
