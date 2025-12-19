import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectProjects, selectLoading } from '../../app/slices/projectsSlice';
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

    const projects = useSelector(selectProjects);
    const isLoading = useSelector(selectLoading);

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
                <div className="section-header">{projects.length} {projects.length === 1 ? 'Project' : 'Projects'}</div>

            <div className={`folders-section ${viewMode}`}>
                {isLoading ? (
                    <div className="loading-projects">Loading projects...</div>
                ) : (
                    projects.map((project) => (
                        <div key={project.id} className="project-card" onClick={() => handleProjectClick(project.id)}>
                            <div className="folder-icon">
                                {project.projectCover ? (
                                    <div className="project-cover-preview">
                                        <img src={project.projectCover} alt={project.name} />
                                    </div>
                                ) : (
                                    /* Similar folder icon but maybe slightly different style to indicate sub-folder */
                                    <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                        <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                                    </svg>
                                )}
                            </div>
                            <div className="project-info">
                                <h3 className="project-name">{project.name}</h3>
                                <span className={`project-size ${!project.totalFileSize ? 'empty' : 'filled'}`}>
                                    {project.totalFileSize ? `${project.totalFileSize.toFixed(2)} GB` : '-'}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            </div>
        </main>
    );
}

export default Home;