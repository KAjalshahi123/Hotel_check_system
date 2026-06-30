import React, { useState } from 'react';
import { getBookingByPhone } from '../services/api';
import toast from 'react-hot-toast';

export default function PhoneLookup({ onFound }) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLookup = async () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error('Enter valid 10-digit mobile number');
      return;
    }
    setLoading(true);
    try {
      const res = await getBookingByPhone(phone);
      if (res.data.success) {
        onFound(res.data.data);
        toast.success('Booking found!');
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'No active booking found for this number');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="card-title">🔍 View My Booking</h2>
      <p className="card-subtitle">
        Enter your registered mobile number to view booking details or check-out.
      </p>

      <div className="lookup-bar">
        <input
          className="form-input"
          placeholder="Enter mobile number"
          maxLength={10}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
          inputMode="numeric"
        />
        <button className="btn btn-primary" onClick={handleLookup} disabled={loading}>
          {loading ? '...' : 'Search'}
        </button>
      </div>

      <div className="alert alert-info">
        💡 Your booking data is deleted permanently after check-out. After checkout you cannot login again.
      </div>
    </div>
  );
}
