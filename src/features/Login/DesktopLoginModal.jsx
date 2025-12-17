import React, { useState } from 'react';

const DesktopLoginModal = ({ isOpen, onClose, onLogin }) => {
  const [email, setEmail] = useState('abhaykvincent@gmail.com');

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (email.trim()) {
      onLogin(email);
      setEmail('');
    }
  };

  return (
    <div className="desktop-login-inline" style={{ width: '100%', textAlign: 'left' }}>
      <div className="modal-header" style={{ marginBottom: '1rem' }}>
        <div className="modal-controls">
          <div className="control close" onClick={onClose}></div>
        </div>
        <span>Desktop Login</span>
      </div>
      <div className="modal-body" style={{ padding: 0 }}>
        <div className="form-section">
          <div className="field">
              <label className="" htmlFor="desktop-email">Email Address</label>
              <input 
                  id="desktop-email"
                  className="" 
                  name="email" 
                  value={email} 
                  type="email"
                  placeholder="Enter email..."
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  onChange={(e) => setEmail(e.target.value)} />
          </div>
      </div>
        <div className="actions" style={{ marginTop: '1rem' }}>
          <div className='button' onClick={handleSubmit} >Login<div className="lock"></div></div>
        </div>
      </div>
    </div>
  );
}

export default DesktopLoginModal;