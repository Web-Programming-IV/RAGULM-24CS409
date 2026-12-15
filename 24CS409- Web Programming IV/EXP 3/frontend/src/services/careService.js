import api from './api';

// Patients CRUD & Medical History
export const fetchPatientsList = async () => {
  const { data } = await api.get('/patients');
  return data;
};

export const fetchPatientById = async (id) => {
  const { data } = await api.get(`/patients/${id}`);
  return data;
};

export const createPatientRecord = async (payload) => {
  const { data } = await api.post('/patients', payload);
  return data;
};

export const updatePatientRecord = async (id, payload) => {
  const { data } = await api.put(`/patients/${id}`, payload);
  return data;
};

export const deletePatientRecord = async (id) => {
  const { data } = await api.delete(`/patients/${id}`);
  return data;
};

export const addPatientMedicalHistory = async (id, payload) => {
  const { data } = await api.post(`/patients/${id}/medical-history`, payload);
  return data;
};

// Doctors CRUD
export const fetchDoctorsList = async () => {
  const { data } = await api.get('/doctors');
  return data;
};

export const createDoctorRecord = async (payload) => {
  const { data } = await api.post('/doctors', payload);
  return data;
};

export const updateDoctorRecord = async (id, payload) => {
  const { data } = await api.put(`/doctors/${id}`, payload);
  return data;
};

export const deleteDoctorRecord = async (id) => {
  const { data } = await api.delete(`/doctors/${id}`);
  return data;
};

// Monitoring: Readings, Alerts, Reports
export const recordHealthReading = async (payload) => {
  const { data } = await api.post('/monitoring/readings', payload);
  return data;
};

export const acknowledgeMonitoringAlert = async (alertId) => {
  const { data } = await api.patch(`/monitoring/alerts/${alertId}/acknowledge`);
  return data;
};

export const createClinicalReport = async (payload) => {
  const { data } = await api.post('/monitoring/reports', payload);
  return data;
};

export const fetchFilteredReports = async ({ startDate, endDate, patientId } = {}) => {
  const params = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  if (patientId) params.patientId = patientId;
  const { data } = await api.get('/monitoring/reports', { params });
  return data;
};

// Role Portals
export const fetchDoctorDashboard = async () => {
  const { data } = await api.get('/doctor/dashboard');
  return data;
};

export const fetchPatientDashboard = async () => {
  const { data } = await api.get('/patient/dashboard');
  return data;
};

// User Profile
export const updateUserProfile = async (payload) => {
  const { data } = await api.put('/auth/profile', payload);
  return data;
};
