import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainHeader, { 
    HeaderLeft, 
    HeaderRight, 
    NavigationControls, 
    ViewControls, 
    SearchBar 
} from '../../components/MainHeader/MainHeader';
import useNavigationStatus from '../../hooks/useNavigationStatus'; // Import the new hook
import './Home.scss';

function Home() {
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const { canGoBack, canGoForward } = useNavigationStatus(); // Use the new hook

    // Dummy Data to match reference
    const projects = Array(10).fill({
        name: 'Jane & John',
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
            <MainHeader>
                <HeaderLeft>
                    <NavigationControls 
                        onBack={() => navigate(-1)} 
                        onForward={() => window.history.forward()}
                        canGoBack={canGoBack} 
                        canGoForward={canGoForward}
                    />
                    <h1>Projects</h1>
                </HeaderLeft>
                
                <HeaderRight>
                    <ViewControls viewMode={viewMode} setViewMode={setViewMode} />
                    <SearchBar 
                        value={searchQuery} 
                        onChange={setSearchQuery} 
                        placeholder="Search projects" 
                    />
                </HeaderRight>
            </MainHeader>
            <div className="projects-content">
                <div className="section-header">1 Folder</div>

            <div className={`folders-section ${viewMode}`}>
                {projects.map((project) => (
                    <div key={project.id} className="project-card" onClick={() => handleProjectClick(project.id)}>
                        <div className="folder-icon">
                            
                            {/* Similar folder icon but maybe slightly different style to indicate sub-folder */}
                                <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                    <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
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

            </div>
        </main>
    );
}

export default Home;