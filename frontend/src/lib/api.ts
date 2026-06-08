import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to automatically fetch and apply double-submit CSRF cookie token on modifications
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined' && config.method && ['post', 'put', 'delete'].includes(config.method.toLowerCase())) {
      // Extract csrf-token from cookies
      const match = document.cookie.match(/(^|;)\s*csrf-token\s*=\s*([^;]+)/);
      const csrfToken = match ? decodeURIComponent(match[2]) : null;
      if (csrfToken) {
        config.headers['X-CSRF-Token'] = csrfToken;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
