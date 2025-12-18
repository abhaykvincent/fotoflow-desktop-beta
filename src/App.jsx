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



// APP
export default function App() {
  const dispatch = useDispatch();

  const defaultStudio = "Monalisa";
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

                <Route path="/:studioName" element={<Navigate to={`/${defaultStudio?.domain}/home`} replace />} />
                <Route path="/:studioName/home" element={<Home />} />
                
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>

            <div className="footer">
              {/* Made in Kochi by Photographers |  */}
              <div className='copyright-symbol'>©</div>  
              <a href="https://www.masanory.com" target="_blank" rel="noopener noreferrer"><span>Fotoflow</span> 2025</a>
            </div>
          
    </div>
    
  );
}
