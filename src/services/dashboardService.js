import axiosClient from './axiosClient.js';

const dashboardService = {
  getDashboardStats: () => {
    return axiosClient.get('/admin/dashboard');
  }
};

export default dashboardService;
