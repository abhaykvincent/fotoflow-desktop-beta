import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isOpen: false,
    images: [],
    currentIndex: 0,
};

const imagePreviewSlice = createSlice({
    name: 'imagePreview',
    initialState,
    reducers: {
        openPreview: (state, action) => {
            state.images = action.payload.images;
            state.currentIndex = action.payload.index;
            state.isOpen = true;
            document.body.style.overflow = 'hidden';
        },
        closePreview: (state) => {
            state.isOpen = false;
            state.images = [];
            state.currentIndex = 0;
            document.body.style.overflow = 'auto';
        },
        nextImage: (state) => {
            if (state.currentIndex < state.images.length - 1) {
                state.currentIndex += 1;
            }
        },
        prevImage: (state) => {
            if (state.currentIndex > 0) {
                state.currentIndex -= 1;
            }
        },
        setCurrentIndex: (state, action) => {
            state.currentIndex = action.payload;
        }
    },
});

export const { openPreview, closePreview, nextImage, prevImage, setCurrentIndex } = imagePreviewSlice.actions;

export const selectImagePreview = (state) => state.imagePreview;

export default imagePreviewSlice.reducer;
