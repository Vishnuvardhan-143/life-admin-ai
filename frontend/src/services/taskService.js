import { supabase } from './supabaseClient';

/**
 * Task Service — CRUD operations for tasks via Supabase
 */
export const taskService = {
  async getTasks({ status, category, priority, search, sortBy = 'priority_score', sortOrder = 'desc' } = {}) {
    let query = supabase
      .from('tasks')
      .select('*')
      .order(sortBy, { ascending: sortOrder === 'asc' });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }
    if (category && category !== 'all') {
      query = query.eq('category', category);
    }
    if (priority && priority !== 'all') {
      query = query.eq('priority', priority);
    }
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getTask(id) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, task_sources(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async createTask(task) {
    const { data, error } = await supabase
      .from('tasks')
      .insert(task)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateTask(id, updates) {
    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async completeTask(id) {
    return this.updateTask(id, {
      status: 'completed',
      completed_at: new Date().toISOString(),
    });
  },

  async dismissTask(id) {
    return this.updateTask(id, { status: 'dismissed' });
  },

  async deleteTask(id) {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  async getDashboardStats() {
    const { data: tasks, error } = await supabase
      .from('tasks')
      .select('status, priority, category, due_date, created_at, completed_at');
    
    if (error) throw error;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const pending = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
    const completed = tasks.filter(t => t.status === 'completed');
    const overdue = tasks.filter(t => 
      t.due_date && new Date(t.due_date) < now && 
      t.status !== 'completed' && t.status !== 'dismissed'
    );
    const dueToday = pending.filter(t => 
      t.due_date && new Date(t.due_date) >= today && new Date(t.due_date) < tomorrow
    );
    const dueThisWeek = pending.filter(t => 
      t.due_date && new Date(t.due_date) >= today && new Date(t.due_date) < weekEnd
    );

    // Completion rate (last 30 days)
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentTasks = tasks.filter(t => new Date(t.created_at) >= thirtyDaysAgo);
    const recentCompleted = recentTasks.filter(t => t.status === 'completed');
    const completionRate = recentTasks.length > 0 
      ? Math.round((recentCompleted.length / recentTasks.length) * 100) 
      : 0;

    // Category breakdown
    const categoryBreakdown = {};
    pending.forEach(t => {
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + 1;
    });

    return {
      totalPending: pending.length,
      totalCompleted: completed.length,
      totalOverdue: overdue.length,
      dueToday: dueToday.length,
      dueThisWeek: dueThisWeek.length,
      completionRate,
      categoryBreakdown,
      recentTasks: pending
        .sort((a, b) => (b.priority_score || 0) - (a.priority_score || 0))
        .slice(0, 8),
    };
  },
};
