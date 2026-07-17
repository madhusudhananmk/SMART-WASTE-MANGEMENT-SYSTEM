import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE}/auth/refresh`, null, {
            headers: { Authorization: `Bearer ${refreshToken}` },
          });
          localStorage.setItem('access_token', res.data.data.access_token);
          error.config.headers.Authorization = `Bearer ${res.data.data.access_token}`;
          return api(error.config);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      } else {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  getProfile: () => api.get('/auth/me'),
  getUsers: (params) => api.get('/auth/users', { params }),
  register: (data) => api.post('/auth/register', data),
  updateProfile: (data) => api.put('/auth/update-profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const dashboardService = {
  getOverview: () => api.get('/dashboard/overview'),
  getWasteTrend: (days) => api.get('/dashboard/waste-trend', { params: { days } }),
  getFuelConsumption: () => api.get('/dashboard/fuel-consumption'),
  getTruckUtilization: () => api.get('/dashboard/truck-utilization'),
  getCollectionPerformance: () => api.get('/dashboard/collection-performance'),
  getZoneStats: () => api.get('/dashboard/zone-stats'),
  getBinTypeDistribution: () => api.get('/dashboard/bin-type-distribution'),
};

export const binService = {
  list: (params) => api.get('/bins/', { params }),
  get: (id) => api.get(`/bins/${id}`),
  create: (data) => api.post('/bins/', data),
  update: (id, data) => api.put(`/bins/${id}`, data),
  delete: (id) => api.delete(`/bins/${id}`),
  getZones: () => api.get('/bins/zones'),
  getOverflowing: () => api.get('/bins/overflowing'),
  addSensorData: (id, data) => api.post(`/bins/${id}/sensor-data`, data),
  getSensorHistory: (id) => api.get(`/bins/${id}/sensor-history`),
};

export const truckService = {
  list: (params) => api.get('/trucks/', { params }),
  get: (id) => api.get(`/trucks/${id}`),
  create: (data) => api.post('/trucks/', data),
  update: (id, data) => api.put(`/trucks/${id}`, data),
  delete: (id) => api.delete(`/trucks/${id}`),
  getAvailable: () => api.get('/trucks/available'),
};

export const driverService = {
  list: (params) => api.get('/drivers/', { params }),
  get: (id) => api.get(`/drivers/${id}`),
  create: (data) => api.post('/drivers/', data),
  update: (id, data) => api.put(`/drivers/${id}`, data),
  delete: (id) => api.delete(`/drivers/${id}`),
  getAvailable: () => api.get('/drivers/available'),
};

export const routeService = {
  list: (params) => api.get('/routes/', { params }),
  get: (id) => api.get(`/routes/${id}`),
  optimize: (data) => api.post('/routes/optimize', data),
  generateAll: () => api.post('/routes/generate-all'),
  startRoute: (id) => api.put(`/routes/${id}/start`),
  completeRoute: (id) => api.put(`/routes/${id}/complete`),
  collectBin: (routeId, routeBinId, data) => api.put(`/routes/${routeId}/bins/${routeBinId}/collect`, data),
  getTodayRoutes: () => api.get('/routes/today'),
};

export const predictionService = {
  getPrediction: (binId) => api.get(`/predictions/bin/${binId}`),
  generatePrediction: (binId) => api.post(`/predictions/bin/${binId}/generate`),
  generateAll: () => api.post('/predictions/generate-all'),
  getAtRisk: (days) => api.get('/predictions/at-risk', { params: { days } }),
};

export const notificationService = {
  list: (params) => api.get('/notifications/', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export const reportService = {
  getDaily: (date) => api.get('/reports/daily', { params: { date } }),
  getWeekly: () => api.get('/reports/weekly'),
  getMonthly: (month, year) => api.get('/reports/monthly', { params: { month, year } }),
};

export const mapService = {
  getAllData: () => api.get('/map/all-data'),
  getBinLocations: () => api.get('/map/bins'),
  getTruckLocations: () => api.get('/map/trucks'),
};

export default api;
