import axiosClient from './axiosClient.js';

const userService = {
  getAllUsers: (params) => {
    return axiosClient.get('/users', { params });
  },
  getUserById: (id) => {
    return axiosClient.get(`/users/${id}`);
  },
  blockUser: (id, blockStatus) => {
    return axiosClient.put(`/users/${id}/block`, { block: blockStatus });
  }
};

export default userService;
