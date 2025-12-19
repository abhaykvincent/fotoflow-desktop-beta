import React from 'react';
import './FolderContent.scss';

const FolderContent = ({ images = [], title, viewMode = 'grid' }) => {
    return (
        <div className="folder-content">
            {title && <div className="section-header">{title}</div>}
            <div className={`photos-section ${viewMode}`}>
                <div className="photos-grid">
                    {images.map((photo, index) => (
                        <div key={photo.url || index} className="photo-card">
                            <div className="image-container">
                                <img src={photo.url} alt={photo.name || `Photo ${index}`} loading="lazy" />
                            </div>
                            {photo.name && <span className="photo-name">{photo.name}</span>}
                        </div>
                    ))}
                    {images.length === 0 && (
                        <div className="empty-state">No images found in this folder.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FolderContent;
