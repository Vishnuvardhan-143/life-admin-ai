import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { Settings, User, Bell, Shield, Palette, Mail, LogOut, ExternalLink } from 'lucide-react';

export default function SettingsPage() {
  const { profile, signOut, updateProfile } = useAuthStore();
  const { addToast } = useUIStore();

  async function handleToggleTheme() {
    const currentTheme = profile?.preferences?.theme || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    await updateProfile({
      preferences: { ...profile.preferences, theme: newTheme },
    });
    addToast({ type: 'info', message: `Theme: ${newTheme} mode (UI coming soon)` });
  }

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account and preferences</p>
      </div>

      <div className="settings-sections">
        {/* Profile */}
        <div className="settings-section glass-card">
          <h3><User size={20} /> Profile</h3>
          <div className="settings-row">
            <div>
              <div className="settings-label">Name</div>
              <div className="settings-desc">{profile?.full_name || 'Not set'}</div>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-label">Email</div>
              <div className="settings-desc">{profile?.email}</div>
            </div>
            <span className="badge badge-success">Verified</span>
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-label">Timezone</div>
              <div className="settings-desc">{profile?.preferences?.timezone || 'Asia/Kolkata'}</div>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="settings-section glass-card">
          <h3><Palette size={20} /> Appearance</h3>
          <div className="settings-row">
            <div>
              <div className="settings-label">Theme</div>
              <div className="settings-desc">Currently: {profile?.preferences?.theme || 'dark'} mode</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleToggleTheme}>
              Toggle
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="settings-section glass-card">
          <h3><Bell size={20} /> Notifications</h3>
          <div className="settings-row">
            <div>
              <div className="settings-label">Reminder Advance</div>
              <div className="settings-desc">Get reminded {profile?.preferences?.reminder_advance_minutes || 30} minutes before deadlines</div>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-label">Daily Digest</div>
              <div className="settings-desc">Receive a daily summary of pending tasks</div>
            </div>
            <span className="badge badge-warning">Coming soon</span>
          </div>
        </div>

        {/* Connected Accounts */}
        <div className="settings-section glass-card">
          <h3><Mail size={20} /> Connected Accounts</h3>
          <div className="settings-row">
            <div>
              <div className="settings-label">Gmail</div>
              <div className="settings-desc">Connect your Gmail to auto-extract tasks from emails</div>
            </div>
            <button className="btn btn-primary btn-sm">
              Connect <ExternalLink size={12} />
            </button>
          </div>
        </div>

        {/* Privacy & Security */}
        <div className="settings-section glass-card">
          <h3><Shield size={20} /> Privacy & Security</h3>
          <div className="settings-row">
            <div>
              <div className="settings-label">Data Encryption</div>
              <div className="settings-desc">Your data is encrypted at rest and in transit</div>
            </div>
            <span className="badge badge-success">Active</span>
          </div>
          <div className="settings-row">
            <div>
              <div className="settings-label">Data Region</div>
              <div className="settings-desc">Mumbai, India (ap-south-1)</div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="settings-section glass-card" style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}>
          <h3 style={{ color: 'var(--color-danger)' }}><Shield size={20} /> Danger Zone</h3>
          <div className="settings-row">
            <div>
              <div className="settings-label">Sign Out</div>
              <div className="settings-desc">Sign out of your account on this device</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={signOut}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
