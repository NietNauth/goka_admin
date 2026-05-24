import axiosClient from './axiosClient.js';

const paymentService = {
  getAllPayments: (params) => {
    return axiosClient.get('/payments', { params }); 
  }
};

export default paymentService;
