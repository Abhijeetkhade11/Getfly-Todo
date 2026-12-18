import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../components/Toast.jsx';
import TaskItem from '../components/TaskItem.jsx';
import TaskModal from '../components/TaskModal.jsx';
import Modal from '../components/Modal.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import { Alert, Calendar, Check, Clock, List, Plus, Search } from '../icons.jsx';

const VIEWS = [
  { key: 'all', label: 'All', Icon: List },
  { key: 'pending', label: 'Pending', Icon: Clock },
  { key: 'overdue', label: 'Overdue', Icon: Alert },
  { key: 'upcoming', label: 'Upcoming', Icon: Calendar },
  { key: 'completed', label: 'Completed', Icon: Check },
];
const STAT_KEY = { all: 'total', pending: 'pending', overdue: 'overdue', upcoming: 'upcoming', completed: 'completed' };

const EMPTY = {
  all: ['No tasks yet', 'Add your first task to get started.'],
  pending: ['Nothing pending', 'You have finished everything. Nice work.'],
  overdue: ['Nothing overdue', "You're on top of your deadlines."],
  upcoming: ['Nothing due in the next 7 days', 'Tasks with a due date this week show up here.'],
  completed: ['No completed tasks yet', 'Tick a task off and it will appear here.'],
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0, overdue: 0, upcoming: 0 });
  const [view, setView] = useState('all');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('due');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | task
  const [deleting, setDeleting] = useState(null);
  const [freshId, setFreshId] = useState(null);
  const [, tick] = useState(0);
  const firstLoad = useRef(true);

  useEffect(() => { const t = setTimeout(() => setDebouncedQ(q), 250); return () => clearTimeout(t); }, [q]);
  // re-render every minute so "due in 5 minutes" labels stay fresh
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 60000); return () => clearInterval(t); }, []);

  const load = useCallback(async () => {
    try {
      const [t, s] = await Promise.all([
        api.tasks({ status: view, priority, sort, q: debouncedQ }),
        api.stats(),
      ]);
      setTasks(t.tasks); setStats(s); setError('');
    } catch (err) { setError(err.message); }
    setLoading(false); firstLoad.current = false;
  }, [view, priority, sort, debouncedQ]);

  useEffect(() => { load(); }, [load]);

  const saveTask = async (data) => {
    if (editing === 'new') {
      const { task } = await api.createTask(data);
      setFreshId(task._id);
      toast('Task added');
    } else {
      await api.updateTask(editing._id, data);
      toast('Task updated');
    }
    setEditing(null);
    await load();
  };

  const toggle = async (task) => {
    // optimistic tick so the checkbox responds instantly
    setTasks((ts) => ts.map((t) => (t._id === task._id ? { ...t, completed: !t.completed } : t)));
    try {
      await api.toggleTask(task._id);
      toast(task.completed ? 'Task reopened' : 'Task completed');
      setTimeout(load, 350); // let the tick animation play before the list re-sorts
    } catch (err) { toast(err.message, 'err'); load(); }
  };

  const confirmDelete = async () => {
    try {
      await api.deleteTask(deleting._id);
      toast('Task deleted');
    } catch (err) { toast(err.message, 'err'); }
    setDeleting(null);
    load();
  };

  const filtered = view !== 'all' || priority || debouncedQ;

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1 className="page-title">{greeting()}, {user.name.split(' ')[0]}</h1>
          <p className="muted">
            {stats.total === 0 ? 'Your list is empty. Add a task to begin.'
              : stats.pending === 0 ? 'Everything is done. Enjoy the quiet.'
              : `${stats.pending} pending${stats.overdue ? `, ${stats.overdue} overdue` : ''}.`}
          </p>
        </div>
        <div className="hero-right">
          <ProgressRing done={stats.completed} total={stats.total} />
          <button className="btn primary lg" onClick={() => setEditing('new')}><Plus /> New task</button>
        </div>
      </section>

      <div className="tabs" role="tablist" aria-label="Task views">
        {VIEWS.map(({ key, label, Icon }) => (
          <button key={key} role="tab" aria-selected={view === key} className={`tab ${view === key ? 'on' : ''} ${key === 'overdue' && stats.overdue ? 'warn' : ''}`}
            onClick={() => setView(key)}>
            <Icon width={16} height={16} /> {label} <span className="count">{stats[STAT_KEY[key]]}</span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <label className="search">
          <Search width={16} height={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles and descriptions" aria-label="Search tasks" />
        </label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">Any priority</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
          <option value="due">Soonest due</option>
          <option value="priority">Highest priority</option>
          <option value="newest">Recently added</option>
        </select>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}

      {loading ? (
        <ul className="list">{[0, 1, 2].map((i) => <li key={i} className="task skeleton" />)}</ul>
      ) : tasks.length === 0 ? (
        <div className="empty">
          <div className="empty-art"><Check width={28} height={28} strokeWidth={2.5} /></div>
          <h3>{filtered && view === 'all' ? 'No tasks match your search' : EMPTY[view][0]}</h3>
          <p className="muted">{filtered && view === 'all' ? 'Try a different word or clear the filters.' : EMPTY[view][1]}</p>
          {!filtered && <button className="btn primary" onClick={() => setEditing('new')}><Plus /> Add a task</button>}
        </div>
      ) : (
        <ul className="list">
          {tasks.map((t) => (
            <TaskItem key={t._id} task={t} fresh={t._id === freshId} onToggle={toggle} onEdit={setEditing} onDelete={setDeleting} />
          ))}
        </ul>
      )}

      {editing && <TaskModal task={editing === 'new' ? null : editing} onSave={saveTask} onClose={() => setEditing(null)} />}
      {deleting && (
        <Modal title="Delete this task?" onClose={() => setDeleting(null)}>
          <p className="muted">"{deleting.title}" will be removed permanently.</p>
          <div className="modal-actions">
            <button className="btn ghost" onClick={() => setDeleting(null)}>Keep it</button>
            <button className="btn danger" onClick={confirmDelete}>Delete task</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
