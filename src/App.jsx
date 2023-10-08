import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addTask,
  editTask,
  deleteTask,
  toggleComplete,
  moveTask,
  setFilter,
  setSearchQuery,
  selectFilteredTasks,
} from './store/tasksSlice';
import './App.css';

const PRIORITIES = ['low', 'medium', 'high'];
const PRIORITY_COLORS = { low: '#22c55e', medium: '#eab308', high: '#ef4444' };

function TaskForm({ onSubmit, initial, onCancel }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [priority, setPriority] = useState(initial?.priority || 'medium');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title: title.trim(), description: description.trim(), priority });
    if (!initial) {
      setTitle('');
      setDescription('');
      setPriority('medium');
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Task title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="input"
        required
      />
      <textarea
        placeholder="Description (optional)..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="input textarea"
        rows={2}
      />
      <div className="form-row">
        <div className="priority-select">
          {PRIORITIES.map((p) => (
            <button
              key={p}
              type="button"
              className={`priority-btn ${priority === p ? 'active' : ''}`}
              style={{
                borderColor: priority === p ? PRIORITY_COLORS[p] : 'transparent',
                color: PRIORITY_COLORS[p],
              }}
              onClick={() => setPriority(p)}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="form-actions">
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            {initial ? 'Save' : 'Add Task'}
          </button>
        </div>
      </div>
    </form>
  );
}

function TaskItem({ task }) {
  const dispatch = useDispatch();
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <div className="task-card">
        <TaskForm
          initial={task}
          onSubmit={(data) => {
            dispatch(editTask({ id: task.id, ...data }));
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className={`task-card ${task.completed ? 'completed' : ''}`}>
      <div className="task-header">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => dispatch(toggleComplete(task.id))}
          />
          <span className="checkmark" />
        </label>
        <div className="task-content">
          <h3 className="task-title">{task.title}</h3>
          {task.description && <p className="task-desc">{task.description}</p>}
        </div>
        <span
          className="priority-badge"
          style={{ backgroundColor: PRIORITY_COLORS[task.priority] }}
        >
          {task.priority}
        </span>
      </div>
      <div className="task-footer">
        <span className="task-date">
          {new Date(task.createdAt).toLocaleDateString()}
        </span>
        <div className="task-actions">
          <button
            className="icon-btn"
            title="Move up"
            onClick={() => dispatch(moveTask({ id: task.id, direction: 'up' }))}
          >
            ▲
          </button>
          <button
            className="icon-btn"
            title="Move down"
            onClick={() => dispatch(moveTask({ id: task.id, direction: 'down' }))}
          >
            ▼
          </button>
          <button className="icon-btn" title="Edit" onClick={() => setEditing(true)}>
            ✏️
          </button>
          <button
            className="icon-btn delete"
            title="Delete"
            onClick={() => dispatch(deleteTask(task.id))}
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const tasks = useSelector(selectFilteredTasks);
  const filter = useSelector((s) => s.tasks.filter);
  const searchQuery = useSelector((s) => s.tasks.searchQuery);
  const allTasks = useSelector((s) => s.tasks.items);

  const counts = {
    all: allTasks.length,
    active: allTasks.filter((t) => !t.completed).length,
    completed: allTasks.filter((t) => t.completed).length,
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Task Manager</h1>
        <p className="subtitle">{counts.all} tasks · {counts.active} active · {counts.completed} done</p>
      </header>

      <main className="main">
        <TaskForm
          onSubmit={(data) => dispatch(addTask(data))}
        />

        <div className="controls">
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            className="input search-input"
          />
          <div className="filter-group">
            {['all', 'active', 'completed'].map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => dispatch(setFilter(f))}
              >
                {f} ({counts[f]})
              </button>
            ))}
          </div>
        </div>

        <div className="task-list">
          {tasks.length === 0 ? (
            <div className="empty">
              {searchQuery ? 'No tasks match your search.' : 'No tasks yet. Add one above!'}
            </div>
          ) : (
            tasks.map((task) => <TaskItem key={task.id} task={task} />)
          )}
        </div>
      </main>
    </div>
  );
}
