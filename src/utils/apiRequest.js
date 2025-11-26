// src/utils/apiRequest.js
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api/admin',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response && error?.response?.status === 401) {
      localStorage.removeItem('token'); // clear token
      window.location.href = '/admin'; // redirect if unauthorized
    }
    return Promise.reject(error);
  }
);

export default axiosInstance; // ✅ default export
