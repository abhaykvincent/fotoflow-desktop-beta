import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
    const [viewMode, setViewMode] = useState('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const { canGoBack, canGoForward } = useNavigationStatus(); // Use the new hook

    // Mock data for sub-folders within a project
    // In a real app, this would come from an API/Redux based on projectId
    const subFolders = [
        { id: 'all', name: 'All Photos', count: 1240 },
        { id: 'save-the-date', name: 'Save the date', count: 85 },
        { id: 'engagement', name: 'Engagement', count: 42 },
        { id: 'wedding-day', name: 'Wedding day', count: 0 },
        { id: 'reception', name: 'Reception', count: 12 },
    ];

    // Mock Project Name lookup
    const projectName = "Jane n John"; // This would be dynamic

    // Mock Photos
    const photos = Array(12).fill({
        name: 'IMG_09321.jpg',
        url: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
    }).map((p, i) => ({ ...p, id: i }));

    const handleBack = () => {
        navigate(-1);
    };

    const handleFolderClick = (folderName) => {
        // Construct a URL-friendly collection ID from the folder name
        const collectionId = folderName.toLowerCase().replace(/\s+/g, '-');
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
                        <h1 className="collection-name">{projectName}</h1>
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
                <div className="section-header">{subFolders.length} Folders</div>
                
                <div className={`folders-section ${viewMode}`}>
                    {subFolders.map((folder) => (
                        <div key={folder.id} className="folder-card" onClick={() => handleFolderClick(folder.name)}>
                            <div className="folder-icon">
                                {/* Similar folder icon but maybe slightly different style to indicate sub-folder */}
                                <svg width="100" height="80" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path className="folder-tab" d="M40 0L50 10H95C97.7614 10 100 12.2386 100 15V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V5C0 2.23858 2.23858 0 5 0H40Z" />
                                    <path className="folder-body" d="M0 20H100V75C100 77.7614 97.7614 80 95 80H5C2.23858 80 0 77.7614 0 75V20Z" />
                                </svg>
                            </div>
                            <div className="folder-info">
                                <h3 className="folder-name">{folder.name}</h3>
                                <span className="item-count">{folder.count} items</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="section-header">All assets</div>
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

export default ProjectDetails;
