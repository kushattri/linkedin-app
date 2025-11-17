import { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export default function Register({ onRegisterSuccess }) {
  // Registration form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Verification states
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationCodeError, setVerificationCodeError] = useState('');
  
  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // ========================================
  // STEP 1: Submit registration form
  // ========================================
  
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setVerificationCodeError('');

    // Validation - check all fields filled
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError('❌ All fields are required');
      return;
    }

    // Validation - check password length
    if (password.length < 6) {
      setError('❌ Password must be at least 6 characters');
      return;
    }

    // Validation - check passwords match
    if (password !== confirmPassword) {
      setError('❌ Passwords do not match');
      return;
    }

    // Validation - check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('❌ Please enter a valid email');
      return;
    }

    try {
      setLoading(true);
      console.log('📤 Sending registration request...');

      // Send registration request to backend
      const response = await axios.post(`${API_URL}/auth/register`, {
        firstName,
        lastName,
        email,
        password,
      });

      console.log('✅ Response:', response.data);

      // Success - show verification screen
      if (response.data.message === 'Verification code sent to your email') {
        console.log('🔄 Showing verification screen...');
        setSuccessMessage('✅ Verification code sent to your email!');
        setShowVerification(true); // ✅ SHOW VERIFICATION SCREEN
        setPassword('');
        setConfirmPassword('');
      }

    } catch (err) {
      console.error('❌ Registration error:', err);
      const errorMsg = err.response?.data?.message || '❌ Registration failed. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // STEP 2: Verify email code
  // ========================================
  
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setVerificationCodeError('');

    // Validation - check code entered
    if (!verificationCode.trim()) {
      setVerificationCodeError('❌ Please enter the verification code');
      return;
    }

    // Validation - check code is 6 digits
    if (verificationCode.length !== 6 || isNaN(verificationCode)) {
      setVerificationCodeError('❌ Code must be 6 digits');
      return;
    }

    try {
      setLoading(true);
      console.log('✉️ Verifying code...');

      // Send verification code to backend
      const response = await axios.post(`${API_URL}/auth/verify-email`, {
        email,
        verificationCode,
      });

      console.log('✅ Verification response:', response.data);

      // Success - account created and verified
      if (response.data.token) {
        // Save token to localStorage
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('userId', response.data.user.id);
        localStorage.setItem('userData', JSON.stringify(response.data.user));

        // Show success message
        setSuccessMessage('✅ Account created successfully!');
        console.log('🎉 Registration complete!');

        // Call parent component handler
        setTimeout(() => {
          onRegisterSuccess(response.data.user);
        }, 1500);
      }

    } catch (err) {
      console.error('❌ Verification error:', err);
      const errorMsg = err.response?.data?.message || '❌ Invalid verification code';
      setVerificationCodeError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // REQUEST NEW CODE
  // ========================================
  
  const handleResendCode = async () => {
    try {
      setLoading(true);
      console.log('🔄 Requesting new code...');

      // Request new verification code
      await axios.post(`${API_URL}/auth/resend-code`, { email });

      setSuccessMessage('✅ New code sent to your email!');
      setVerificationCode('');
      setVerificationCodeError('');
      console.log('✅ New code sent');

    } catch (err) {
      console.error('❌ Resend error:', err);
      const errorMsg = err.response?.data?.message || '❌ Failed to resend code';
      setVerificationCodeError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // RENDER: Registration Form (Step 1)
  // ========================================
  
  if (!showVerification) {
    return (
      <div className="auth-container">
        <h2>📝 Create Account</h2>

        {/* Error message */}
        {error && <div className="error-message">{error}</div>}

        {/* Success message */}
        {successMessage && <div className="success-message">{successMessage}</div>}

        {/* Registration form */}
        <form onSubmit={handleRegisterSubmit}>
          {/* First name input */}
          <div className="form-group">
            <label>First Name</label>
            <input
              type="text"
              placeholder="Enter your first name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Last name input */}
          <div className="form-group">
            <label>Last Name</label>
            <input
              type="text"
              placeholder="Enter your last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Email input */}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Password input */}
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Confirm password input */}
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* Submit button */}
          <button 
            type="submit" 
            disabled={loading}
            className="auth-btn"
          >
            {loading ? '⏳ Creating account...' : '✅ Create Account'}
          </button>
        </form>
      </div>
    );
  }

  // ========================================
  // RENDER: Verification Form (Step 2)
  // ========================================
  
  return (
    <div className="auth-container">
      <h2>✉️ Verify Your Email</h2>

      {/* Info message */}
      <div className="info-message">
        📧 A verification code has been sent to:<br />
        <strong>{email}</strong>
      </div>

      {/* Error message */}
      {verificationCodeError && <div className="error-message">{verificationCodeError}</div>}

      {/* Success message */}
      {successMessage && <div className="success-message">{successMessage}</div>}

      {/* Verification form */}
      <form onSubmit={handleVerifyCode}>
        {/* Verification code input */}
        <div className="form-group">
          <label>Enter 6-Digit Code</label>
          <input
            type="text"
            placeholder="Enter code (e.g., 123456)"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value.slice(0, 6))}
            maxLength="6"
            disabled={loading}
            className="code-input"
          />
        </div>

        {/* Verify button */}
        <button 
          type="submit" 
          disabled={loading}
          className="auth-btn"
        >
          {loading ? '⏳ Verifying...' : '✅ Verify Code'}
        </button>
      </form>

      {/* Resend code option */}
      <div className="resend-section">
        <p>Didn't receive the code?</p>
        <button 
          type="button"
          onClick={handleResendCode}
          disabled={loading}
          className="resend-btn"
        >
          🔄 Resend Code
        </button>
      </div>
    </div>
  );
}
