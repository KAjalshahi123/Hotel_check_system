import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import CheckInForm from './components/CheckInForm';
import OtpVerify from './components/OtpVerify';
import BookingDetails from './components/BookingDetails';
import PhoneLookup from './components/PhoneLookup';
import StepIndicator from './components/StepIndicator';
import './styles/App.css';

// App Screens
const SCREEN = {
  WELCOME: 'welcome',
  CHECKIN: 'checkin',
  OTP: 'otp',
  BOOKING: 'booking',
  LOOKUP: 'lookup',
  CHECKOUT_SUCCESS: 'checkout_success',
};

export default function App() {
  const [screen, setScreen] = useState(SCREEN.WELCOME);
  const [checkInData, setCheckInData] = useState(null);   // { phone, bookingId, name }
  const [booking, setBooking] = useState(null);            // full GuestResponse

  // Step for indicator
  const getStep = () => {
    if (screen === SCREEN.CHECKIN) return 1;
    if (screen === SCREEN.OTP) return 2;
    if (screen === SCREEN.BOOKING) return 3;
    return 0;
  };

  const handleCheckInSuccess = (data) => {
    setCheckInData(data);
    setScreen(SCREEN.OTP);
  };

  const handleOtpSuccess = (guestData) => {
    setBooking(guestData);
    setScreen(SCREEN.BOOKING);
  };

  const handleLookupFound = (guestData) => {
    setBooking(guestData);
    setScreen(SCREEN.BOOKING);
  };

  const handleCheckout = () => {
    setBooking(null);
    setCheckInData(null);
    setScreen(SCREEN.CHECKOUT_SUCCESS);
  };

  const resetAll = () => {
    setBooking(null);
    setCheckInData(null);
    setScreen(SCREEN.WELCOME);
  };

  return (
    <div className="app">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#16213E',
            color: '#F0EAD6',
            border: '1px solid rgba(201, 168, 76, 0.25)',
          },
        }}
      />

      {/* ── Header ── */}
      <header className="header">
        <span className="header-logo">🏨</span>
        <div>
          <div className="header-title">Grand Palace Hotel</div>
          <div className="header-subtitle">Check-In Management System</div>
        </div>
      </header>

      <div className="container">

        {/* ── Step Indicator (only during check-in flow) ── */}
        {[SCREEN.CHECKIN, SCREEN.OTP, SCREEN.BOOKING].includes(screen) && (
          <StepIndicator current={getStep()} />
        )}

        {/* ══════════════ WELCOME ══════════════ */}
        {screen === SCREEN.WELCOME && (
          <div className="welcome-screen">
            <span className="hotel-icon">🏨</span>
            <h1>Welcome, Guest</h1>
            <p>
              Experience seamless check-in with OTP verification.<br />
              Your privacy is our priority — data is removed on check-out.
            </p>
            <div className="welcome-btns">
              <button className="btn btn-primary" onClick={() => setScreen(SCREEN.CHECKIN)}>
                🛎️ New Check-In
              </button>
              <div className="divider">or</div>
              <button className="btn btn-ghost" onClick={() => setScreen(SCREEN.LOOKUP)}>
                🔍 View My Booking / Check-Out
              </button>
            </div>
          </div>
        )}

        {/* ══════════════ CHECK-IN FORM ══════════════ */}
        {screen === SCREEN.CHECKIN && (
          <>
            <CheckInForm onSuccess={handleCheckInSuccess} />
            <button className="btn btn-ghost" style={{ marginTop: '1rem' }} onClick={resetAll}>
              ← Back
            </button>
          </>
        )}

        {/* ══════════════ OTP VERIFY ══════════════ */}
        {screen === SCREEN.OTP && checkInData && (
          <>
            <OtpVerify
              phone={checkInData.phone}
              bookingId={checkInData.bookingId}
              name={checkInData.name}
              onSuccess={handleOtpSuccess}
            />
            <button className="btn btn-ghost" style={{ marginTop: '1rem' }} onClick={() => setScreen(SCREEN.CHECKIN)}>
              ← Back
            </button>
          </>
        )}

        {/* ══════════════ BOOKING DETAILS + CHECKOUT ══════════════ */}
        {screen === SCREEN.BOOKING && booking && (
          <BookingDetails booking={booking} onCheckout={handleCheckout} />
        )}

        {/* ══════════════ PHONE LOOKUP ══════════════ */}
        {screen === SCREEN.LOOKUP && (
          <>
            <PhoneLookup onFound={handleLookupFound} />
            <button className="btn btn-ghost" style={{ marginTop: '1rem' }} onClick={resetAll}>
              ← Back
            </button>
          </>
        )}

        {/* ══════════════ CHECKOUT SUCCESS ══════════════ */}
        {screen === SCREEN.CHECKOUT_SUCCESS && (
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👋</div>
            <h2 className="card-title" style={{ textAlign: 'center', color: '#2ECC71' }}>
              Thank You!
            </h2>
            <p className="card-subtitle" style={{ textAlign: 'center' }}>
              You have successfully checked out.<br />
              All your personal data has been securely removed from our system.<br />
              We hope to see you again! 🌟
            </p>
            <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
              🔒 Your data has been permanently deleted. You cannot log in with this booking again.
            </div>
            <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={resetAll}>
              🏠 Back to Home
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
