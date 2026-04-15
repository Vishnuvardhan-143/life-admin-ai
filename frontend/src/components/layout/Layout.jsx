import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useUIStore } from '../../store/uiStore';
import { Menu, X } from 'lucide-react';

export default function Layout() {
  const { sidebarOpen, sidebarMobileOpen, toggleMobileSidebar } = useUIStore();

  return (
    <div className="app-layout">
      <Sidebar />
      
      {/* Mobile Header */}
      <header className="mobile-header">
        <button className="btn btn-ghost btn-icon" onClick={toggleMobileSidebar}>
          {sidebarMobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <div className="logo-icon" style={{
            width: 28, height: 28, background: 'linear-gradient(135deg, var(--color-accent), #ec4899)',
            borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>⚡</div>
          <span style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>Life Admin AI</span>
        </div>
        <div style={{ width: 36 }} />
      </header>

      {/* Main Content */}
      <main className={`app-content ${!sidebarOpen ? 'sidebar-collapsed' : ''}`}>
        <Outlet />
      </main>

      {/* Toast Container */}
      <ToastContainer />
    </div>
  );
}

function ToastContainer() {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type || 'info'}`}>
          <span style={{ fontSize: 'var(--text-lg)' }}>
            {toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : toast.type === 'warning' ? '⚠️' : 'ℹ️'}
          </span>
          <div style={{ flex: 1 }}>
            {toast.title && <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{toast.title}</div>}
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{toast.message}</div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={() => removeToast(toast.id)} style={{ flexShrink: 0 }}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
