import axiosClient from './axiosClient.js';

const reviewService = {
  getAllReviews: (params) => {
    return axiosClient.get('/reviews', { params });
  },
  updateReviewStatus: (id, status) => {
    return axiosClient.put(`/reviews/${id}/status`, { status });
  },
  replyReview: (id, reply) => {
    return axiosClient.put(`/reviews/${id}/reply`, { reply });
  },
  deleteReview: (id) => {
    return axiosClient.delete(`/reviews/${id}`);
  },
  getReviewStats: () => {
    return axiosClient.get('/reviews/stats');
  }
};

export default reviewService;
