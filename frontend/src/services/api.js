import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const getModelStatus = async () => {
  const response = await api.get('/model/status');
  return response.data;
};

export const submitClaimPrediction = async (data) => {
  const response = await api.post('/predictions', data);
  return response.data;
};

export const getPredictionsHistory = async (params = {}) => {
  const response = await api.get('/predictions', { params });
  return response.data;
};

export const getPredictionDetails = async (id) => {
  const response = await api.get(`/predictions/${id}`);
  return response.data;
};

export const getDashboardSummary = async () => {
  const response = await api.get('/dashboard/summary');
  return response.data;
};

export const getDashboardTrends = async (days = 14) => {
  const response = await api.get('/dashboard/trends', { params: { days } });
  return response.data;
};

export default api;
