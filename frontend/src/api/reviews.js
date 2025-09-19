import api from './api';

export const createReview = (filmId, data) => api.post(`/films/${filmId}/reviews`, data);
export const updateReview = (reviewId, data) => api.put(`/reviews/${reviewId}`, data);
export const deleteReview = (reviewId) => api.delete(`/reviews/${reviewId}`);
export const likeReview = (reviewId) => api.post(`/reviews/${reviewId}/like`);
export const unlikeReview = (reviewId) => api.delete(`/reviews/${reviewId}/like`);
export const getUserReviews = (userId) => api.get(`/users/${userId}/reviews`);
export const getRecentReviews = () => api.get(`/reviews/recent`);
export const getReviewComments = (reviewId) => api.get(`/reviews/${reviewId}/comments`);

// Comment management functions
export const updateComment = (reviewId, commentId, data) => api.put(`/comments/${commentId}`, data);
export const deleteComment = (reviewId, commentId) => api.delete(`/comments/${commentId}`);
