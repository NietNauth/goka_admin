import axiosClient from './axiosClient.js';

const bookingService = {
  getAllBookings: (params) => {
    // Admin list of all bookings
    return axiosClient.get('/bookings/my-bookings', { params }); // fallback or custom admin route
  },
  confirmBooking: (id) => {
    return axiosClient.put(`/bookings/${id}/confirm`);
  },
  cancelBooking: (id) => {
    return axiosClient.put(`/bookings/${id}/cancel`);
  },
  checkInBooking: (id) => {
    return axiosClient.put(`/bookings/${id}/check-in`);
  },
  completeBooking: (id) => {
    return axiosClient.put(`/bookings/${id}/complete`);
  }
};

export default bookingService;
