import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  timeEntries: [],
  currentTimeEntry: null,
  isLoading: false,
  error: null,
  isClockedIn: false,
};

const timeEntrySlice = createSlice({
  name: 'timeEntries',
  initialState,
  reducers: {
    fetchTimeEntriesStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchTimeEntriesSuccess: (state, action) => {
      state.isLoading = false;
      state.timeEntries = action.payload;
      state.error = null;
    },
    fetchTimeEntriesFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clockInStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    clockInSuccess: (state, action) => {
      state.isLoading = false;
      state.currentTimeEntry = action.payload;
      state.isClockedIn = true;
      state.timeEntries.unshift(action.payload);
      state.error = null;
    },
    clockInFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clockOutStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    clockOutSuccess: (state, action) => {
      state.isLoading = false;
      state.currentTimeEntry = null;
      state.isClockedIn = false;
      const index = state.timeEntries.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.timeEntries[index] = action.payload;
      }
      state.error = null;
    },
    clockOutFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updateTimeEntryStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateTimeEntrySuccess: (state, action) => {
      state.isLoading = false;
      const index = state.timeEntries.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.timeEntries[index] = action.payload;
      }
      if (state.currentTimeEntry && state.currentTimeEntry.id === action.payload.id) {
        state.currentTimeEntry = action.payload;
      }
      state.error = null;
    },
    updateTimeEntryFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    deleteTimeEntryStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteTimeEntrySuccess: (state, action) => {
      state.isLoading = false;
      state.timeEntries = state.timeEntries.filter(t => t.id !== action.payload);
      if (state.currentTimeEntry && state.currentTimeEntry.id === action.payload) {
        state.currentTimeEntry = null;
        state.isClockedIn = false;
      }
      state.error = null;
    },
    deleteTimeEntryFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clearTimeEntryError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchTimeEntriesStart,
  fetchTimeEntriesSuccess,
  fetchTimeEntriesFailure,
  clockInStart,
  clockInSuccess,
  clockInFailure,
  clockOutStart,
  clockOutSuccess,
  clockOutFailure,
  updateTimeEntryStart,
  updateTimeEntrySuccess,
  updateTimeEntryFailure,
  deleteTimeEntryStart,
  deleteTimeEntrySuccess,
  deleteTimeEntryFailure,
  clearTimeEntryError,
} = timeEntrySlice.actions;

export default timeEntrySlice.reducer;