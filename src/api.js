// import axios from 'axios';

// const API = axios.create({
//   baseURL: 'http://localhost:5000/api/companies' // Adjust if needed
// });

// export default API;



// src/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://api.genz.genz24.online/api',
  withCredentials: true, // Important if you're using cookies or auth
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;

