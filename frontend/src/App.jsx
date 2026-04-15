import { useEffect } from 'react';
import { RouterProvider, useNavigate, useLocation } from 'react-router-dom';
import { router } from './router';
import { useAuthStore } from './store/authStore';

function AuthGate() {
  const { user, loading, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg-primary)',
        gap: 'var(--space-4)',
      }}>
        <div style={{
          width: 56, height: 56,
          background: 'linear-gradient(135deg, var(--color-accent), #ec4899)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '24px', animation: 'pulseGlow 2s ease-in-out infinite',
          boxShadow: 'var(--shadow-glow-lg)',
        }}>⚡</div>
        <div className="loader-spinner" />
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>Loading Life Admin AI...</p>
      </div>
    );
  }

  return <RouterProvider router={router} />;
}

export default function App() {
  return <AuthGate />;
}
