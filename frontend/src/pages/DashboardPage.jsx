import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { taskService } from '../services/taskService';
import { getGreeting, formatDate, getDueUrgency, getCategoryIcon } from '../utils/dateUtils';
import { CATEGORIES } from '../utils/constants';
import {
  CheckCircle2, Clock, AlertTriangle, TrendingUp,
  Sparkles, Calendar, ArrowRight, Zap, Target, BarChart3
} from 'lucide-react';

export default function DashboardPage() {
  const { profile } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const data = await taskService.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  }

  const firstName = profile?.full_name?.split(' ')[0] || 'there';

  if (loading) {
    return (
      <div className="page-container">
        <div className="loader"><div className="loader-spinner" /><span className="loader-text">Loading your day...</span></div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      {/* Daily Greeting */}
      <div className="daily-greeting glass-card animate-fade-in-up">
        <h2>
          {getGreeting()}, <span className="text-gradient">{firstName}</span> 👋
        </h2>
        <div className="greeting-summary">
          <div className="greeting-stat">
            <Target size={16} color="var(--color-accent-light)" />
            <span className="count">{stats?.dueToday || 0}</span> tasks due today
          </div>
          <div className="greeting-stat">
            <AlertTriangle size={16} color="var(--color-warning)" />
            <span className="count">{stats?.totalOverdue || 0}</span> overdue
          </div>
          <div className="greeting-stat">
            <TrendingUp size={16} color="var(--color-success)" />
            <span className="count">{stats?.completionRate || 0}%</span> completion rate
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid animate-fade-in-up stagger-1">
        <div className="stat-card glass-card hover-lift">
          <div className="stat-icon" style={{ background: 'var(--color-accent-subtle)', color: 'var(--color-accent-light)' }}>
            <Clock size={20} />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-accent-light)' }}>
            {stats?.totalPending || 0}
          </div>
          <div className="stat-label">Pending Tasks</div>
        </div>

        <div className="stat-card glass-card hover-lift">
          <div className="stat-icon" style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)' }}>
            <CheckCircle2 size={20} />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-success)' }}>
            {stats?.totalCompleted || 0}
          </div>
          <div className="stat-label">Completed</div>
        </div>

        <div className="stat-card glass-card hover-lift">
          <div className="stat-icon" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
            <AlertTriangle size={20} />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-danger)' }}>
            {stats?.totalOverdue || 0}
          </div>
          <div className="stat-label">Overdue</div>
        </div>

        <div className="stat-card glass-card hover-lift">
          <div className="stat-icon" style={{ background: 'var(--color-info-bg)', color: 'var(--color-info)' }}>
            <BarChart3 size={20} />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-info)' }}>
            {stats?.completionRate || 0}%
          </div>
          <div className="stat-label">Completion Rate</div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Priority Tasks */}
        <div className="section-card glass-card animate-fade-in-up stagger-2">
          <div className="section-header">
            <h3 className="section-title">
              <Zap size={18} className="icon" /> Priority Tasks
            </h3>
            <a href="/tasks" className="btn btn-ghost btn-sm">
              View all <ArrowRight size={14} />
            </a>
          </div>

          {stats?.recentTasks?.length > 0 ? (
            <div className="tasks-list">
              {stats.recentTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="task-card glass-card" style={{ marginBottom: 'var(--space-2)' }}>
                  <div className={`task-checkbox ${task.status === 'completed' ? 'checked' : ''}`}>
                    {task.status === 'completed' && <CheckCircle2 size={12} />}
                  </div>
                  <div className="task-body">
                    <div className="task-title">{task.title}</div>
                    <div className="task-meta">
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                      <span className={`badge badge-${task.category}`}>
                        {getCategoryIcon(task.category)} {task.category}
                      </span>
                      {task.due_date && (
                        <span className={`task-due ${getDueUrgency(task.due_date)}`}>
                          <Calendar size={12} /> {formatDate(task.due_date)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: 'var(--space-8) var(--space-4)' }}>
              <div className="empty-icon" style={{ width: 56, height: 56 }}>🎯</div>
              <h3 style={{ fontSize: 'var(--text-base)' }}>No tasks yet</h3>
              <p style={{ fontSize: 'var(--text-sm)' }}>Create your first task or connect your email to start extracting tasks automatically.</p>
            </div>
          )}
        </div>

        {/* AI Insights */}
        <div className="insights-panel glass-card animate-fade-in-up stagger-3">
          <div className="section-header">
            <h3 className="section-title">
              <Sparkles size={18} className="icon" /> AI Insights
            </h3>
          </div>

          <div className="insight-item">
            <span className="insight-icon">🧠</span>
            <div className="insight-text">
              {stats?.totalPending > 0 ? (
                <>You have <strong>{stats.totalPending} pending tasks</strong>. 
                {stats.totalOverdue > 0 
                  ? <> <strong style={{ color: 'var(--color-danger)' }}>{stats.totalOverdue} are overdue</strong> — consider addressing those first.</>
                  : <> You're on track! Focus on high-priority items today.</>
                }</>
              ) : (
                <>Welcome to Life Admin AI! Start by creating tasks or connecting your Gmail to auto-extract action items.</>
              )}
            </div>
          </div>

          <div className="insight-item">
            <span className="insight-icon">📊</span>
            <div className="insight-text">
              {stats?.completionRate > 70 
                ? <>Great job! Your <strong>{stats.completionRate}% completion rate</strong> is excellent. Keep it up!</>
                : stats?.completionRate > 40
                ? <>Your completion rate is <strong>{stats?.completionRate || 0}%</strong>. Try tackling 2-3 small tasks to build momentum.</>
                : <>Start completing tasks to build your productivity streak!</>
              }
            </div>
          </div>

          {stats?.categoryBreakdown && Object.keys(stats.categoryBreakdown).length > 0 && (
            <div className="insight-item">
              <span className="insight-icon">📂</span>
              <div className="insight-text">
                Top categories: {Object.entries(stats.categoryBreakdown)
                  .sort(([,a], [,b]) => b - a)
                  .slice(0, 3)
                  .map(([cat, count]) => (
                    <span key={cat}><strong>{getCategoryIcon(cat)} {cat}</strong> ({count}) </span>
                  ))
                }
              </div>
            </div>
          )}

          <div className="insight-item">
            <span className="insight-icon">💡</span>
            <div className="insight-text">
              <strong>Tip:</strong> Upload documents like bills, receipts, or ID cards to automatically extract deadlines and important dates.
            </div>
          </div>
        </div>

        {/* Upcoming This Week */}
        <div className="section-card glass-card full-width animate-fade-in-up stagger-4">
          <div className="section-header">
            <h3 className="section-title">
              <Calendar size={18} className="icon" /> This Week
            </h3>
            <span className="badge badge-info">{stats?.dueThisWeek || 0} upcoming</span>
          </div>
          {stats?.dueThisWeek > 0 ? (
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
              You have {stats.dueThisWeek} tasks due this week. Head to the Tasks page to manage them.
            </p>
          ) : (
            <p style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>
              No upcoming deadlines this week. Great time to plan ahead! 🎯
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
