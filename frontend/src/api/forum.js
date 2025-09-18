import axios from 'axios';

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

// Axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Attach auth token automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

// Forum Posts
export const getPosts = () => api.get('/forum/posts');
export const getPost = (postId) => api.get(`/forum/posts/${postId}`);
export const createPost = (data) => api.post('/forum/posts', data);
export const updatePost = (postId, data) => api.put(`/forum/posts/${postId}`, data);
export const deletePost = (postId) => api.delete(`/forum/posts/${postId}`);
export const likePost = (postId) => api.post(`/forum/posts/${postId}/like`);
export const unlikePost = (postId) => api.delete(`/forum/posts/${postId}/like`);

// Forum Comments
export const getComments = (postId) => api.get(`/forum/posts/${postId}/comments`);
export const createComment = (postId, data) => api.post(`/forum/posts/${postId}/comments`, data);
export const updateComment = (commentId, data) => api.put(`/forum/comments/${commentId}`, data);
export const deleteComment = (commentId) => api.delete(`/forum/comments/${commentId}`);
export const likeComment = (commentId) => api.post(`/forum/comments/${commentId}/like`);
export const unlikeComment = (commentId) => api.delete(`/forum/comments/${commentId}/like`);
