import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, RefreshCw, X } from 'lucide-react';
import carePulseLogo from '../assets/carepulse-logo.png';
import { useAuth } from '../context/AuthContext';

export default function AppShellLayout({
  title,
  subtitle,
  navItems,
  alertsRoute,
  activeAlertsCount = 0,
  onRefresh,
  refreshing = false
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="cp-admin-shell">
      {sidebarOpen && (
        <div
          className="cp-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`cp-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="cp-sidebar-brand">
          <img src={carePulseLogo} alt="CarePulse Logo" className="cp-sidebar-logo" />
          <button
            type="button"
            className="cp-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="cp-sidebar-nav" aria-label="Portal Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `cp-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.showAlertBadge && activeAlertsCount > 0 && (
                  <span className="cp-nav-badge">{activeAlertsCount}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="cp-sidebar-footer">
          <button type="button" className="cp-nav-item cp-logout-btn" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="cp-main-area">
        <header className="cp-topbar">
          <div className="cp-topbar-left">
            <button
              type="button"
              className="cp-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="cp-topbar-title">{title}</h1>
              <p className="cp-topbar-subtitle">{subtitle}</p>
            </div>
          </div>

          <div className="cp-topbar-right">
            {onRefresh && (
              <button
                type="button"
                className="cp-btn cp-btn-outline"
                onClick={onRefresh}
                disabled={refreshing}
              >
                <RefreshCw size={16} className={refreshing ? 'cp-spin' : ''} />
                <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
              </button>
            )}

            {alertsRoute && (
              <button
                type="button"
                className="cp-topbar-alert-btn"
                onClick={() => navigate(alertsRoute)}
                aria-label="View Alerts"
              >
                <Bell size={19} />
                {activeAlertsCount > 0 && <span className="cp-dot-badge">{activeAlertsCount}</span>}
              </button>
            )}

            <div className="cp-user-pill">
              <div className="cp-user-avatar">
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="cp-user-meta">
                <strong>{user?.name || 'CarePulse User'}</strong>
                <span>{user?.role?.toUpperCase() || 'USER'}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="cp-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
