import axios from 'axios';

// In production set VITE_API_URL to the backend origin (e.g. https://api.example.com).
// In development it falls back to '/api', which the Vite dev proxy forwards to :5000.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err.response?.data?.message ||
      err.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(msg));
  }
);

export default api;