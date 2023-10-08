import { createSlice, nanoid } from '@reduxjs/toolkit';

const loadTasks = () => {
  try {
    const data = localStorage.getItem('tasks');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveTasks = (tasks) => {
  localStorage.setItem('tasks', JSON.stringify(tasks));
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    items: loadTasks(),
    filter: 'all',
    searchQuery: '',
  },
  reducers: {
    addTask: {
      reducer(state, action) {
        state.items.unshift(action.payload);
        saveTasks(state.items);
      },
      prepare({ title, description, priority }) {
        return {
          payload: {
            id: nanoid(),
            title,
            description,
            priority,
            completed: false,
            createdAt: new Date().toISOString(),
          },
        };
      },
    },
    editTask(state, action) {
      const { id, title, description, priority } = action.payload;
      const task = state.items.find((t) => t.id === id);
      if (task) {
        task.title = title;
        task.description = description;
        task.priority = priority;
        saveTasks(state.items);
      }
    },
    deleteTask(state, action) {
      state.items = state.items.filter((t) => t.id !== action.payload);
      saveTasks(state.items);
    },
    toggleComplete(state, action) {
      const task = state.items.find((t) => t.id === action.payload);
      if (task) {
        task.completed = !task.completed;
        saveTasks(state.items);
      }
    },
    moveTask(state, action) {
      const { id, direction } = action.payload;
      const index = state.items.findIndex((t) => t.id === id);
      if (index < 0) return;
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= state.items.length) return;
      const [removed] = state.items.splice(index, 1);
      state.items.splice(newIndex, 0, removed);
      saveTasks(state.items);
    },
    setFilter(state, action) {
      state.filter = action.payload;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
  },
});

export const {
  addTask,
  editTask,
  deleteTask,
  toggleComplete,
  moveTask,
  setFilter,
  setSearchQuery,
} = tasksSlice.actions;

export const selectFilteredTasks = (state) => {
  let tasks = state.tasks.items;
  const { filter, searchQuery } = state.tasks;

  if (filter === 'active') tasks = tasks.filter((t) => !t.completed);
  else if (filter === 'completed') tasks = tasks.filter((t) => t.completed);

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    tasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }

  return tasks;
};

export default tasksSlice.reducer;
