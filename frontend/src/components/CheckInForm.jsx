import React, { useState } from 'react';
import { checkIn } from '../services/api';
import toast from 'react-hot-toast';

export default function CheckInForm({ onSuccess }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.name || !form.phone || !form.email || !form.address) {
      toast.error('Please fill all fields');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error('Enter valid 10-digit Indian mobile number');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error('Enter valid email address');
      return;
    }

    setLoading(true);
    try {
      const res = await checkIn(form);
      if (res.data.success) {
        toast.success('OTP sent to your mobile! Check Spring Boot console logs.');
        onSuccess({ phone: form.phone, bookingId: res.data.data, name: form.name });
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="card-title">🏨 Guest Check-In</h2>
      <p className="card-subtitle">
        Please fill your details. An OTP will be sent to your mobile for verification.
      </p>

      <div className="form-group">
        <label className="form-label">Full Name</label>
        <input
          className="form-input"
          name="name"
          placeholder="Kajal Shahi"
          value={form.name}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Mobile Number</label>
        <input
          className="form-input"
          name="phone"
          placeholder="9876543210"
          maxLength={10}
          value={form.phone}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Email Address</label>
        <input
          className="form-input"
          name="email"
          type="email"
          placeholder="kajal@example.com"
          value={form.email}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Address</label>
        <textarea
          className="form-input"
          name="address"
          placeholder="Greater Noida, Uttar Pradesh"
          value={form.address}
          onChange={handleChange}
          rows={3}
        />
      </div>

      <div className="alert alert-info">
        💡 OTP will appear in the Spring Boot console logs (simulated SMS)
      </div>

      <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
        <span className="btn-content">
          {loading ? <span className="spinner" /> : null}
          {loading ? 'Sending OTP...' : 'Check-In & Get OTP →'}
        </span>
      </button>
    </div>
  );
}
