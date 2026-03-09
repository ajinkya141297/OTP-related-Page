import React, { useState, useEffect, useRef } from 'react';


const OTPVerification = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [generatedOTP, setGeneratedOTP] = useState('');
  const [isVerified, setIsVerified] = useState(null);
  const [timer, setTimer] = useState(30);
  const [isExpired, setIsExpired] = useState(false);
  const inputRefs = useRef([]);

  // Generate random 6-digit OTP
  const generateOTP = () => {
    const randomOTP = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOTP(randomOTP);
    console.log('🔐 Generated OTP:', randomOTP);
    console.log('📋 Copy this OTP to verify:', randomOTP);
    setTimer(30);
    setIsExpired(false);
    setIsVerified(null);
    setOtp(['', '', '', '', '', '']);
    return randomOTP;
  };

  // Initialize OTP on component mount
  useEffect(() => {
    generateOTP();
  }, []);

  // Timer countdown
  useEffect(() => {
    if (timer > 0 && !isExpired) {
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setIsExpired(true);
            console.log('⏰ OTP Expired!');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer, isExpired]);

  // Handle input change
  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Auto-focus next input
    if (element.value !== '' && index < 5) {
      inputRefs.current[index + 1].focus();
    }

    // Check if all digits are entered
    if (newOtp.every(digit => digit !== '')) {
      const enteredOTP = newOtp.join('');
      console.log('📝 Entered OTP:', enteredOTP);
      verifyOTP(enteredOTP);
    }
  };

  // Handle backspace
  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (otp[index] === '' && index > 0) {
        inputRefs.current[index - 1].focus();
      }
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
    }
  };

  // Handle paste
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    
    if (/^\d+$/.test(pastedData)) {
      const newOtp = pastedData.split('').concat(Array(6).fill('')).slice(0, 6);
      setOtp(newOtp);
      
      if (pastedData.length === 6) {
        console.log('📋 Pasted OTP:', pastedData);
        verifyOTP(pastedData);
      }
    }
  };

  // Verify OTP
  const verifyOTP = (enteredOTP) => {
    if (isExpired) {
      console.log('❌ Cannot verify - OTP has expired');
      setIsVerified(false);
      return;
    }

    const isMatch = enteredOTP === generatedOTP;
    setIsVerified(isMatch);
    
    if (isMatch) {
      console.log('✅ OTP Verified Successfully!');
      console.log('Match Result: TRUE ✓');
    } else {
      console.log('❌ OTP Verification Failed!');
      console.log(`Expected: ${generatedOTP}, Got: ${enteredOTP}`);
      console.log('Match Result: FALSE ✗');
    }
  };

  // Resend OTP
  const handleResendOTP = () => {
    const newOTP = generateOTP();
    console.log('🔄 OTP Resent!');
    console.log('🆕 New OTP:', newOTP);
  };

  // Manual verify button
  const handleManualVerify = () => {
    const enteredOTP = otp.join('');
    if (enteredOTP.length === 6) {
      console.log('🔍 Manual Verification Triggered');
      verifyOTP(enteredOTP);
    }
  };

  return (
    <div className="otp-container">
      <h2>OTP Verification</h2>
      <p className="otp-info">
        Check your console for the OTP code (F12 → Console)
      </p>
      
      {/* Display Generated OTP (for demo purposes) */}
      <div className="otp-display">
        <span>Generated OTP: ("check console") </span>
        <strong>{generatedOTP}</strong>
      </div>

      {/* Timer Display */}
      <div className="timer">
        {!isExpired ? (
          <span>Time remaining: {timer}s</span>
        ) : (
          <span style={{ color: 'red' }}>OTP Expired!</span>
        )}
      </div>

      {/* OTP Input Boxes */}
      <div className="otp-inputs">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            type="text"
            maxLength="1"
            value={digit}
            onChange={(e) => handleChange(e.target, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={index === 0 ? handlePaste : null}
            className={`otp-input ${isVerified === false ? 'error' : ''} ${isVerified === true ? 'success' : ''}`}
            disabled={isExpired}
          />
        ))}
      </div>

      {/* Verification Status */}
      {isVerified !== null && (
        <div className={`verification-status ${isVerified ? 'success' : 'error'}`}>
          {isVerified ? '✅ OTP Verified Successfully!' : '❌ Invalid OTP. Please try again.'}
        </div>
      )}

      {/* Action Buttons */}
      <div className="button-group">
        <button 
          onClick={handleManualVerify} 
          disabled={otp.join('').length !== 6 || isExpired}
          className="verify-btn"
        >
          Verify OTP
        </button>
        <button 
          onClick={handleResendOTP}
          className="resend-btn"
        >
          Resend OTP
        </button>
      </div>

      {/* Console Instructions */}
      <div className="console-info">
        <h3>📋 Console Logs:</h3>
        <ul>
          <li>Open DevTools (F12)</li>
          <li>Go to Console tab</li>
          <li>Copy the generated OTP</li>
          <li>Paste or type in the input boxes</li>
        </ul>
      </div>
    </div>
  );
};

export default OTPVerification;
