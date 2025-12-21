import React, { useMemo, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectProjects, selectLoading, fetchProject, fetchImages } from '../../app/slices/projectsSlice';
import { selectDomain } from '../../app/slices/authSlice';
import { openPreview } from '../../app/slices/imagePreviewSlice';
import MainHeader, { 
    HeaderLeft, 
    HeaderRight, 
    NavigationControls,
    ViewControls,
    SearchBar
} from '../../components/MainHeader/MainHeader';
import useNavigationStatus from '../../hooks/useNavigationStatus';
import './SelectedPhotos.scss';

function SelectedPhotos() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const { canGoBack, canGoForward } = useNavigationStatus();

    const projects = useSelector(selectProjects);
    const isLoading = useSelector(selectLoading);
    const domain = useSelector(selectDomain);

    const project = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId]);

    useEffect(() => {
        if (domain && projectId) {
            dispatch(fetchProject({ domain, projectId }));
            dispatch(fetchImages({ domain, projectId, collectionId: 'selected' }));
        }
    }, [dispatch, domain, projectId]);

    // Aggregate selected photos from collectionImages
    const selectedPhotos = useMemo(() => {
        if (!project || !project.collectionImages) return [];
        
        let photos = project.collectionImages.filter(f => f.status === 'selected');

        if (searchQuery) {
            photos = photos.filter(photo => 
                photo.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return photos;
    }, [project, searchQuery]);

    if (isLoading && !project) {
        return (
            <main className="selected-photos-container">
                <div className="loading-state">Loading selected photos...</div>
            </main>
        );
    }

    if (!project) {
        return (
            <main className="selected-photos-container">
                <div className="error-state">Project not found.</div>
            </main>
        );
    }

    const handleBack = () => {
        navigate(-1);
    };

    const handlePhotoClick = (index) => {
        dispatch(openPreview({ images: selectedPhotos, index }));
    };

    return (
        <main className="selected-photos-container">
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
                        <h1 className="collection-name">Selected Photos</h1>
                    </div>
                </HeaderLeft>
                
                <HeaderRight>
                    <ViewControls viewMode={viewMode} setViewMode={setViewMode} />
                    <SearchBar 
                        value={searchQuery} 
                        onChange={setSearchQuery} 
                        placeholder="Search in selected" 
                    />
                </HeaderRight>
            </MainHeader>

            <div className="selected-content">
                {selectedPhotos.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">★</div>
                        <h2>No photos selected yet</h2>
                        <p>Photos you mark as selected will appear here.</p>
                        <button onClick={handleBack} className="back-btn">Go back to project</button>
                    </div>
                ) : (
                    <div className="photos-section">
                        <div className="section-header">{`${selectedPhotos.length}`} Selected Photos</div>
                        <div className={`photos-grid ${viewMode}`}>
                            {selectedPhotos.map((photo, index) => (
                                <div 
                                    key={photo.url || index} 
                                    className="photo-card"
                                    onClick={() => handlePhotoClick(index)}
                                >
                                    <div className="image-container">
                                        <img src={photo.url} alt={photo.name} loading="lazy" />
                                        <div className="selection-badge">★</div>
                                    </div>
                                    <span className="photo-name">{photo.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}

export default SelectedPhotos;
