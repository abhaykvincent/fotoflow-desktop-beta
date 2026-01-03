import React, { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
    selectImagePreview, 
    closePreview, 
    nextImage, 
    prevImage 
} from '../../app/slices/imagePreviewSlice';
import { showAlert } from '../../app/slices/alertSlice';
import './ImagePreview.scss';

const ImagePreview = () => {
    const dispatch = useDispatch();
    const { isOpen, images, currentIndex } = useSelector(selectImagePreview);

    const handleClose = useCallback(() => {
        dispatch(closePreview());
    }, [dispatch]);

    const handleNext = useCallback((e) => {
        e?.stopPropagation();
        dispatch(nextImage());
    }, [dispatch]);

    const handlePrev = useCallback((e) => {
        e?.stopPropagation();
        dispatch(prevImage());
    }, [dispatch]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return;
            if (e.key === 'Escape') handleClose();
            if (e.key === 'ArrowRight') handleNext();
            if (e.key === 'ArrowLeft') handlePrev();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, handleClose, handleNext, handlePrev]);

    if (!isOpen || !images.length) return null;

    const currentImage = images[currentIndex];

    const handleReveal = async (e) => {
        e.stopPropagation();
        if (!window.electron) return;

        const result = await window.electron.revealInExplorer({
            fileName: currentImage.name,
            originalPaths: currentImage.originalPaths
        });

        if (result.status === 'error') {
            dispatch(showAlert({
                type: 'error',
                message: `Could not find file: ${result.message}`
            }));
        }
    };

    return (
        <div className="image-preview-overlay" onClick={handleClose}>
            <div className="preview-content" onClick={(e) => e.stopPropagation()}>
                <div className="preview-header">
                    <div className="header-actions">
                        {currentImage.originalPaths?.length > 0 && (
                            <button className="action-btn reveal-btn" onClick={handleReveal} title="Show in Folder">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                                </svg>
                                <span>Show in Finder</span>
                            </button>
                        )}
                    </div>
                    <button className="close-btn" onClick={handleClose}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {currentIndex > 0 && (
                    <button className="nav-btn prev" onClick={handlePrev}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M15 18l-6-6 6-6" />
                        </svg>
                    </button>
                )}

                <div className="image-wrapper">
                    <img 
                        key={currentImage.url}
                        src={currentImage.url} 
                        alt={currentImage.name} 
                        className="preview-image"
                    />
                    <div className="image-info">
                        <span className="image-name">{currentImage.name}</span>
                        <span className="image-counter">{currentIndex + 1} / {images.length}</span>
                    </div>
                </div>

                {currentIndex < images.length - 1 && (
                    <button className="nav-btn next" onClick={handleNext}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 18l6-6-6-6" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
};

export default ImagePreview;
