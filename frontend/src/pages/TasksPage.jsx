import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { taskService } from '../services/taskService';
import { formatDate, getDueUrgency, getCategoryIcon } from '../utils/dateUtils';
import { CATEGORIES, PRIORITIES, STATUSES } from '../utils/constants';
import {
  Plus, Search, Filter, CheckCircle2, Calendar, Trash2,
  MoreVertical, Edit3, X, Clock, ArrowUpDown
} from 'lucide-react';

export default function TasksPage() {
  const { user } = useAuthStore();
  const { addToast } = useUIStore();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    loadTasks();
  }, [statusFilter, categoryFilter]);

  async function loadTasks() {
    try {
      setLoading(true);
      const data = await taskService.getTasks({
        status: statusFilter,
        category: categoryFilter,
        search,
      });
      setTasks(data);
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to load tasks' });
    } finally {
      setLoading(false);
    }
  }

  async function handleComplete(taskId) {
    try {
      await taskService.completeTask(taskId);
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'completed' } : t));
      addToast({ type: 'success', message: 'Task completed! 🎉' });
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to update task' });
    }
  }

  async function handleDelete(taskId) {
    try {
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
      addToast({ type: 'success', message: 'Task deleted' });
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to delete task' });
    }
  }

  async function handleSaveTask(taskData) {
    try {
      if (editingTask) {
        const updated = await taskService.updateTask(editingTask.id, taskData);
        setTasks(prev => prev.map(t => t.id === editingTask.id ? updated : t));
        addToast({ type: 'success', message: 'Task updated' });
      } else {
        const created = await taskService.createTask({ ...taskData, user_id: user.id });
        setTasks(prev => [created, ...prev]);
        addToast({ type: 'success', message: 'Task created! 🎯' });
      }
      setShowModal(false);
      setEditingTask(null);
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to save task' });
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    loadTasks();
  }

  return (
    <div className="page-container animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div>
            <h1>Tasks</h1>
            <p>Manage and track your action items</p>
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => { setEditingTask(null); setShowModal(true); }}>
            <Plus size={18} /> New Task
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="tasks-toolbar">
        <form onSubmit={handleSearch} className="search-input" style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            className="input"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', paddingLeft: 36 }}
          />
        </form>

        {/* Status Filters */}
        <div className="filter-chips">
          {[{ value: 'all', label: 'All' }, ...STATUSES.filter(s => ['pending', 'completed', 'overdue'].includes(s.value))].map((s) => (
            <button
              key={s.value}
              className={`filter-chip ${statusFilter === s.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filters */}
      <div className="filter-chips" style={{ marginBottom: 'var(--space-4)' }}>
        <button
          className={`filter-chip ${categoryFilter === 'all' ? 'active' : ''}`}
          onClick={() => setCategoryFilter('all')}
        >All Categories</button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            className={`filter-chip ${categoryFilter === cat.value ? 'active' : ''}`}
            onClick={() => setCategoryFilter(cat.value)}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      {/* Task List */}
      {loading ? (
        <div className="loader"><div className="loader-spinner" /></div>
      ) : tasks.length > 0 ? (
        <div className="tasks-list">
          {tasks.map((task, i) => (
            <div key={task.id} className={`task-card glass-card ${task.status === 'completed' ? 'completed' : ''}`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <button
                className={`task-checkbox ${task.status === 'completed' ? 'checked' : ''}`}
                onClick={() => task.status !== 'completed' && handleComplete(task.id)}
                title={task.status === 'completed' ? 'Completed' : 'Mark complete'}
              >
                {task.status === 'completed' && <CheckCircle2 size={12} />}
              </button>

              <div className="task-body">
                <div className="task-title">{task.title}</div>
                {task.description && (
                  <div className="task-description">{task.description}</div>
                )}
                <div className="task-meta">
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  <span className={`badge badge-${task.category}`}>
                    {getCategoryIcon(task.category)} {task.category}
                  </span>
                  {task.source_type !== 'manual' && (
                    <span className="badge badge-info" style={{ fontSize: '10px' }}>
                      AI {task.source_type}
                    </span>
                  )}
                  {task.due_date && (
                    <span className={`task-due ${getDueUrgency(task.due_date)}`}>
                      <Calendar size={12} /> {formatDate(task.due_date)}
                    </span>
                  )}
                </div>
              </div>

              <div className="task-actions">
                <button className="btn btn-ghost btn-icon" title="Edit"
                  onClick={() => { setEditingTask(task); setShowModal(true); }}
                >
                  <Edit3 size={14} />
                </button>
                <button className="btn btn-ghost btn-icon" title="Delete"
                  onClick={() => handleDelete(task.id)}
                  style={{ color: 'var(--color-danger)' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>No tasks found</h3>
          <p>{statusFilter !== 'all' ? 'Try changing your filters.' : 'Create your first task to get started!'}</p>
          <button className="btn btn-primary" onClick={() => { setEditingTask(null); setShowModal(true); }}>
            <Plus size={16} /> Create Task
          </button>
        </div>
      )}

      {/* Task Modal */}
      {showModal && (
        <TaskModal
          task={editingTask}
          onSave={handleSaveTask}
          onClose={() => { setShowModal(false); setEditingTask(null); }}
        />
      )}
    </div>
  );
}

function TaskModal({ task, onSave, onClose }) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [category, setCategory] = useState(task?.category || 'personal');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [dueDate, setDueDate] = useState(task?.due_date ? task.due_date.slice(0, 16) : '');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    await onSave({
      title: title.trim(),
      description: description.trim() || null,
      category,
      priority,
      due_date: dueDate ? new Date(dueDate).toISOString() : null,
    });
    setSaving(false);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'New Task'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="input-group">
              <label htmlFor="task-title">Title *</label>
              <input id="task-title" className="input" placeholder="e.g., Pay electricity bill"
                value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
            </div>

            <div className="input-group">
              <label htmlFor="task-desc">Description</label>
              <textarea id="task-desc" className="input" placeholder="Add details..."
                value={description} onChange={(e) => setDescription(e.target.value)}
                rows={3} style={{ resize: 'vertical' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <div className="input-group">
                <label htmlFor="task-category">Category</label>
                <select id="task-category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="task-priority">Priority</label>
                <select id="task-priority" className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  {PRIORITIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="task-due">Due Date</label>
              <input id="task-due" type="datetime-local" className="input"
                value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving || !title.trim()}>
              {saving ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
