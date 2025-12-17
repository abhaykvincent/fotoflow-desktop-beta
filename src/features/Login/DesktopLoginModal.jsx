import React, { useState } from 'react';

const DesktopLoginModal = ({ isOpen, onClose, onLogin }) => {
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (email.trim()) {
      onLogin(email);
      setEmail('');
    }
  };

  return (
    <>
    <div className="modal loginModal emailPassword" style={{ display: 'flex' }}>
      <div className="modal-header">
        <div className="modal-controls">
        <div className="control close" onClick={onClose}></div>
        </div>
        Desktop Login
      </div>
      <div className="modal-body">
        <div className="form-section">
          <div className="field">
              <label className="" htmlFor="desktop-email">Email Address</label>
              <input 
                  id="desktop-email"
                  className="" 
                  name="email" 
                  value={email} 
                  type="email"
                  placeholder="Enter email to simulate login..."
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  onChange={(e) => setEmail(e.target.value)} />
          </div>
      </div>
        <div className="actions">
          <div className='button' onClick={handleSubmit} >Login<div className="lock"></div></div>
        </div>
      </div>
      <div className="logo">
        
      </div>
    </div>
    <div className="modal-backdrop" onClick={onClose}></div>
    </>
  );
}

export default DesktopLoginModal;