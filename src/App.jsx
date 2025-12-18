import React, { useEffect } from 'react';
import { Navigate, Route, Routes, Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

// Utils

// Stylesheets
import './App.scss';

// Redux

// Featuress

// Components

// Modal Components

// Hooks

// Utils

import NotFound from './components/NotFound/NotFound'
import { isPublicPage } from './utils/publicPages';
import Home from './features/Home/Home';
import Selected from './features/Selected/Selected';
import ProjectDetails from './features/ProjectDetails/ProjectDetails';
import CollectionDetails from './features/CollectionDetails/CollectionDetails';
import MainLayout from './components/Layout/MainLayout';


// APP
export default function App() {
  const dispatch = useDispatch();

  const defaultStudio = {name: "Monalisa", domain:"monalisa"};
  const isAuthenticated = true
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
              <Route path="selected" element={<Selected />} />
          </Route>
          
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
          
    </div>
    
  );
}