import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectProjects, selectLoading, fetchProject } from '../../app/slices/projectsSlice';
import { selectDomain } from '../../app/slices/authSlice';
import { openPreview } from '../../app/slices/imagePreviewSlice';
import MainHeader, { 
    HeaderLeft, 
    HeaderRight, 
    NavigationControls, 
    ViewControls, 
    SearchBar 
} from '../../components/MainHeader/MainHeader';
import useNavigationStatus from '../../hooks/useNavigationStatus'; // Import the new hook
import './ProjectDetails.scss';

function ProjectDetails() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const { canGoBack, canGoForward } = useNavigationStatus(); // Use the new hook

    const projects = useSelector(selectProjects);
    const isLoading = useSelector(selectLoading);
    const domain = useSelector(selectDomain);

    // Find the current project
    const project = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId]);

    useEffect(() => {
        if (domain && projectId) {
            dispatch(fetchProject({ domain, projectId }));
        }
    }, [dispatch, domain, projectId]);

    // Aggregate all photos from events
    const allPhotos = useMemo(() => {
        if (!project || !project.events) return [];
        return project.events
            .filter(event => event.type === 'image-grid')
            .flatMap(event => event.images || []);
    }, [project]);

    // Aggregate selected photos from collections
    const selectedPhotos = useMemo(() => {
        if (!project || !project.collections) return [];
        return project.collections
            .flatMap(c => c.uploadedFiles || [])
            .filter(f => f.status === 'selected');
    }, [project]);

    if (isLoading && !project) {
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

    const handlePhotoClick = (index) => {
        dispatch(openPreview({ images: allPhotos, index }));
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

            <div className="project-content folder-content">
                <div className="section-header">{ (project.collections?.length || 0) + 1 } Folders</div>
                
                <div className={`folders-section ${viewMode}`}>
                    {/* All Photos Folder */}
                    <div className="folder-card all-photos" onClick={() => handleFolderClick('all')}>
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

                <div className="section-header">All assets</div>
                <div className="photos-section">
                    <div className="photos-grid">
                        {allPhotos.map((photo, index) => (
                            <div 
                                key={photo.url || index} 
                                className="photo-card"
                                onClick={() => handlePhotoClick(index)}
                            >
                                <div className="image-container">
                                    <img src={photo.url} alt={photo.name} loading="lazy" />
                                </div>
                                <span className="photo-name">{photo.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </main>
    );
}

export default ProjectDetails;
