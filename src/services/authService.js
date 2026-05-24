import axiosClient from './axiosClient.js';

const authService = {
  login: (data) => {
    return axiosClient.post('/auth/login', data);
  },
  getProfile: () => {
    return axiosClient.get('/auth/profile');
  },
  updateProfile: (data) => {
    return axiosClient.put('/auth/profile', data);
  }
};

export default authService;
