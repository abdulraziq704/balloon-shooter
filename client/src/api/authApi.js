import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api/auth`
  : '/api/auth';

const api = axios.create({ baseURL: BASE_URL });

export const loginUser = async (username, password) => {
  const { data } = await api.post('/login', { username, password });
  return data;
};

export const registerUser = async (username, password) => {
  const { data } = await api.post('/register', { username, password });
  return data;
};
