import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api', // adjust backend port if needed
});

export default api;
