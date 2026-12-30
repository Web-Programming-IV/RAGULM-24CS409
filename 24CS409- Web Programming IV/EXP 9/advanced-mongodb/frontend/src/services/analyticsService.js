import api from './api';

export const fetchWardAnalytics = async () => {
  const { data } = await api.get('/analytics/wards');
  return data;
};

export const fetchPaginatedPatients = async ({
  search = '',
  status = '',
  sortBy = 'createdAt',
  sortOrder = 'desc',
  page = 1,
  limit = 4
} = {}) => {
  const { data } = await api.get('/analytics/patients', {
    params: { search, status, sortBy, sortOrder, page, limit }
  });
  return data;
};

export const fetchPatientReadingSummary = async (patientId, { startDate, endDate } = {}) => {
  const { data } = await api.get(`/analytics/readings/${patientId}/summary`, {
    params: { startDate, endDate }
  });
  return data;
};
