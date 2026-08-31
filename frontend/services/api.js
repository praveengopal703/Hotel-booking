import axios from 'axios';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

// ============================================
// REQUEST INTERCEPTOR
// ============================================

api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');

      // Only attach token when one exists
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================
// RESPONSE INTERCEPTOR
// ============================================

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;

    console.error('API ERROR:', {
      url,
      status,
      data: error.response?.data,
      message: error.message,
    });

    if (typeof window !== 'undefined') {

      // 401 Unauthorized
      // Do NOT redirect if this is an authentication endpoint.
      if (
        status === 401 &&
        !url?.includes('/auth/login') &&
        !url?.includes('/auth/register')
      ) {
        console.warn('Authentication expired or invalid.');

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      }

      // 403 Forbidden
      if (status === 403) {
        console.warn('Access denied.');
      }

      // 404 Not Found
      if (status === 404) {
        console.warn('API endpoint not found:', url);
      }

      // 500+ Backend Error
      if (status >= 500) {
        console.error(
          'Spring Boot server error:',
          error.response?.data
        );
      }

      // Network error
      if (!error.response) {
        console.error(
          'Unable to connect to backend:',
          error.message
        );
      }
    }

    return Promise.reject(error);
  }
);

export default api;