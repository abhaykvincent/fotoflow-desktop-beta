import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import { loginWithSerializedUser } from '../../app/slices/authSlice';
import { trackEvent } from '../../analytics/utils';
import { Link } from 'react-router-dom';
import { isAppleDevice } from '../../utils/generalUtils';
import './Login.scss';

const LoginModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Listen for authentication callback from Electron main process
    if (window.electron && window.electron.onAuthCallback) {
      window.electron.onAuthCallback(async (url) => {
        try {
          setLoading(true);
          const urlObj = new URL(url);
          const userDataParam = urlObj.searchParams.get('user');
          
          if (userDataParam) {
            const serializedUser = JSON.parse(decodeURIComponent(userDataParam));
            const response = await dispatch(loginWithSerializedUser(serializedUser));

            if (response.payload === 'no-studio-found') {

                const onboardingUrl = process.env.NODE_ENV === 'development'
                  ? 'http://localhost:3000/onboarding'
                  : 'https://fotoflow-studio.firebaseapp.com/onboarding';

                if (window.electron && window.electron.openExternal) {
                  await window.electron.openExternal(onboardingUrl);
                } else {
                  window.open(onboardingUrl, '_blank');
                }

            } else if (response.payload?.studio?.domain && response.payload.studio.domain.trim() !== '') {
              navigate(`/${response.payload.studio.domain}/home`);
            } else {
              console.warn('Login successful but no valid studio domain found. Redirecting to onboarding.');
              const onboardingUrl = process.env.NODE_ENV === 'development'
                ? 'http://localhost:3000/onboarding'
                : 'https://fotoflow-studio.firebaseapp.com/onboarding';
              
              if (window.electron && window.electron.openExternal) {
                await window.electron.openExternal(onboardingUrl);
              } else {
                window.open(onboardingUrl, '_blank');
              }
            }
          }
        } catch (error) {
          console.error('Failed to parse auth callback:', error);
        } finally {
          setLoading(false);
        }
      });
    }
  }, [dispatch, navigate]);

  const handleExternalLogin = async (provider) => {
    try {
      setLoading(true);
      trackEvent('login_attempt', { method: provider });

      // In development, we use the local Firebase Hosting emulator
      const authUrl = process.env.NODE_ENV === 'development' 
        ? `http://localhost:5000/desktop-auth?provider=${provider}&redirect=ff-beta-auth://auth`
        : `https://fotoflow-studio.firebaseapp.com/desktop-auth?provider=${provider}&redirect=ff-beta-auth://auth`;
      
      if (window.electron && window.electron.openExternal) {
        await window.electron.openExternal(authUrl);
      } else {
        // Fallback for web testing
        window.open(authUrl, '_blank');
      }
    } catch (error) {
      console.error('Error opening external login:', error);
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className={`logo ${loading ? 'loading' : ''}`}></div>
      <div className="modal island loginModal">
        <div className="actions">
          <h3 className="login-title-section">
            <span>FotoFlow Desktop<span></span></span>
          </h3>
          <h3 className="login-subtitle">Sign in</h3>

          <div className="sign-in-buttons">
            {loading ? (
              <div className="google-signin-loading">
                <p>
                  <span className="opening-loader">... </span>Authenticating...
                  <span className="auth-cancel" onClick={() => setLoading(false)}> Cancel</span>
                </p>
              </div>
            ) : (
              <>
                <div className={`button apple ${isAppleDevice() ? '' : ''}`} onClick={() => handleExternalLogin('apple')}>
                  <div className="logo-container">
                    <div className="apple-logo"></div>
                  </div>
                  Continue with Apple
                </div>
                <div className="button google" onClick={() => handleExternalLogin('google')}>
                  <div className="logo-container">
                    <div className="google-logo"></div>
                  </div>
                  Continue with Google
                </div>
              </>
            )}
            <div className="login-helper-options">
              <Link to="/onboarding" className={`create-studio-link ${loading ? 'fade' : ''}`}>
                Sign up for Free
              </Link>
            </div>
          </div>
        </div>


        <div className="login-footer">
          <div className="footer-cta">
            <div className="footer-cta-button">Need Help? <span> Chat with us</span></div>
          </div>
          <div className="footer-actions">
            <a>Privacy Policy</a>
            <p className="ampersand">&</p>
            <a>Terms of Service</a>
          </div>
        </div>
      </div>

      <div className="login-branding">
        <p>
          <span><span> FotoFlow</span> </span>
          <span>| </span>
          <span>
            <span> Flow</span>
            OS
          </span>
        </p>
      </div>
    </div>
  );
};

export default LoginModal;

// Line Complexity  0.6 -> 0.9
