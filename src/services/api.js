import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:4000/api'
});

// Adjunta automáticamente x-user-rol y x-user-id si hay sesión activa en localStorage
api.interceptors.request.use((config) => {
  try {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      if (parsedUser?.rol) {
        config.headers['x-user-rol'] = parsedUser.rol;
      }
      const userId = parsedUser?.id || parsedUser?.id_usuario;
      if (userId) {
        config.headers['x-user-id'] = userId;
      }
    }
  } catch (err) {
    console.warn('No se pudo leer el usuario desde localStorage:', err);
  }
  return config;
});

// Función para iniciar sesión
export const loginUser = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Error al iniciar sesión');
  }
};

// Función para registrar usuario
export const registerUser = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Error al registrar usuario');
  }
};

// Función para consultar el historial de compras de un usuario
export const getUserHistory = async (userId) => {
  try {
    const response = await api.get('/users/history', {
      params: { userId },
      headers: { 'x-user-id': userId }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Error al obtener el historial');
  }
};

// Función para consultar registros eliminados / inactivos (solo admin)
export const getDeletedRecords = async (userRol) => {
  try {
    const response = await api.get('/audit/deleted-records', {
      headers: { 'x-user-rol': userRol }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Error al obtener registros de auditoría');
  }
};

export default api;