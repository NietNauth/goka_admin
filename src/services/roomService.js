import axiosClient from './axiosClient.js';

const roomService = {
  getAllRooms: (params) => {
    return axiosClient.get('/rooms', { params });
  },
  getRoomById: (id) => {
    return axiosClient.get(`/rooms/${id}`);
  },
  createRoom: (formData) => {
    return axiosClient.post('/rooms', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  updateRoom: (id, formData) => {
    return axiosClient.put(`/rooms/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },
  deleteRoom: (id) => {
    return axiosClient.delete(`/rooms/${id}`);
  }
};

export default roomService;
