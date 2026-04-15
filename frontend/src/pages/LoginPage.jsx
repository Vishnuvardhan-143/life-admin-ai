import { useAuthStore } from '../store/authStore';
import { Navigate } from 'react-router-dom';
import { Zap, Brain, Shield, Clock } from 'lucide-react';

export default function LoginPage() {
  const { user, signInWithGoogle, loading, error } = useAuthStore();

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="login-page">
      {/* Animated background orbs */}
      <div className="login-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Login Card */}
      <div className="login-card">
        <div className="login-logo">
          <Zap size={28} color="white" />
        </div>

        <h1 className="text-gradient">Life Admin AI</h1>
        <p className="login-subtitle">
          Your AI-powered personal chaos manager. Automatically extract, organize, and prioritize your life.
        </p>

        {error && (
          <div style={{
            padding: 'var(--space-3)', borderRadius: 'var(--radius-md)',
            background: 'var(--color-danger-bg)', color: 'var(--color-danger)',
            fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)',
          }}>
            {error}
          </div>
        )}

        <button
          className="google-btn"
          onClick={signInWithGoogle}
          disabled={loading}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>

        {/* Feature highlights */}
        <div className="login-features">
          <div className="login-feature">
            <div className="feature-icon"><Brain size={14} color="var(--color-accent-light)" /></div>
            <span>AI extracts tasks from your emails automatically</span>
          </div>
          <div className="login-feature">
            <div className="feature-icon"><Clock size={14} color="var(--color-warning)" /></div>
            <span>Never miss a deadline with smart reminders</span>
          </div>
          <div className="login-feature">
            <div className="feature-icon"><Shield size={14} color="var(--color-success)" /></div>
            <span>Your data stays private and encrypted</span>
          </div>
        </div>

        <div className="login-footer">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </div>
      </div>
    </div>
  );
}
