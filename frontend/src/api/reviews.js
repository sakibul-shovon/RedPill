import api from './api';

export const createReview = (filmId, data) => api.post(`/films/${filmId}/reviews`, data);
export const updateReview = (reviewId, data) => api.put(`/reviews/${reviewId}`, data);
export const deleteReview = (reviewId) => api.delete(`/reviews/${reviewId}`);
export const likeReview = (reviewId) => api.post(`/reviews/${reviewId}/like`);
export const unlikeReview = (reviewId) => api.delete(`/reviews/${reviewId}/like`);
export const getUserReviews = (userId) => api.get(`/users/${userId}/reviews`);
export const getRecentReviews = () => api.get(`/reviews/recent`);
