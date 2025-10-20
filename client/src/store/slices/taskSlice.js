import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  tasks: [],
  currentTask: null,
  isLoading: false,
  error: null,
  filters: {
    status: null,
    priority: null,
    assignedId: null,
    createdById: null,
  },
};

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    fetchTasksStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchTasksSuccess: (state, action) => {
      state.isLoading = false;
      state.tasks = action.payload;
      state.error = null;
    },
    fetchTasksFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchTaskStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchTaskSuccess: (state, action) => {
      state.isLoading = false;
      state.currentTask = action.payload;
      state.error = null;
    },
    fetchTaskFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    createTaskStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    createTaskSuccess: (state, action) => {
      state.isLoading = false;
      state.tasks.unshift(action.payload);
      state.error = null;
    },
    createTaskFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updateTaskStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateTaskSuccess: (state, action) => {
      state.isLoading = false;
      const index = state.tasks.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload;
      }
      if (state.currentTask && state.currentTask.id === action.payload.id) {
        state.currentTask = action.payload;
      }
      state.error = null;
    },
    updateTaskFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    deleteTaskStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteTaskSuccess: (state, action) => {
      state.isLoading = false;
      state.tasks = state.tasks.filter(t => t.id !== action.payload);
      if (state.currentTask && state.currentTask.id === action.payload) {
        state.currentTask = null;
      }
      state.error = null;
    },
    deleteTaskFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setTaskFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearTaskFilters: (state) => {
      state.filters = {
        status: null,
        priority: null,
        assignedId: null,
        createdById: null,
      };
    },
    clearTaskError: (state) => {
      state.error = null;
    },
    clearCurrentTask: (state) => {
      state.currentTask = null;
    },
  },
});

export const {
  fetchTasksStart,
  fetchTasksSuccess,
  fetchTasksFailure,
  fetchTaskStart,
  fetchTaskSuccess,
  fetchTaskFailure,
  createTaskStart,
  createTaskSuccess,
  createTaskFailure,
  updateTaskStart,
  updateTaskSuccess,
  updateTaskFailure,
  deleteTaskStart,
  deleteTaskSuccess,
  deleteTaskFailure,
  setTaskFilters,
  clearTaskFilters,
  clearTaskError,
  clearCurrentTask,
} = taskSlice.actions;

export default taskSlice.reducer;