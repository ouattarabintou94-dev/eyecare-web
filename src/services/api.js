import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Ajouter le token automatiquement à chaque requête
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);

// Patients
export const getPatients = () => API.get('/patients');
export const getPatient = (id) => API.get(`/patients/${id}`);
export const addPatient = (data) => API.post('/patients', data);

// Dépistages
export const getScreenings = () => API.get('/screenings');

// Symptômes
export const addSymptoms = (data) => API.post('/symptoms', data);
export const getSymptoms = (patientId) => API.get(`/symptoms/${patientId}`);

// Alertes
export const getAlerts = () => API.get('/alerts');
export const markAlertRead = (id) => API.put(`/alerts/${id}/read`);

// Rendez-vous
export const getAppointments = () => API.get('/appointments');
export const addAppointment = (data) => API.post('/appointments', data);
export const updateAppointment = (id, data) => API.put(`/appointments/${id}`, data);