import React, { useMemo, useEffect, useState } from 'react';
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
import './CollectionDetails.scss';

function CollectionDetails() {
    const { projectId, collectionId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const { canGoBack, canGoForward } = useNavigationStatus(); // Use the new hook

    const projects = useSelector(selectProjects);
    const isLoading = useSelector(selectLoading);
    const domain = useSelector(selectDomain);

// Find the current project and collection
    const project = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId]);

    useEffect(() => {
        if (domain && projectId) {
            dispatch(fetchProject({ domain, projectId }));
        }
    }, [dispatch, domain, projectId]);

    // Aggregate selected photos from collections
    const selectedPhotos = useMemo(() => {
        if (!project || !project.collections) return [];
        return project.collections
            .flatMap(c => c.uploadedFiles || [])
            .filter(f => f.status === 'selected');
    }, [project]);

    const collection = useMemo(() => {
        if (collectionId === 'all') {
            return { id: 'all', name: 'All Photos', filesCount: project?.uploadedFilesCount };
        }
        if (collectionId === 'selected') {
            return { id: 'selected', name: 'Selected Photos', filesCount: selectedPhotos.length };
        }
        return project?.collections?.find(c => c.id === collectionId);
    }, [project, collectionId, selectedPhotos.length]);

    // Aggregate photos for this specific collection
    const collectionPhotos = useMemo(() => {
        if (!project || !project.events) return [];
        
        if (collectionId === 'selected') {
            return selectedPhotos;
        }

        const allImages = project.events
            .filter(event => event.type === 'image-grid')
            .flatMap(event => event.images || []);

        if (collectionId === 'all') {
            return allImages;
        }

        return project.events
            .filter(event => event.type === 'image-grid' && event.collectionId === collectionId)
            .flatMap(event => event.images || []);
    }, [project, collectionId, selectedPhotos]);

    if (isLoading && !project) {
        return (
            <main className="collection-details-container">
                <div className="loading-state">Loading collection...</div>
            </main>
        );
    }

    if (!project || !collection) {
        return (
            <main className="collection-details-container">
                <div className="error-state">Collection not found.</div>
            </main>
        );
    }

    const handleBack = () => {
        navigate(-1);
    };

    const handleFolderClick = (id) => {
        navigate(`/project/${projectId}/collection/${id}`);
    };

    const handlePhotoClick = (index) => {
        dispatch(openPreview({ images: collectionPhotos, index }));
    };

    return (
        <main className="collection-details-container">
            <MainHeader>
                <HeaderLeft>
                    <NavigationControls 
                        onBack={handleBack} 
                        onForward={() => window.history.forward()}
                        canGoBack={canGoBack} 
                        canGoForward={canGoForward}
                    />
                    <div className="breadcrumb vertical">
                        <span className="project-name">{project.name}</span>
                        <h1 className="collection-name">{collection.name}</h1>
                    </div>
                </HeaderLeft>
                
                <HeaderRight>
                    <ViewControls viewMode={viewMode} setViewMode={setViewMode} />
                    <SearchBar 
                        value={searchQuery} 
                        onChange={setSearchQuery} 
                        placeholder="Search in collection" 
                    />
                </HeaderRight>
            </MainHeader>

            <div className="collection-content folder-content">
                <div className="section-header">1 Folder</div>
                
                <div className={`folders-section ${viewMode}`}>
                    {/* Selected Photos Folder */}
                    <div className={`folder-card selected-photos ${collectionId === 'selected' ? 'active' : ''}`} onClick={() => handleFolderClick('selected')}>
                        <div className="folder-icon">
                            <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                            </svg>
                            <div className="status-icon">★</div>
                        </div>
                        <div className="folder-info">
                            <h3 className="folder-name">Selected</h3>
                            <span className="item-count">{selectedPhotos.length} items</span>
                        </div>
                    </div>
                </div>

                {/* Photos Section */}
                <div className="section-header">{`All ${collectionPhotos.length}`} Photos in {collection.name}</div>
                <div className="photos-section">
                    <div className="photos-grid">
                        {collectionPhotos.map((photo, index) => (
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

export default CollectionDetails;
