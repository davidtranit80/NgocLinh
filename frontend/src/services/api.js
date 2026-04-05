import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Create Axios instance
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// =======================
// HOTEL SERVICE
// =======================
export const hotelService = {
  getAll: () => apiClient.get('/hotels/'),
  getById: (id) => apiClient.get(`/hotels/${id}/`),
};

// =======================
// ROOM SERVICE
// =======================
export const roomService = {
  getAll: (params = {}) => apiClient.get('/rooms/', { params }),
  getById: (id) => apiClient.get(`/rooms/${id}/`),
  getAvailability: (checkIn, checkOut, roomType = null) =>
    apiClient.get('/rooms/availability/', {
      params: { check_in: checkIn, check_out: checkOut, room_type: roomType },
    }),
  create: (data) => apiClient.post('/rooms/', data),
  update: (id, data) => apiClient.put(`/rooms/${id}/`, data),
  delete: (id) => apiClient.delete(`/rooms/${id}/`),
};

// =======================
// AMENITY SERVICE
// =======================
export const amenityService = {
  getAll: () => apiClient.get('/amenities/'),
};

// =======================
// BOOKING SERVICE
// =======================
export const bookingService = {
  create: (data) => apiClient.post('/bookings/', data),
  getById: (id) => apiClient.get(`/bookings/${id}/`),
  getByEmail: (email) => apiClient.get('/bookings/by_email/', { params: { email } }),
  update: (id, data) => apiClient.put(`/bookings/${id}/`, data),
  partialUpdate: (id, data) => apiClient.patch(`/bookings/${id}/`, data),
  updateStatus: (id, status) => apiClient.put(`/bookings/${id}/update_status/`, { status }),
  delete: (id) => apiClient.delete(`/bookings/${id}/`),
};

// =======================
// GUEST SERVICE
// =======================
export const guestService = {
  register: (data) => apiClient.post('/guests/register/', data),
  getProfile: (email) => apiClient.get('/guests/profile/', { params: { email } }),
  update: (id, data) => apiClient.put(`/guests/${id}/`, data),
};

// =======================
// REVIEW SERVICE
// =======================
export const reviewService = {
  getAll: (params = {}) => apiClient.get('/reviews/', { params }),
  create: (data) => apiClient.post('/reviews/', data),
  approve: (id) => apiClient.post(`/reviews/${id}/approve/`),
  reject: (id) => apiClient.post(`/reviews/${id}/reject/`),
  delete: (id) => apiClient.delete(`/reviews/${id}/`),
};

// =======================
// ROOM SERVICE REQUEST
// =======================
export const roomServiceRequestService = {
  create: (data) => apiClient.post('/room-service-requests/', data),
  getAll: (params = {}) => apiClient.get('/room-service-requests/', { params }),
  getById: (id) => apiClient.get(`/room-service-requests/${id}/`),
  updateStatus: (id, status) => apiClient.put(`/room-service-requests/${id}/update_status/`, { status }),
};

// =======================
// EXCHANGE RATE SERVICE
// =======================
export const exchangeRateService = {
  getAll: () => apiClient.get('/exchange-rates/'),
  update: (id, data) => apiClient.put(`/exchange-rates/${id}/`, data),
};

// =======================
// PRICING RULE SERVICE
// =======================
export const pricingRuleService = {
  getAll: (params = {}) => apiClient.get('/pricing-rules/', { params }),
  create: (data) => apiClient.post('/pricing-rules/', data),
  update: (id, data) => apiClient.put(`/pricing-rules/${id}/`, data),
  delete: (id) => apiClient.delete(`/pricing-rules/${id}/`),
  getActive: () => apiClient.get('/pricing-rules/active/'),
};

// =======================
// NOTIFICATION PREFERENCE SERVICE
// =======================
export const notificationPreferenceService = {
  getByEmail: (email) => apiClient.get('/notification-preferences/by_email/', { params: { email } }),
  updateByEmail: (email, data) => apiClient.put('/notification-preferences/by_email/', { email, ...data }),
};

export default apiClient;
