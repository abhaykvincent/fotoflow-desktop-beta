import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectProjects, selectLoading } from '../../app/slices/projectsSlice';
import MainHeader, { 
    HeaderLeft, 
    HeaderRight, 
    NavigationControls 
} from '../../components/MainHeader/MainHeader';
import useNavigationStatus from '../../hooks/useNavigationStatus'; // Import the new hook
import FolderContent from './FolderContent';
import './CollectionDetails.scss';

function CollectionDetails() {
    const { projectId, collectionId } = useParams();
    const navigate = useNavigate();
    const { canGoBack, canGoForward } = useNavigationStatus(); // Use the new hook

    const projects = useSelector(selectProjects);
    const isLoading = useSelector(selectLoading);

    // Find the current project and collection
    const project = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId]);
    const collection = useMemo(() => {
        if (collectionId === 'all') {
            return { id: 'all', name: 'All Photos', filesCount: project?.uploadedFilesCount };
        }
        if (collectionId === 'selected') {
            return { id: 'selected', name: 'Selected Photos', filesCount: project?.selectedFilesCount };
        }
        return project?.collections?.find(c => c.id === collectionId);
    }, [project, collectionId]);

    // Aggregate photos for this specific collection
    const collectionPhotos = useMemo(() => {
        if (!project || !project.events) return [];
        if (collectionId === 'all') {
            return project.events
                .filter(event => event.type === 'image-grid')
                .flatMap(event => event.images || []);
        }
        if (collectionId === 'selected') {
            return project.events
                .filter(event => event.type === 'image-grid')
                .flatMap(event => event.images || [])
                .filter(img => img.status === 'selected');
        }
        return project.events
            .filter(event => event.type === 'image-grid' && event.collectionId === collectionId)
            .flatMap(event => event.images || []);
    }, [project, collectionId]);

    // Calculate selected photos count for the whole project
    const selectedPhotosCount = useMemo(() => {
        if (!project || !project.events) return 0;
        return project.events
            .filter(event => event.type === 'image-grid')
            .flatMap(event => event.images || [])
            .filter(img => img.status === 'selected').length;
    }, [project]);

    if (isLoading) {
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
                    <button className="search-btn">
                        <span role="img" aria-label="search">🔍</span>
                    </button>
                </HeaderRight>
            </MainHeader>

            <div className="collection-content">
                {/* Folders Section - Showing "Selected" if there are any selections */}
                {collectionId !== 'selected' && (
                    <>
                        <div className="section-header">1 Folder</div>
                        <div className="folders-section">
                            <div className="folder-card" onClick={() => navigate(`../selected`)}>
                                <div className="folder-icon">
                                    <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                        <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                                    </svg>
                                </div>
                                <div className="folder-info">
                                    <h3 className="folder-name">Selected</h3>
                                    <span className="folder-count">{selectedPhotosCount} of {project.uploadedFilesCount || 0}</span>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Photos Section using new FolderContent component */}
                <FolderContent 
                    images={collectionPhotos} 
                    title={`All ${collectionPhotos.length} Photos in ${collection.name}`}
                />
            </div>
        </main>
    );
}

export default CollectionDetails;
