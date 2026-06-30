import axios from 'axios';

const API = axios.create({
  baseURL: '/api/hotel',
  headers: { 'Content-Type': 'application/json' },
});

export const checkIn = (data) => API.post('/checkin', data);
export const verifyOtp = (data) => API.post('/verify-otp', data);
export const resendOtp = (phone) => API.post(`/resend-otp/${phone}`);
export const getBookingByPhone = (phone) => API.get(`/booking/phone/${phone}`);
export const getBookingById = (bookingId) => API.get(`/booking/${bookingId}`);
export const checkOut = (bookingId) => API.delete(`/checkout/${bookingId}`);
