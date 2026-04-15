import { NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import {
  LayoutDashboard, CheckSquare, FileText, Bell, Settings,
  LogOut, ChevronLeft, ChevronRight, Zap, Mail
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { path: '/documents', icon: FileText, label: 'Documents' },
  { path: '/notifications', icon: Bell, label: 'Notifications' },
];

const bottomItems = [
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { profile, signOut } = useAuthStore();
  const { sidebarOpen, toggleSidebar, sidebarMobileOpen, closeMobileSidebar } = useUIStore();
  const location = useLocation();

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarMobileOpen && (
        <div className="sidebar-backdrop" onClick={closeMobileSidebar}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 39, display: 'none',
          }}
        />
      )}

      <aside className={`sidebar ${!sidebarOpen ? 'collapsed' : ''} ${sidebarMobileOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Zap size={20} color="white" />
          </div>
          {sidebarOpen && (
            <div>
              <h2>Life Admin AI</h2>
              <div className="logo-subtitle">Personal Chaos Manager</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">{sidebarOpen ? 'Main Menu' : ''}</div>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={closeMobileSidebar}
              title={item.label}
            >
              <item.icon size={20} className="nav-icon" />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}

          <div style={{ flex: 1 }} />

          <div className="sidebar-section-label">{sidebarOpen ? 'Settings' : ''}</div>
          {bottomItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={closeMobileSidebar}
              title={item.label}
            >
              <item.icon size={20} className="nav-icon" />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer — User Info */}
        <div className="sidebar-footer">
          {profile && (
            <div className="sidebar-user">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="user-avatar" referrerPolicy="no-referrer" />
              ) : (
                <div className="user-avatar" style={{
                  background: 'var(--color-accent)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700, fontSize: 'var(--text-sm)',
                }}>
                  {(profile.full_name || profile.email || '?')[0].toUpperCase()}
                </div>
              )}
              {sidebarOpen && (
                <div className="user-info">
                  <div className="user-name">{profile.full_name || 'User'}</div>
                  <div className="user-email">{profile.email}</div>
                </div>
              )}
              {sidebarOpen && (
                <button
                  className="btn btn-ghost btn-icon"
                  onClick={signOut}
                  title="Sign Out"
                  style={{ marginLeft: 'auto', flexShrink: 0 }}
                >
                  <LogOut size={16} />
                </button>
              )}
            </div>
          )}

          {/* Collapse toggle */}
          <button
            className="btn btn-ghost"
            onClick={toggleSidebar}
            style={{ width: '100%', marginTop: 'var(--space-2)', justifyContent: sidebarOpen ? 'flex-end' : 'center' }}
          >
            {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            {sidebarOpen && <span style={{ fontSize: 'var(--text-xs)' }}>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
