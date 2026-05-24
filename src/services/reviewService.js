import axiosClient from './axiosClient.js';

const reviewService = {
  getAllReviews: (params) => {
    return axiosClient.get('/reviews', { params });
  },
  deleteReview: (id) => {
    return axiosClient.delete(`/reviews/${id}`);
  }
};

export default reviewService;
