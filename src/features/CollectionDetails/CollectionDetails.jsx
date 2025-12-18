import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './CollectionDetails.scss';

// Import placeholder images if needed, or use a service. 
// For this prototype, I'll use placeholders.

function CollectionDetails() {
    const { projectId, collectionId } = useParams(); // collectionId might be 'engagement', 'wedding' etc.
    const navigate = useNavigate();

    // Mock Data based on reference
    const projectName = "Design Love Language";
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
            <header className="main-header">
                <div className="header-left">
                    <div className="navigation-controls">
                        <button className="nav-btn" onClick={handleBack}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </button>
                        <button className="nav-btn" style={{ transform: 'rotate(180deg)' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M15 18l-6-6 6-6" />
                            </svg>
                        </button>
                    </div>
                    <div className="breadcrumb">
                        <span className="project-name">{projectName}</span>
                        <h1 className="collection-name">{collectionName}</h1>
                    </div>
                </div>
                
                <div className="header-right">
                    <button className="search-btn">
                        <span role="img" aria-label="search">🔍</span>
                    </button>
                </div>
            </header>

            <div className="collection-content">
                {/* Folders Section */}
                <div className="section-header">1 Folder</div>
                <div className="folders-section">
                    <div className="folder-card">
                        <div className="folder-icon">
                            {/* Blue Folder Icon */}
                            <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="0" y="10" width="100" height="70" rx="4" fill="#29B6F6"/>
                                <path d="M0 4C0 1.79086 1.79086 0 4 0H40L50 10H0V4Z" fill="#29B6F6"/>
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
