import api from './api';

export const fetchAdminDashboard = async () => {
  const { data } = await api.get('/admin/dashboard');
  return data;
};

export const fetchAdminPatientDetails = async (patientId) => {
  const { data } = await api.get(`/admin/patients/${patientId}`);
  return data;
};

export const acknowledgeAdminAlert = async (alertId) => {
  const { data } = await api.patch(`/admin/alerts/${alertId}/acknowledge`);
  return data;
};

export const updateAdminSettings = async (settingsPayload) => {
  const { data } = await api.put('/admin/settings', settingsPayload);
  return data;
};
