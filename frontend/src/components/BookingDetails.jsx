import React, { useState } from 'react';
import { checkOut } from '../services/api';
import toast from 'react-hot-toast';

export default function BookingDetails({ booking, onCheckout }) {
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const formatDate = (dt) => {
    if (!dt) return '-';
    return new Date(dt).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  };

  const handleCheckout = async () => {
    if (!confirm) {
      setConfirm(true);
      return;
    }
    setLoading(true);
    try {
      const res = await checkOut(booking.bookingId);
      if (res.data.success) {
        toast.success(res.data.message || 'Check-out successful!');
        onCheckout();
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="success-icon">🎉</div>
      <h2 className="success-title">Booking Confirmed!</h2>
      <p className="card-subtitle" style={{ textAlign: 'center' }}>
        Welcome, {booking.name}! Your stay is confirmed.
      </p>

      <div className="booking-card">
        <div className="status-active">
          <div className="pulse" />
          Active Stay
        </div>

        <div className="booking-id-badge">{booking.bookingId}</div>

        <div className="detail-row">
          <span className="detail-icon">👤</span>
          <div>
            <div className="detail-label">Guest Name</div>
            <div className="detail-value">{booking.name}</div>
          </div>
        </div>

        <div className="detail-row">
          <span className="detail-icon">📱</span>
          <div>
            <div className="detail-label">Mobile</div>
            <div className="detail-value">+91 {booking.phone}</div>
          </div>
        </div>

        <div className="detail-row">
          <span className="detail-icon">📧</span>
          <div>
            <div className="detail-label">Email</div>
            <div className="detail-value">{booking.email}</div>
          </div>
        </div>

        <div className="detail-row">
          <span className="detail-icon">📍</span>
          <div>
            <div className="detail-label">Address</div>
            <div className="detail-value">{booking.address}</div>
          </div>
        </div>

        <div className="detail-row">
          <span className="detail-icon">🕐</span>
          <div>
            <div className="detail-label">Check-In Time</div>
            <div className="detail-value">{formatDate(booking.checkInTime)}</div>
          </div>
        </div>
      </div>

      {confirm && (
        <div className="checkout-warning">
          <div className="warning-icon">⚠️</div>
          <p style={{ color: '#f5a09a', marginBottom: '0.5rem', fontWeight: 600 }}>
            Confirm Check-Out?
          </p>
          <p>
            All your booking data will be permanently deleted after check-out.
            You will not be able to log in after this action.
          </p>
        </div>
      )}

      <button
        className="btn btn-danger"
        onClick={handleCheckout}
        disabled={loading}
      >
        <span className="btn-content">
          {loading ? <span className="spinner" style={{ borderTopColor: 'white' }} /> : null}
          {loading ? 'Processing...' : confirm ? '✅ Yes, Check-Out Now' : '🚪 Check-Out'}
        </span>
      </button>

      {confirm && (
        <button className="btn btn-ghost" onClick={() => setConfirm(false)}>
          Cancel
        </button>
      )}
    </div>
  );
}
