import axios from 'axios';

// In production, frontend and backend are served from same origin
// In development, use VITE_API_URL or localhost:8000
const API_BASE_URL = import.meta.env.VITE_API_URL ||
                     (import.meta.env.PROD ? '' : 'http://localhost:8000');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // For session cookies
});

// Prayer Endpoints
export const prayerAPI = {
  getStats: async () => {
    const response = await api.get('/prayer/stats');
    return response.data;
  },

  getPublicRequest: async (shortCode) => {
    const response = await api.get(`/prayer/${shortCode}`);
    return response.data;
  }
};

// Warrior Endpoints
export const warriorAPI = {
  createProfile: async (burdenAreas) => {
    const response = await api.post('/warrior/profile', { burden_areas: burdenAreas });
    return response.data;
  },

  getFeed: async ({ warriorId, sessionId, burdenAreas, limit = 10 }) => {
    const response = await api.post('/warrior/feed', {
      warrior_id: warriorId,
      session_id: sessionId,
      burden_areas: burdenAreas,
      limit
    });
    return response.data;
  },

  logPrayer: async ({ requestId, warriorId, sessionId }) => {
    const response = await api.post('/warrior/pray', {
      request_id: requestId,
      warrior_id: warriorId,
      session_id: sessionId
    });
    return response.data;
  },

  sendEncouragement: async ({ requestId, warriorId, warriorName, message }) => {
    const response = await api.post('/warrior/encouragement', {
      request_id: requestId,
      warrior_id: warriorId,
      warrior_name: warriorName,
      message
    });
    return response.data;
  }
};

// Seeker Endpoints
export const seekerAPI = {
  generateRequest: async (requestData) => {
    const response = await api.post('/seeker/generate', requestData);
    return response.data;
  },

  submitRequest: async (generatedData) => {
    const response = await api.post('/seeker/submit', generatedData);
    return response.data;
  }
};

// Auth Endpoints
export const authAPI = {
  getSession: async () => {
    const response = await api.get('/auth/session');
    return response.data;
  },

  createUser: async (userData) => {
    const response = await api.post('/auth/users', userData);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  }
};

export default api;
