import api from './api';

export const getReviewComments = (reviewId) => api.get(`/reviews/${reviewId}/comments`);
export const addComment = (reviewId, data) => api.post(`/reviews/${reviewId}/comments`, data);
export const deleteComment = (commentId) => api.delete(`/comments/${commentId}`);
