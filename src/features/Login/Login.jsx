import React, { useState } from 'react';
import { provider, auth, signInWithPopup } from '../../firebase/app';
import { useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import { login } from '../../app/slices/authSlice';
import { fetchStudiosOfUser } from '../../firebase/functions/studios';
import { trackEvent } from '../../analytics/utils';
import { Link } from 'react-router-dom';
import { isAppleDevice } from '../../utils/generalUtils';
import './Login.scss';

const LoginModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);

      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      trackEvent('login', { method: 'Google' });

      const studiosResponse = await fetchStudiosOfUser(user.email);

      const serializedUser = {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        access: studiosResponse,
      };

      const response = await dispatch(login(serializedUser));

      if (response.payload === 'no-studio-found') {
        navigate('/onboarding');
      } else {
        navigate(`/${response.payload.studio.domain}/home`);
      }
    } catch (error) {
      console.error('Error during sign-in:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className={`logo ${loading ? 'loading' : ''}`}></div>
      <div className="modal island loginModal">
        <div className="actions">
          <h3 className="login-title-section">
            <span>FotoFlow<span>.</span></span>
          </h3>
          <h3 className="login-subtitle">Sign in or Create an account</h3>

          <div className="sign-in-buttons">
            {loading ? (
              <div className="google-signin-loading">
                <p>
                  <span className="opening-loader">... </span>Opening Google Sign-in 
                  <span className="auth-cancel" onClick={() => setLoading(false)}> Cancel</span>
                </p>
              </div>
            ) : (
              <>
                <div className={`button apple ${isAppleDevice() ? '' : ''}`} onClick={handleGoogleSignIn}>
                  <div className="logo-container">
                    <div className="apple-logo"></div>
                  </div>
                  Continue with Apple
                </div>
                <div className="button google" onClick={handleGoogleSignIn}>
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
