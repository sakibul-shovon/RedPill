import axios from 'axios';
import { getToken } from '../utils/auth';

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const api = axios.create({
  baseURL: API_URL, // Laravel API
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to request if it exists
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    // Ensure headers object exists
    config.headers = config.headers || {};
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
