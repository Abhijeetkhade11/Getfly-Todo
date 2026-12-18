import { useState } from 'react';
import Modal from './Modal.jsx';
import { toInputValue } from '../dates.js';

const PRIORITIES = ['low', 'medium', 'high'];

export default function TaskModal({ task, onSave, onClose }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    dueDate: toInputValue(task?.dueDate),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Give your task a title');
    setBusy(true); setError('');
    try {
      await onSave({ ...form, dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null });
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <label className="field">Title
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={120} autoFocus placeholder="What needs to get done?" />
        </label>
        <label className="field">Description <span className="opt">optional</span>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={2000} placeholder="Add notes or details" />
        </label>
        <div className="row">
          <div className="field">Priority
            <div className="seg" role="radiogroup" aria-label="Priority">
              {PRIORITIES.map((p) => (
                <button type="button" key={p} role="radio" aria-checked={form.priority === p}
                  className={`${p} ${form.priority === p ? 'on' : ''}`} onClick={() => setForm({ ...form, priority: p })}>
                  {p[0].toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <label className="field grow">Due date and time <span className="opt">optional</span>
            <input type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </label>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : task ? 'Save changes' : 'Add task'}</button>
        </div>
      </form>
    </Modal>
  );
}
