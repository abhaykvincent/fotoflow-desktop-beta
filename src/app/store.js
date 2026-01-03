import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import alertReducer from './slices/alertSlice';
import projectsReducer from './slices/projectsSlice'
import modalReducer from './slices/modalSlice'
import uploadReducer from './slices/uploadSlice'
import searchReducer from './slices/searchSlice'
import loadingReducer from './slices/loadingSlice';
import imagePreviewReducer from './slices/imagePreviewSlice';
import themeReducer from './slices/themeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    alert: alertReducer,
    projects: projectsReducer,
    search: searchReducer,
    modal: modalReducer,
    upload: uploadReducer,
    loading: loadingReducer,
    imagePreview: imagePreviewReducer,
    theme: themeReducer,
  },
});
