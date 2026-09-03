import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const COLUMNS = [
  { key: 'todo', label: 'To do' },
  { key: 'in-progress', label: 'In progress' },
  { key: 'in-review', label: 'In review' },
  { key: 'done', label: 'Done' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalTask, setModalTask] = useState(undefined); // undefined = closed, null = new
  const [dragTaskId, setDragTaskId] = useState(null);

  const canCreate = user?.role === 'admin' || user?.role === 'manager';

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
    if (canCreate) {
      api
        .get('/users')
        .then((res) => setTeamMembers(res.data.data))
        .catch(() => {});
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async (form) => {
    const payload = { ...form, dueDate: form.dueDate || null, assignee: form.assignee || null };
    if (modalTask?._id) {
      const res = await api.put(`/tasks/${modalTask._id}`, payload);
      setTasks((prev) => prev.map((t) => (t._id === res.data.data._id ? res.data.data : t)));
    } else {
      const res = await api.post('/tasks', payload);
      setTasks((prev) => [res.data.data, ...prev]);
    }
    setModalTask(undefined);
  };

  const moveTask = async (taskId, newStatus) => {
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === newStatus) return;

    // optimistic update
    setTasks((prev) => prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
    } catch (err) {
      loadTasks(); // roll back by re-fetching if it failed
    }
  };

  const canOpenTask = (task) =>
    user?.role !== 'employee' || task.assignee?._id === user._id || task.assignee === user._id;

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="content-header">
          <div>
            <h1>Board</h1>
            <p className="content-subtitle">
              {user?.role === 'employee'
                ? 'Tasks assigned to you'
                : "Everything on your team's plate"}
            </p>
          </div>
          {canCreate && (
            <button className="btn-primary" onClick={() => setModalTask(null)}>
              + New task
            </button>
          )}
        </header>

        {error && <p className="form-error">{error}</p>}

        {loading ? (
          <div className="page-loading">Loading tasks…</div>
        ) : (
          <div className="board">
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.key);
              return (
                <div
                  key={col.key}
                  className="board-column"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => dragTaskId && moveTask(dragTaskId, col.key)}
                >
                  <div className="board-column-header">
                    <span>{col.label}</span>
                    <span className="count-badge">{colTasks.length}</span>
                  </div>
                  <div className="board-column-body">
                    {colTasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        draggable={canOpenTask(task)}
                        onDragStart={() => setDragTaskId(task._id)}
                        onClick={() => canOpenTask(task) && setModalTask(task)}
                      />
                    ))}
                    {colTasks.length === 0 && (
                      <p className="empty-column">Nothing here yet</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {modalTask !== undefined && (
        <TaskModal
          task={modalTask}
          teamMembers={teamMembers}
          statusOnly={user?.role === 'employee'}
          onClose={() => setModalTask(undefined)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
