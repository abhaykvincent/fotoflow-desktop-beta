import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectProjects, selectLoading } from '../../app/slices/projectsSlice';
import { openPreview } from '../../app/slices/imagePreviewSlice';
import MainHeader, { 
    HeaderLeft, 
    HeaderRight, 
    NavigationControls 
} from '../../components/MainHeader/MainHeader';
import useNavigationStatus from '../../hooks/useNavigationStatus'; // Import the new hook
import './CollectionDetails.scss';

function CollectionDetails() {
    const { projectId, collectionId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { canGoBack, canGoForward } = useNavigationStatus(); // Use the new hook

    const projects = useSelector(selectProjects);
    const isLoading = useSelector(selectLoading);
// Find the current project and collection
    const project = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId]);
    const collection = useMemo(() => {
        if (collectionId === 'all') {
            return { id: 'all', name: 'All Photos', filesCount: project?.uploadedFilesCount };
        }
        return project?.collections?.find(c => c.id === collectionId);
    }, [project, collectionId]);

    // Aggregate photos for this specific collection
    const collectionPhotos = useMemo(() => {
        if (!project || !project.events) return [];
        
        const allImages = project.events
            .filter(event => event.type === 'image-grid')
            .flatMap(event => event.images || []);

        if (collectionId === 'all') {
            return allImages;
        }

        return project.events
            .filter(event => event.type === 'image-grid' && event.collectionId === collectionId)
            .flatMap(event => event.images || []);
    }, [project, collectionId]);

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
                    <button className="search-btn">
                        <span role="img" aria-label="search">🔍</span>
                    </button>
                </HeaderRight>
            </MainHeader>

            <div className="collection-content folder-content">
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
