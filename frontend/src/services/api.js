import axios from 'axios';

// API endpoints client wrapper
const api = {
  auth: {
    login: (email, password) => axios.post('/auth/login', { email, password }),
    logout: () => axios.post('/auth/logout'),
    me: () => axios.get('/auth/me'),
  },
  vehicles: {
    getAll: (params) => axios.get('/vehicles', { params }),
    getById: (id) => axios.get(`/vehicles/${id}`),
    create: (data) => axios.post('/vehicles', data),
    update: (id, data) => axios.put(`/vehicles/${id}`, data),
    delete: (id) => axios.delete(`/vehicles/${id}`),
  },
  drivers: {
    getAll: (params) => axios.get('/drivers', { params }),
    getById: (id) => axios.get(`/drivers/${id}`),
    create: (data) => axios.post('/drivers', data),
    update: (id, data) => axios.put(`/drivers/${id}`, data),
    delete: (id) => axios.delete(`/drivers/${id}`),
  },
  trips: {
    getAll: (params) => axios.get('/trips', { params }),
    getById: (id) => axios.get(`/trips/${id}`),
    create: (data) => axios.post('/trips', data),
    update: (id, data) => axios.put(`/trips/${id}`, data),
    dispatch: (id) => axios.patch(`/trips/${id}/dispatch`),
    complete: (id, data) => axios.patch(`/trips/${id}/complete`, data),
    cancel: (id) => axios.patch(`/trips/${id}/cancel`),
  },
  maintenance: {
    getAll: (params) => axios.get('/maintenance', { params }),
    create: (data) => axios.post('/maintenance', data),
    start: (id) => axios.patch(`/maintenance/${id}/start`),
    complete: (id, data) => axios.patch(`/maintenance/${id}/complete`, data),
  },
  fuel: {
    getAll: (params) => axios.get('/fuel', { params }),
    create: (data) => axios.post('/fuel', data),
  },
  expenses: {
    getAll: (params) => axios.get('/expenses', { params }),
    create: (data) => axios.post('/expenses', data),
    update: (id, data) => axios.put(`/expenses/${id}`, data),
    delete: (id) => axios.delete(`/expenses/${id}`),
  },
  dashboard: {
    getKPIs: (params) => axios.get('/dashboard/kpis', { params }),
    getCharts: (params) => axios.get('/dashboard/charts', { params }),
  },
  reports: {
    getAnalytics: (params) => axios.get('/reports/analytics', { params }),
  },
};

export default api;
