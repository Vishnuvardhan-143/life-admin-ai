import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { notificationService } from '../services/notificationService';
import { formatRelativeTime, getCategoryIcon } from '../utils/dateUtils';
import {
  Bell, Check, CheckCheck, Clock, AlertTriangle, Sparkles, Info
} from 'lucide-react';

export default function NotificationsPage() {
  const { addToast } = useUIStore();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      setLoading(true);
      const data = await notificationService.getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkRead(id) {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to mark as read' });
    }
  }

  async function handleMarkAllRead() {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      addToast({ type: 'success', message: 'All marked as read' });
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to mark all' });
    }
  }

  const filtered = filter === 'unread'
    ? notifications.filter(n => !n.is_read)
    : notifications;

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const typeIcons = {
    reminder: <Clock size={16} color="var(--color-warning)" />,
    deadline: <AlertTriangle size={16} color="var(--color-danger)" />,
    insight: <Sparkles size={16} color="var(--color-accent-light)" />,
    system: <Info size={16} color="var(--color-info)" />,
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div>
            <h1>Notifications</h1>
            <p>{unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}</p>
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-secondary" onClick={handleMarkAllRead}>
              <CheckCheck size={16} /> Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="filter-chips" style={{ marginBottom: 'var(--space-4)' }}>
        <button className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}>All</button>
        <button className={`filter-chip ${filter === 'unread' ? 'active' : ''}`}
          onClick={() => setFilter('unread')}>Unread ({unreadCount})</button>
      </div>

      {loading ? (
        <div className="loader"><div className="loader-spinner" /></div>
      ) : filtered.length > 0 ? (
        <div className="tasks-list">
          {filtered.map((n) => (
            <div key={n.id} className={`glass-card`} style={{
              padding: 'var(--space-4)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--space-3)',
              opacity: n.is_read ? 0.6 : 1,
              borderLeft: !n.is_read ? '3px solid var(--color-accent)' : 'none',
            }}>
              <div style={{ marginTop: 2 }}>{typeIcons[n.type] || typeIcons.system}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: n.is_read ? 400 : 600, fontSize: 'var(--text-base)' }}>
                  {n.title}
                </div>
                {n.message && (
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
                    {n.message}
                  </div>
                )}
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                  {formatRelativeTime(n.created_at)}
                </div>
              </div>
              {!n.is_read && (
                <button className="btn btn-ghost btn-sm" onClick={() => handleMarkRead(n.id)} title="Mark read">
                  <Check size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">🔔</div>
          <h3>No notifications</h3>
          <p>You're all caught up! Notifications will appear here for reminders, deadlines, and AI insights.</p>
        </div>
      )}
    </div>
  );
}
