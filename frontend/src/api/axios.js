import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
});

// Adjunta el token JWT (si existe) a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pladdes_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el token expira/es inválido, limpia sesión (el componente decide redirigir)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('pladdes_token');
      localStorage.removeItem('pladdes_user');
    }
    return Promise.reject(err);
  }
);

export default api;
