import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Shared Axios instance pointing to our Express backend
const api = axios.create({
  baseURL: API_BASE_URL
});

// Automatically attach JWT token (if logged in) to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Build the GridFS cover image URL served by Express
export const getCoverImageUrl = (coverImageId) => {
  return `${API_BASE_URL}/books/cover/${coverImageId}`;
};

export default api;
