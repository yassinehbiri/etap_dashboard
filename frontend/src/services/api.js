import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (username, email, password, role) =>
    api.post('/auth/register', { username, email, password, role }),
  getMe: () => api.get('/auth/me'),
};

// Data API
export const dataAPI = {
  getAllWells: () => api.get('/data/wells'),
  getWellById: (id, days = 30) => api.get(`/data/well/${id}?days=${days}`),
  getProductionTrends: (days = 30) => api.get(`/data/trends?days=${days}`),
  getKPIs: () => api.get('/data/kpis'),
  updateWellData: (data) => api.post('/data/update', data),

};

// Alerts API
export const alertsAPI = {
  getAlerts: () => api.get('/alerts'),
};

export default api;

