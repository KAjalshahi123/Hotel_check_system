import React, { useState, useRef } from 'react';
import { verifyOtp, resendOtp } from '../services/api';
import toast from 'react-hot-toast';

export default function OtpVerify({ phone, bookingId, name, onSuccess }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const refs = useRef([]);

  const handleDigit = (index, value) => {
    if (!/^\d?$/.test(value)) return;
    const updated = [...digits];
    updated[index] = value;
    setDigits(updated);
    if (value && index < 5) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setDigits(pasted.split(''));
      refs.current[5]?.focus();
    }
  };

  const handleVerify = async () => {
    const otp = digits.join('');
    if (otp.length !== 6) {
      toast.error('Enter complete 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      const res = await verifyOtp({ phone, otp });
      if (res.data.success) {
        toast.success('OTP verified! Welcome to the hotel 🎉');
        onSuccess(res.data.data);
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      const res = await resendOtp(phone);
      if (res.data.success) {
        toast.success('New OTP sent! Check Spring Boot console logs.');
        setDigits(['', '', '', '', '', '']);
        refs.current[0]?.focus();
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error('Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="card">
      <h2 className="card-title">📱 OTP Verification</h2>
      <p className="card-subtitle">
        An OTP has been sent to <strong>+91 {phone}</strong>.<br />
        Check the Spring Boot console to see the OTP.
      </p>

      <div className="alert alert-info">
        🔖 Your Booking ID: <strong>{bookingId}</strong>
      </div>

      <div className="otp-inputs" onPaste={handlePaste}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            className="otp-digit"
            maxLength={1}
            value={d}
            onChange={(e) => handleDigit(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            inputMode="numeric"
            autoFocus={i === 0}
          />
        ))}
      </div>

      <button className="btn btn-primary" onClick={handleVerify} disabled={loading}>
        <span className="btn-content">
          {loading ? <span className="spinner" /> : null}
          {loading ? 'Verifying...' : 'Verify OTP & Confirm Booking'}
        </span>
      </button>

      <button className="btn btn-ghost" onClick={handleResend} disabled={resending}>
        {resending ? 'Resending...' : '🔄 Resend OTP'}
      </button>
    </div>
  );
}
