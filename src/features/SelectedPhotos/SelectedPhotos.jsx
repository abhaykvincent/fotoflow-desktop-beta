import React, { useMemo, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectProjects, selectLoading, fetchProject, fetchImages, addOriginalPath } from '../../app/slices/projectsSlice';
import { selectDomain } from '../../app/slices/authSlice';
import { openPreview } from '../../app/slices/imagePreviewSlice';
import { showAlert } from '../../app/slices/alertSlice';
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
    const { projectId, collectionId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [isExporting, setIsExporting] = useState(false);
    const { canGoBack, canGoForward } = useNavigationStatus();

    const projects = useSelector(selectProjects);
    const isLoading = useSelector(selectLoading);
    const domain = useSelector(selectDomain);

    const project = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId]);

    const currentCollection = useMemo(() => {
        if (!project || !project.collections) return null;
        return project.collections.find(c => c.id === collectionId);
    }, [project, collectionId]);

    useEffect(() => {
        if (domain && projectId) {
            dispatch(fetchProject({ domain, projectId }));
        }
    }, [dispatch, domain, projectId]);

    // Aggregate selected photos from all collections
    const selectedPhotos = useMemo(() => {
        if (!project || !project.collections) return [];
        
        let photos = project.collections
            .filter(c => c.id === collectionId) // Filter for the current collection
            .flatMap(c => (c.uploadedFiles || []).map(f => ({
                ...f,
                collectionId: c.id,
                originalPaths: c.originalPaths || []
            })))
            .filter(f => f.status === 'selected');

        if (searchQuery) {
            photos = photos.filter(photo => 
                photo.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return photos;
    }, [project, collectionId, searchQuery]);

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

    const performExport = async (folderPath) => {
        try {
            setIsExporting(true);
            const photoNames = selectedPhotos.map(p => p.name);
            
            const result = await window.electron.exportPhotos({ folderPath, photoNames });
            
            if (result.status === 'success') {
                // Add the folder path to the project's originalPaths in the database
                dispatch(addOriginalPath({ 
                    domain, 
                    projectId, 
                    collectionId,
                    path: folderPath 
                }));

                const { success, failed } = result.results;
                if (failed.length === 0) {
                    dispatch(showAlert({
                        type: 'success',
                        message: `Successfully exported ${success.length} photos to "Selected" folder.`
                    }));
                } else {
                    dispatch(showAlert({
                        type: 'warning',
                        message: `Exported ${success.length} photos. ${failed.length} photos were not found in the selected folder.`
                    }));
                }
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            console.error('Export failed:', error);
            dispatch(showAlert({
                type: 'error',
                message: `Export failed: ${error.message}`
            }));
        } finally {
            setIsExporting(false);
        }
    };

    const handleOpenInFinder = async () => {
        if (!currentCollection || !currentCollection.originalPaths?.length) return;

        try {
            const photoNames = selectedPhotos.map(p => p.name);
            const result = await window.electron.openSelectedFolder({ 
                originalPaths: currentCollection.originalPaths,
                photoNames
            });

            if (result.status === 'error') {
                if (result.code === 'SELECTED_FOLDER_MISSING' || result.code === 'FILES_MISSING') {
                    const message = result.code === 'FILES_MISSING' 
                        ? `Some photos are missing from your computer. Would you like to re-export them now?`
                        : `The "Selected" folder is missing. Would you like to re-export it now?`;

                    if (window.confirm(message)) {
                        await performExport(result.foundParentPath);
                    }
                } else if (result.code === 'PATH_NOT_FOUND') {
                    if (window.confirm("We couldn't find the original photos or the Selected folder on this computer. Would you like to select the folder manually and export them?")) {
                        handleExport();
                    }
                } else {
                    dispatch(showAlert({
                        type: 'error',
                        message: result.message
                    }));
                }
            }
        } catch (error) {
            console.error('Failed to open folder:', error);
        }
    };

    const handleExport = async () => {
        if (selectedPhotos.length === 0) return;

        if (!window.electron) {
            console.error('Electron bridge (window.electron) not found. Check if the app was restarted and preload.js exists.');
            dispatch(showAlert({
                type: 'error',
                message: 'Native export is not available in this environment. Please restart the app.'
            }));
            return;
        }

        const folderPath = await window.electron.selectDirectory();
        if (!folderPath) return;

        await performExport(folderPath);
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
                    {selectedPhotos.length > 0 && (
                        currentCollection?.originalPaths?.length > 0 ? (
                            <button 
                                className="export-btn" 
                                onClick={handleOpenInFinder}
                            >
                                Open in Finder
                            </button>
                        ) : (
                            <button 
                                className={`export-btn ${isExporting ? 'loading' : ''}`} 
                                onClick={handleExport}
                                disabled={isExporting}
                            >
                                {isExporting ? 'Exporting...' : 'Export to Computer'}
                            </button>
                        )
                    )}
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
