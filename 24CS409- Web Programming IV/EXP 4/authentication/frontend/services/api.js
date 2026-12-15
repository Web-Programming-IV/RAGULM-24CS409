import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Attach stored JWT automatically to every outgoing API request
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('carepulse_token') ||
      sessionStorage.getItem('carepulse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Clear expired/invalid session tokens automatically on 401 from protected endpoints
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      localStorage.removeItem('carepulse_token');
      localStorage.removeItem('carepulse_user');
      sessionStorage.removeItem('carepulse_token');
      sessionStorage.removeItem('carepulse_user');
    }
    return Promise.reject(error);
  }
);

export default api;
