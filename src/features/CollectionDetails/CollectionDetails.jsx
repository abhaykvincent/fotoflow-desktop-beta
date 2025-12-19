import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainHeader, { 
    HeaderLeft, 
    HeaderRight, 
    NavigationControls 
} from '../../components/MainHeader/MainHeader';
import useNavigationStatus from '../../hooks/useNavigationStatus'; // Import the new hook
import './CollectionDetails.scss';

// Import placeholder images if needed, or use a service. 
// For this prototype, I'll use placeholders.

function CollectionDetails() {
    const { projectId, collectionId } = useParams(); // collectionId might be 'engagement', 'wedding' etc.
    const navigate = useNavigate();
    const { canGoBack, canGoForward } = useNavigationStatus(); // Use the new hook

    // Mock Data based on reference
    const projectName = "Jane John";
    const collectionName = collectionId ? collectionId.charAt(0).toUpperCase() + collectionId.slice(1).replace('-', ' ') : "Collection";
    
    // Mock Selected Folder
    const selectedFolder = {
        name: "Selected",
        count: "124 of 840"
    };

    // Mock Photos
    // In a real app, these would come from the backend/store
    const photos = Array(12).fill({
        name: 'IMG_09321.jpg',
        url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60' // Wedding/Couple placeholder
    }).map((p, i) => ({ ...p, id: i }));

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
                        <span className="project-name">{projectName}</span>
                        <h1 className="collection-name">{collectionName}</h1>
                    </div>
                </HeaderLeft>
                
                <HeaderRight>
                    <button className="search-btn">
                        <span role="img" aria-label="search">🔍</span>
                    </button>
                </HeaderRight>
            </MainHeader>

            <div className="collection-content">
                {/* Folders Section */}
                <div className="section-header">1 Folder</div>
                <div className="folders-section">
                    <div className="folder-card">
                        <div className="folder-icon">
                            {/* Similar folder icon but maybe slightly different style to indicate sub-folder */}
                                <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                    <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                                </svg>
                        </div>
                        <div className="folder-info">
                            <h3 className="folder-name">{selectedFolder.name}</h3>
                            <span className="folder-count">{selectedFolder.count}</span>
                        </div>
                    </div>
                </div>

                {/* Photos Section */}
                <div className="section-header">All 840 Photos in {collectionName}</div>
                <div className="photos-section">
                    <div className="photos-grid">
                        {photos.map((photo) => (
                            <div key={photo.id} className="photo-card">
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
