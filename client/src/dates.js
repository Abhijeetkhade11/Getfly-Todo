const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;

export function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export function isOverdue(task, now = Date.now()) {
  return !task.completed && task.dueDate && new Date(task.dueDate).getTime() < now;
}

// "Overdue by 2 days", "Due in 3 hours", "Due tomorrow at 9:00 AM" ...
export function dueLabel(task, now = Date.now()) {
  if (!task.dueDate) return 'No due date';
  const due = new Date(task.dueDate);
  const diff = due.getTime() - now;
  const abs = Math.abs(diff);
  const time = due.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  if (task.completed) return `Due ${due.toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
  if (diff < 0) {
    if (abs < HOUR) return `Overdue by ${plural(Math.max(1, Math.round(abs / MIN)), 'minute')}`;
    if (abs < DAY) return `Overdue by ${plural(Math.round(abs / HOUR), 'hour')}`;
    return `Overdue by ${plural(Math.round(abs / DAY), 'day')}`;
  }
  if (abs < HOUR) return `Due in ${plural(Math.max(1, Math.round(abs / MIN)), 'minute')}`;
  if (abs < 6 * HOUR) return `Due in ${plural(Math.round(abs / HOUR), 'hour')}`;

  const startOfToday = new Date(now); startOfToday.setHours(0, 0, 0, 0);
  const dayDiff = Math.floor((new Date(due).setHours(0, 0, 0, 0) - startOfToday.getTime()) / DAY);
  if (dayDiff === 0) return `Due today at ${time}`;
  if (dayDiff === 1) return `Due tomorrow at ${time}`;
  if (dayDiff < 7) return `Due ${due.toLocaleDateString([], { weekday: 'long' })} at ${time}`;
  return `Due ${due.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

// ISO string -> value for <input type="datetime-local"> (local time)
export function toInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
