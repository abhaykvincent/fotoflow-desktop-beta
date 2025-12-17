import React, { useEffect } from 'react';
import { Navigate, Route, Routes, Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

// Utils


// Stylesheets
import './App.scss';

// Redux
// Features
import Home from './features/Home/Home';

// Components
import Loading, { LoadingLight } from './components/Loading/Loading';
import LoadingScreen from './components/Loading/LoadingScreen';

// Modal Components

// Hooks

// Utils
import { hideLoading, showLoading } from './app/slices/loadingSlice';
import { isLightModePage, isPublicPage } from './utils/publicPages';
import { selectAuthLoading, selectIsAuthenticated, selectUser, selectUserStudio } from './app/slices/authSlice';
import { selectProjectsStatus } from './app/slices/projectsSlice';
import LoginModal from './features/Login/Login';
import NotFound from './components/NotFound/NotFound';
import Projects from './features/Projects/Projects';



// APP
export default function App() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isLoading = useSelector(selectProjectsStatus);
  const authLoading = useSelector(selectAuthLoading);

  const user = useSelector(selectUser);
  const defaultStudio = useSelector(selectUserStudio) || { domain: 'guest' };
  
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
    <div className={`App ${isLightModePage() && 'light-mode-page'}`}>
      <LoadingScreen />
      {/* <SupportIcon userId={defaultStudio?.domain}/> */}
      {isAuthenticated && (!isPublicPage()) && (
        <>
          {/* <Header />
          <Sidebar />
          <Alert />
          <UploadProgress/>
          <UpgradeModal/>
          <TrialStatusModal/> */}

          {/* <SupportIcon/> */}
        </>
      )}
      {
        isLoading!== 'succeeded' && isAuthenticated && user!=='no-studio-found'  ? 
          (
            isLoading!=='login' && (!isPublicPage()) ?  <Loading/> : <>{/* <LoadingLight/> */}</> 
          ) : 
          (
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginModal />} />

              {/* Authenticated Routes */}
              <Route element={<AuthWrapper isAuthenticated={isAuthenticated} />}>
                <Route path="/" element={<Navigate to={`/${defaultStudio?.domain}/home`} replace />} />

                
                <Route path="/:studioName" element={<Navigate to={`/${defaultStudio?.domain}/home`} replace />} />
                <Route path="/:studioName/home" element={<Home />} />
                <Route path="/:studioName/projects" element={<Projects />} />
                <Route path="/:studioName/projects" element={<Projects />} />
                
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          )}

{!isLightModePage&&<div className="footer">
            {/* Made in Kochi by Photographers |  */}
            <div className='copyright-symbol'>©</div>  
            <a href="https://www.masanory.com" target="_blank" rel="noopener noreferrer"><span>Fotoflow</span> 2025</a>
          </div>}
          
    </div>
    
  );
}
