import { format, formatDistanceToNow, isToday, isTomorrow, isThisWeek, isPast, differenceInHours } from 'date-fns';

/**
 * Format a date for display
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  
  if (isToday(date)) return `Today, ${format(date, 'h:mm a')}`;
  if (isTomorrow(date)) return `Tomorrow, ${format(date, 'h:mm a')}`;
  if (isThisWeek(date)) return format(date, 'EEEE, h:mm a');
  return format(date, 'MMM d, yyyy');
}

/**
 * Format relative time (e.g., "2 hours ago", "in 3 days")
 */
export function formatRelativeTime(dateStr) {
  if (!dateStr) return '';
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
}

/**
 * Get urgency class for a due date
 */
export function getDueUrgency(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isPast(date)) return 'overdue';
  const hoursLeft = differenceInHours(date, new Date());
  if (hoursLeft <= 24) return 'soon';
  if (hoursLeft <= 72) return 'upcoming';
  return '';
}

/**
 * Get greeting based on time of day
 */
export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Format file size
 */
export function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

/**
 * Get icon for document type
 */
export function getDocIcon(mimeType) {
  if (!mimeType) return '📄';
  if (mimeType.startsWith('image/')) return '🖼️';
  if (mimeType === 'application/pdf') return '📕';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return '📊';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '📈';
  if (mimeType.includes('word') || mimeType.includes('document')) return '📝';
  return '📄';
}

/**
 * Get category icon
 */
export function getCategoryIcon(category) {
  const icons = {
    finance: '💰', health: '🏥', work: '💼',
    personal: '🏠', education: '📚', legal: '⚖️',
    identity: '🪪', medical: '🏥', other: '📦',
  };
  return icons[category] || '📦';
}

/**
 * Truncate text
 */
export function truncate(str, maxLen = 100) {
  if (!str || str.length <= maxLen) return str;
  return str.slice(0, maxLen).trim() + '…';
}
