import {
  Activity,
  Bell,
  ClipboardList,
  FileBarChart2,
  LayoutDashboard,
  Settings,
  Stethoscope,
  UserCircle,
  Users
} from 'lucide-react';
import AppShellLayout from '../components/AppShellLayout';

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/patients', label: 'Patients', icon: Users },
  { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/admin/monitoring', label: 'Live Monitoring', icon: Activity },
  { to: '/admin/records', label: 'Health Records', icon: ClipboardList },
  { to: '/admin/alerts', label: 'Alerts & Notifications', icon: Bell, showAlertBadge: true },
  { to: '/admin/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/admin/profile', label: 'Profile', icon: UserCircle },
  { to: '/admin/settings', label: 'Settings', icon: Settings }
];

export default function AdminLayout({ activeAlertsCount = 0, onRefresh, refreshing = false }) {
  return (
    <AppShellLayout
      title="CarePulse Admin Control Center"
      subtitle="Real-time clinical telemetry, staff & patient safety"
      navItems={ADMIN_NAV_ITEMS}
      alertsRoute="/admin/alerts"
      activeAlertsCount={activeAlertsCount}
      onRefresh={onRefresh}
      refreshing={refreshing}
    />
  );
}
