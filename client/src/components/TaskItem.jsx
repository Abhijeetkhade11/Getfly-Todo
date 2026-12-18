import { Check, Clock, Edit, Trash } from '../icons.jsx';
import { dueLabel, isOverdue } from '../dates.js';

export default function TaskItem({ task, fresh, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task);
  return (
    <li className={`task p-${task.priority} ${task.completed ? 'is-done' : ''} ${fresh ? 'fresh' : ''}`}>
      <button className="check" onClick={() => onToggle(task)} aria-pressed={task.completed}
        aria-label={task.completed ? `Reopen ${task.title}` : `Mark ${task.title} complete`}>
        <Check width={14} height={14} strokeWidth={3.5} />
      </button>
      <div className="task-body">
        <div className="task-title">{task.title}</div>
        {task.description && <div className="task-desc">{task.description}</div>}
        <div className="task-meta">
          <span className={`badge ${task.priority}`}>{task.priority}</span>
          <span className={`due ${overdue ? 'late' : ''}`}><Clock width={14} height={14} /> {dueLabel(task)}</span>
        </div>
      </div>
      <div className="task-actions">
        <button className="icon-btn" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}><Edit /></button>
        <button className="icon-btn danger" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}><Trash /></button>
      </div>
    </li>
  );
}
