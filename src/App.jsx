import React, { useEffect } from 'react';
import { Navigate, Route, Routes, Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

// Redux
import { fetchProjects } from './app/slices/projectsSlice';
import { selectThemeMode } from './app/slices/themeSlice';

// Featuress
import Home from './features/Home/Home';
import ProjectDetails from './features/ProjectDetails/ProjectDetails';
import CollectionDetails from './features/CollectionDetails/CollectionDetails';
import SelectedPhotos from './features/SelectedPhotos/SelectedPhotos';

// Components
import MainLayout from './components/Layout/MainLayout';
import NotFound from './components/NotFound/NotFound'
import ImagePreview from './components/ImagePreview/ImagePreview';

// Utils
import { isPublicPage } from './utils/publicPages';


// APP
export default function App() {
  const dispatch = useDispatch();
  const themeMode = useSelector(selectThemeMode);

  const defaultStudio = {name: "Monalisa", domain:"monalisa"};
  const isAuthenticated = true

  useEffect(() => {
    const applyTheme = (mode) => {
      let theme = mode;
      if (mode === 'system') {
        theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      document.documentElement.setAttribute('data-theme', theme);
    };

    applyTheme(themeMode);

    if (themeMode === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme('system');
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [themeMode]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchProjects({ currentDomain: defaultStudio.domain }));
    }
  }, [dispatch, isAuthenticated, defaultStudio.domain]);

  // Wrapper for authenticated routes
  const AuthWrapper = ({ isAuthenticated }) => {
    const location = useLocation();
    if (!isAuthenticated) {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }
    return <Outlet />;
  };

  // RENDER
  return (
    <div className={`App `}>
      {isAuthenticated && (!isPublicPage()) && (
        <>
        </>
      )}

      <Routes>
        {/* Public Routes */}
        {/* <Route path="/login" element={<LoginModal />} /> */}

        {/* Authenticated Routes */}
        <Route element={<AuthWrapper isAuthenticated={isAuthenticated} />}>
          <Route path="/" element={<Navigate to={`/${defaultStudio?.domain}/home`} replace />} />

          {/* Studio Layout Routes */}
          <Route path="/:studioName" element={<MainLayout />}>
              <Route index element={<Navigate to="home" replace />} />
              <Route path="home" element={<Home />} />
              <Route path="project/:projectId" element={<ProjectDetails />} />
              <Route path="project/:projectId/collection/:collectionId" element={<CollectionDetails />} />
              <Route path="project/:projectId/collection/:collectionId/selected" element={<SelectedPhotos />} />
          </Route>
          
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      
      <ImagePreview />
    </div>
    
  );
}