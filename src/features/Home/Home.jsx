import React, { useState } from 'react';
import './Home.scss';

function Home() {
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');

    // Dummy Data to match reference
    const projects = Array(10).fill({
        name: 'Design Love Language',
        size: '4.6 GB',
        status: 'synced' // synced, syncing, offline
    }).map((p, i) => ({ ...p, id: i, size: i % 2 === 0 ? '4.6 GB' : '-' }));

    return (
        <div className="home-container">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>Monalisa</h2>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-group">
                        <div className="nav-item active">
                            <span className="icon">📂</span>
                            Projects
                        </div>
                        <div className="nav-item">
                            <span className="icon">✓</span>
                            Selected
                        </div>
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
                    <div className="user-profile">
                        <div className="avatar">
                            <img src="https://ui-avatars.com/api/?name=Monalisa&background=random" alt="User" />
                        </div>
                        <span className="username">Monalisa</span>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                <header className="main-header">
                    <div className="header-left">
                        <div className="navigation-controls">
                            <button className="nav-btn">{'<'}</button>
                            <button className="nav-btn">{'>'}</button>
                        </div>
                        <h1>Projects</h1>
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

                <div className={`projects-grid ${viewMode}`}>
                    {projects.map((project) => (
                        <div key={project.id} className="project-card">
                            <div className="folder-icon">
                                {/* Inline SVG for the blue folder to match reference precisely */}
                                <svg width="80" height="70" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path className="folder-light" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                    <path className="folder-dark" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                                </svg>
                            </div>
                            <div className="project-info">
                                <h3 className="project-name">{project.name}</h3>
                                <span className={`project-size ${project.size === '-' ? 'empty' : 'filled'}`}>
                                    {project.size}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}

export default Home;
