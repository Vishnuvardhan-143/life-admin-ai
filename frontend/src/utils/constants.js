export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://dpmwlleypjxkooxbygka.supabase.co';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRwbXdsbGV5cGp4a29veGJ5Z2thIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyNTk3MjAsImV4cCI6MjA5MTgzNTcyMH0.x_xnjHvyclIOZuAaIHzjztJgsdwiuLc4ChAiebPegvQ';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/v1';

export const CATEGORIES = [
  { value: 'finance', label: 'Finance', icon: '💰', color: 'var(--color-cat-finance)' },
  { value: 'health', label: 'Health', icon: '🏥', color: 'var(--color-cat-health)' },
  { value: 'work', label: 'Work', icon: '💼', color: 'var(--color-cat-work)' },
  { value: 'personal', label: 'Personal', icon: '🏠', color: 'var(--color-cat-personal)' },
  { value: 'education', label: 'Education', icon: '📚', color: 'var(--color-cat-education)' },
  { value: 'legal', label: 'Legal', icon: '⚖️', color: 'var(--color-cat-legal)' },
];

export const PRIORITIES = [
  { value: 'critical', label: 'Critical', color: 'var(--color-priority-critical)' },
  { value: 'high', label: 'High', color: 'var(--color-priority-high)' },
  { value: 'medium', label: 'Medium', color: 'var(--color-priority-medium)' },
  { value: 'low', label: 'Low', color: 'var(--color-priority-low)' },
];

export const STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'dismissed', label: 'Dismissed' },
  { value: 'overdue', label: 'Overdue' },
];
