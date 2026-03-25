import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const shortenUrl = async (originalUrl, expiresAt = null) => {
  const response = await api.post('/shorten', { originalUrl, expiresAt });
  return response.data;
};

export const getAnalytics = async (code) => {
  const response = await api.get(`/${code}/analytics`);
  return response.data;
};

export const deleteShortUrl = async (code) => {
  const response = await api.delete(`/${code}`);
  return response.data;
};
