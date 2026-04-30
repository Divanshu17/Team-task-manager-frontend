import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return 'No date';
  return format(new Date(date), 'MMM d, yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM d, yyyy h:mm a');
};

export const formatRelative = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const isDueSoon = (date) => {
  if (!date) return false;
  const due = new Date(date);
  const now = new Date();
  const diff = due - now;
  return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000; // within 3 days
};

export const isOverdue = (date, status) => {
  if (!date || status === 'Completed') return false;
  return isPast(new Date(date));
};

export const getDueLabel = (date) => {
  if (!date) return null;
  const d = new Date(date);
  if (isToday(d)) return 'Due today';
  if (isTomorrow(d)) return 'Due tomorrow';
  if (isPast(d)) return 'Overdue';
  return `Due ${format(d, 'MMM d')}`;
};

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const getAvatarColor = (name = '') => {
  const colors = [
    'bg-violet-600',
    'bg-blue-600',
    'bg-green-600',
    'bg-orange-600',
    'bg-pink-600',
    'bg-teal-600',
    'bg-red-600',
    'bg-amber-600',
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
};

export const getStatusColor = (status) => {
  const map = {
    'Todo': 'badge-todo',
    'In Progress': 'badge-progress',
    'Completed': 'badge-completed',
  };
  return map[status] || 'badge-todo';
};

export const getPriorityColor = (priority) => {
  const map = {
    High: 'badge-high',
    Medium: 'badge-medium',
    Low: 'badge-low',
  };
  return map[priority] || 'badge-medium';
};

export const getProjectStatusColor = (status) => {
  const map = {
    Active: 'bg-green-500/10 text-green-400 border border-green-500/20',
    Completed: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
    'On Hold': 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    Archived: 'bg-surface-700 text-surface-400',
  };
  return map[status] || 'bg-surface-800 text-surface-300';
};

export const truncate = (str, n = 50) => {
  if (!str) return '';
  return str.length > n ? str.slice(0, n) + '...' : str;
};

export const getProgressPercent = (tasks = []) => {
  if (!tasks.length) return 0;
  const completed = tasks.filter((t) => t.status === 'Completed').length;
  return Math.round((completed / tasks.length) * 100);
};
