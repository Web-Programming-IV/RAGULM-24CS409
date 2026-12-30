import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import AdminDashboardPage from './AdminDashboardPage';
import ProfilePage from './ProfilePage';
import {
  AdminAlertsView,
  AdminDoctorsView,
  AdminHealthRecordsView,
  AdminLiveMonitoringView,
  AdminPatientsView,
  AdminReportsView,
  AdminSettingsView
} from './AdminSectionPages';
import {
  acknowledgeAdminAlert,
  fetchAdminDashboard,
  updateAdminSettings
} from '../services/adminService';
import {
  addPatientMedicalHistory,
  createClinicalReport,
  createDoctorRecord,
  createPatientRecord,
  deleteDoctorRecord,
  deletePatientRecord,
  recordHealthReading,
  updateDoctorRecord,
  updatePatientRecord
} from '../services/careService';

export default function AdminWorkspace() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const data = await fetchAdminDashboard();
      setDashboardData(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not load dashboard data. Verify MongoDB is running and seeded.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  const handleAcknowledgeAlert = async (alertId) => {
    try {
      await acknowledgeAdminAlert(alertId);
      await loadDashboard(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to acknowledge alert.');
    }
  };

  const handleSaveSettings = async (settingsPayload) => {
    const res = await updateAdminSettings(settingsPayload);
    setDashboardData((prev) => (prev ? { ...prev, settings: res.settings } : prev));
    return res;
  };

  const handleCreatePatient = async (payload) => {
    await createPatientRecord(payload);
    await loadDashboard(true);
  };

  const handleUpdatePatient = async (id, payload) => {
    await updatePatientRecord(id, payload);
    await loadDashboard(true);
  };

  const handleDeletePatient = async (id) => {
    await deletePatientRecord(id);
    await loadDashboard(true);
  };

  const handleCreateDoctor = async (payload) => {
    await createDoctorRecord(payload);
    await loadDashboard(true);
  };

  const handleUpdateDoctor = async (id, payload) => {
    await updateDoctorRecord(id, payload);
    await loadDashboard(true);
  };

  const handleDeleteDoctor = async (id) => {
    await deleteDoctorRecord(id);
    await loadDashboard(true);
  };

  const handleRecordReading = async (payload) => {
    await recordHealthReading(payload);
    await loadDashboard(true);
  };

  const handleAddMedicalHistory = async (patientId, payload) => {
    await addPatientMedicalHistory(patientId, payload);
    await loadDashboard(true);
  };

  const handleCreateReport = async (payload) => {
    await createClinicalReport(payload);
    await loadDashboard(true);
  };

  const activeAlertsCount = (dashboardData?.alerts || []).filter((a) => !a.acknowledged).length;

  return (
    <Routes>
      <Route
        element={
          <AdminLayout
            activeAlertsCount={activeAlertsCount}
            onRefresh={() => loadDashboard(true)}
            refreshing={refreshing}
          />
        }
      >
        <Route
          path="dashboard"
          element={
            <AdminDashboardPage
              dashboardData={dashboardData}
              loading={loading}
              error={error}
              onAcknowledgeAlert={handleAcknowledgeAlert}
            />
          }
        />
        <Route
          path="patients"
          element={
            <AdminPatientsView
              patients={dashboardData?.patients || []}
              doctors={dashboardData?.doctors || []}
              onCreatePatient={handleCreatePatient}
              onUpdatePatient={handleUpdatePatient}
              onDeletePatient={handleDeletePatient}
            />
          }
        />
        <Route
          path="doctors"
          element={
            <AdminDoctorsView
              doctors={dashboardData?.doctors || []}
              onCreateDoctor={handleCreateDoctor}
              onUpdateDoctor={handleUpdateDoctor}
              onDeleteDoctor={handleDeleteDoctor}
            />
          }
        />
        <Route
          path="monitoring"
          element={
            <AdminLiveMonitoringView
              patients={dashboardData?.patients || []}
              onRecordReading={handleRecordReading}
            />
          }
        />
        <Route
          path="records"
          element={
            <AdminHealthRecordsView
              patients={dashboardData?.patients || []}
              onAddMedicalHistory={handleAddMedicalHistory}
            />
          }
        />
        <Route
          path="alerts"
          element={
            <AdminAlertsView
              alerts={dashboardData?.alerts || []}
              onAcknowledgeAlert={handleAcknowledgeAlert}
            />
          }
        />
        <Route
          path="reports"
          element={
            <AdminReportsView
              reports={dashboardData?.reports || []}
              patients={dashboardData?.patients || []}
              onCreateReport={handleCreateReport}
            />
          }
        />
        <Route path="profile" element={<ProfilePage />} />
        <Route
          path="settings"
          element={
            <AdminSettingsView
              settings={dashboardData?.settings}
              onSaveSettings={handleSaveSettings}
            />
          }
        />
      </Route>
    </Routes>
  );
}
