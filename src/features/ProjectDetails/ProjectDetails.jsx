import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
import FolderContent from '../CollectionDetails/FolderContent';
import './ProjectDetails.scss';

function ProjectDetails() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const { canGoBack, canGoForward } = useNavigationStatus(); // Use the new hook

    const projects = useSelector(selectProjects);
    const isLoading = useSelector(selectLoading);

    // Find the current project
    const project = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId]);

    // Aggregate all photos from events
    const allPhotos = useMemo(() => {
        if (!project || !project.events) return [];
        return project.events
            .filter(event => event.type === 'image-grid')
            .flatMap(event => event.images || []);
    }, [project]);

    // Calculate selected photos count
    const selectedPhotosCount = useMemo(() => {
        return allPhotos.filter(img => img.status === 'selected').length;
    }, [allPhotos]);

    if (isLoading) {
        return (
            <main className="project-details-container">
                <div className="loading-state">Loading project details...</div>
            </main>
        );
    }

    if (!project) {
        return (
            <main className="project-details-container">
                <div className="error-state">Project not found.</div>
            </main>
        );
    }

    const handleBack = () => {
        navigate(-1);
    };

    const handleFolderClick = (collectionId) => {
        navigate(`collection/${collectionId}`);
    };

    return (
        <main className="project-details-container">
            <MainHeader>
                <HeaderLeft>
                    <NavigationControls 
                        onBack={handleBack} 
                        onForward={() => window.history.forward()}
                        canGoBack={canGoBack} 
                        canGoForward={canGoForward}
                    />
                    <div className="breadcrumb vertical">
                        <span className="project-name">Projects</span>
                        <h1 className="collection-name">{project.name}</h1>
                    </div>
                </HeaderLeft>
                
                <HeaderRight>
                    <ViewControls viewMode={viewMode} setViewMode={setViewMode} />
                    <SearchBar 
                        value={searchQuery} 
                        onChange={setSearchQuery} 
                        placeholder="Search in project" 
                    />
                </HeaderRight>
            </MainHeader>

            <div className="project-content">
                <div className="section-header">{project.collections?.length || 0} Folders</div>
                
                <div className={`folders-section ${viewMode}`}>
                    {/* All Photos Folder */}
                    <div className="folder-card" onClick={() => handleFolderClick('all')}>
                        <div className="folder-icon">
                            <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                            </svg>
                        </div>
                        <div className="folder-info">
                            <h3 className="folder-name">All Photos</h3>
                            <span className="item-count">{allPhotos.length} items</span>
                        </div>
                    </div>

                    {/* Selected Folder - Show if project status is 'selected' */}
                    {project.status === 'selected' && (
                        <div className="folder-card selected" onClick={() => handleFolderClick('selected')}>
                            <div className="folder-icon">
                                <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                    <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                                </svg>
                            </div>
                            <div className="folder-info">
                                <h3 className="folder-name">Selected</h3>
                                <span className="item-count">{selectedPhotosCount} items</span>
                            </div>
                        </div>
                    )}

                    {/* Collection Folders */}
                    {project.collections?.map((collection) => (
                        <div key={collection.id} className="folder-card" onClick={() => handleFolderClick(collection.id)}>
                            <div className="folder-icon">
                                <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                    <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                                </svg>
                            </div>
                            <div className="folder-info">
                                <h3 className="folder-name">{collection.name}</h3>
                                <span className="item-count">{collection.filesCount || 0} items</span>
                            </div>
                        </div>
                    ))}
                </div>

                <FolderContent 
                    images={allPhotos} 
                    title="All assets" 
                    viewMode={viewMode} 
                />
            </div>
        </main>
    );
}

export default ProjectDetails;
