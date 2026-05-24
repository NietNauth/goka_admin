import axiosClient from './axiosClient.js';

const couponService = {
  getAllCoupons: () => {
    return axiosClient.get('/coupons');
  },
  createCoupon: (data) => {
    return axiosClient.post('/coupons', data);
  },
  updateCoupon: (id, data) => {
    return axiosClient.put(`/coupons/${id}`, data);
  },
  deleteCoupon: (id) => {
    return axiosClient.delete(`/coupons/${id}`);
  }
};

export default couponService;
