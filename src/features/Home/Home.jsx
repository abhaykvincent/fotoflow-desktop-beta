import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.scss';

function Home() {
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');

    // Dummy Data to match reference
    const projects = Array(10).fill({
        name: 'Design Love Language',
        size: '4.6 GB',
        status: 'synced' // synced, syncing, offline
    }).map((p, i) => ({ ...p, id: i, size: i % 2 === 0 ? '4.6 GB' : '-' }));

    const handleProjectClick = (projectId) => {
        // Navigate to sibling route 'project/:projectId'
        // Since we are at /:studioName/home, we go up one level then to project
        navigate(`../project/${projectId}`);
    };

    return (
        <main className="home-container">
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

            <div className={`folders-section ${viewMode}`}>
                {projects.map((project) => (
                    <div key={project.id} className="project-card" onClick={() => handleProjectClick(project.id)}>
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
    );
}

export default Home;