import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Handle API errors consistently across all requests
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Network error: server unreachable
    if (!error.response) {
      return Promise.reject(
        new Error('Unable to connect to the server. Please check your internet connection and try again.')
      );
    }

    const { status, data } = error.response;

    if (status === 400) {
      return Promise.reject(
        new Error(data?.message || 'Invalid request. Please check your input and try again.')
      );
    }

    if (status === 500) {
      return Promise.reject(
        new Error(data?.message || 'Server error. Please try again later.')
      );
    }

    return Promise.reject(
      new Error(data?.message || `Request failed (${status}). Please try again.`)
    );
  }
);

export default api;