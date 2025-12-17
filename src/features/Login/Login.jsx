import React, { useEffect, useState } from 'react';
import { provider,auth,signInWithPopup } from '../../firebase/app';
import {GoogleAuthProvider} from 'firebase/auth';
import { useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { googleLogin, login, selectUserStudio, setUser } from '../../app/slices/authSlice';
import { openModal } from '../../app/slices/modalSlice';
import { fetchStudiosOfUser } from '../../firebase/functions/studios';
import { isDeveloper, trackEvent } from '../../analytics/utils';
import { updateProjectsStatus } from '../../app/slices/projectsSlice';
import { Link } from 'react-router-dom';
import { isAppleDevice } from '../../utils/generalUtils';
import { createNotification } from '../../app/slices/notificationSlice';
import { fetchLoginLocation } from '../../utils/locationUtils';
import DesktopLoginModal from './DesktopLoginModal';

const LoginModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);
  const defaultStudio = useSelector(selectUserStudio)
  const [googleSignInResult, setGoogleSignInResult] = useState({});
  const [showDesktopLogin, setShowDesktopLogin] = useState(false);
  
  useEffect(()=>{
    
  },[])
  useEffect(()=>{
    if(googleSignInResult.user){
      
    console.log(googleSignInResult?.user)
    }
  },[googleSignInResult])
  const dispatchNotification = (response, deviceInfo, loginLocation) => {
    dispatch(
      createNotification({
        studioId: response.payload.studio.domain,
        notificationData: {
          title: 'New Login Detected',
          message: `Your account was accessed via Google  from ${deviceInfo} in ${loginLocation ? `\n ${loginLocation}` : ''}`,
          type: 'security',
          actionLink: '/activity-log',
          priority: 'normal',
          isRead: false,
          metadata: {
            createdAt: new Date().toISOString(),
            eventType: 'user_login',
            authMethod: 'google',
          },
        },
      })
    );
  };

  const performLogin = async (email) => {
    try {
      setLoading(true);

      const result = {
        user:{
          email,
          displayName:'Test User',
          photoURL:null
        }
      }
      setGoogleSignInResult(result);

      // The signed-in user info.
      const user = result.user;
      console.log('Logged in as ' + user.email);

      trackEvent('login', { method: 'Google' });

      const studiosResponse = await fetchStudiosOfUser(user.email);
      console.log('Studios response:', studiosResponse);
      debugger
      const serializedUser = {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        access: studiosResponse,
      };
      console.log('Login response:', response);

      const response = await dispatch(login(serializedUser));
      const deviceInfo = navigator.userAgentData.platform;

      // Fetch login location
      
      //const loginLocation = await fetchLoginLocation();
      const loginLocation = {}
      console.log('Login response:', response);
        
      if (response.payload === 'no-studio-found') {
        dispatch(updateProjectsStatus('login'));
        navigate('/onboarding');

        window.location.reload();
      } else {
        // Dispatch notification
        dispatchNotification(response, deviceInfo, loginLocation);
        debugger
        navigate(`/${response.payload.studio.domain}`);
      }
    } catch (error) {
      console.log('Error during sign-in:', error);
      const credential = GoogleAuthProvider.credentialFromError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setShowDesktopLogin(true);
  };

  const openEmailPassordLogin = () => {
    dispatch(openModal('loginEmailPassword'))
  }


  return (
    <>
    <div className="login-container">
      <div className={`logo ${loading ? 'loading' : ''}`}></div>
      <div className="modal island loginModal">

        <div className="actions">

        <h3 className='login-title-section'>
          <span>FotoFlow<span>.</span></span></h3>
        {/* <h2 className='login-title'>Signup <span>.</span> Signin <span>.</span></h2> */}
        <h3 className='login-subtitle'>Sign in or Create an account{/* <a className="green-label" href="">Create your studio</a> */}</h3>

        <p className="open-with-login-label">{ loading?'':''}</p>
          {/* <div className='button secondary outline disable'  onClick={openEmailPassordLogin}>Password Login<div className="email-logo"></div></div> */}
          
        <div className="sign-in-buttons">
        {
        showDesktopLogin ? 
        <DesktopLoginModal 
            isOpen={showDesktopLogin} 
            onClose={() => setShowDesktopLogin(false)} 
            onLogin={(email) => {
              setShowDesktopLogin(false);
              performLogin(email);
            }} 
        /> :
        loading? 
        <div className="">
          { googleSignInResult?.user?
            <p>Sign-in as <span>{googleSignInResult?.user?.email}</span></p> :
            <div className="google-signin-loading">
              <p>
                  <span className='opening-loader'>... </span>Opening Google Sign-in 
                  <span className='auth-cancel'
                    onClick={()=>setLoading(false)}
                  >Cancel </span>
              </p>
            </div> 
          }
        </div>:
        <>
          <div className={`button apple ${isAppleDevice() ? '':''}`}  onClick={handleGoogleSignIn}>
            <div className="logo-container">
            <div className="apple-logo"></div>

            </div>
            Continue with Apple
          </div>
          <div className='button google'  onClick={handleGoogleSignIn}>
            <div className="logo-container">
              <div className="google-logo"></div>
            </div>
            Continue with Google
          </div>
        </>
        } 
          <div className="login-helper-options">
            <Link to={isDeveloper?'/onboarding?ref=2744':`/onboarding`}
            className={`create-studio-link ${loading? 'fade':''}`}
            >Sign up for Free</Link>
          </div>
          
        </div>
          

        </div>

        <div className="login-footer">
          <div className="footer-cta">
            <div className="footer-cta-button">Need Help ? <span> Chat with us</span></div>
            <p className="cta-postlabel"></p>
          </div>
          <div className="footer-actions">
            <a onClick={() => dispatch(openModal('privacyPolicy'))}>Privacy Policy</a>
            <p className="ampersand">&</p>
            <a onClick={() => dispatch(openModal('termsOfService'))}>Terms of Service </a>
          </div>
        
        </div>
      </div>

      <div className="login-branding">
        <p> 
          <span><span> Fotoflow</span> </span>
          <span>| </span>
          <span>
            <span> Flow</span>
            OS
          </span>
        </p>
      </div>
    </div>
    </>
  );
  
}

export default LoginModal;
// Line Complexity  0.6 -> 0.9
