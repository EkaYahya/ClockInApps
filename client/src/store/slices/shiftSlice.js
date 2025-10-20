import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  shifts: [],
  currentShift: null,
  isLoading: false,
  error: null,
};

const shiftSlice = createSlice({
  name: 'shifts',
  initialState,
  reducers: {
    fetchShiftsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchShiftsSuccess: (state, action) => {
      state.isLoading = false;
      state.shifts = action.payload;
      state.error = null;
    },
    fetchShiftsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchShiftStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchShiftSuccess: (state, action) => {
      state.isLoading = false;
      state.currentShift = action.payload;
      state.error = null;
    },
    fetchShiftFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    createShiftStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    createShiftSuccess: (state, action) => {
      state.isLoading = false;
      state.shifts.unshift(action.payload);
      state.error = null;
    },
    createShiftFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updateShiftStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateShiftSuccess: (state, action) => {
      state.isLoading = false;
      const index = state.shifts.findIndex(s => s.id === action.payload.id);
      if (index !== -1) {
        state.shifts[index] = action.payload;
      }
      if (state.currentShift && state.currentShift.id === action.payload.id) {
        state.currentShift = action.payload;
      }
      state.error = null;
    },
    updateShiftFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    deleteShiftStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteShiftSuccess: (state, action) => {
      state.isLoading = false;
      state.shifts = state.shifts.filter(s => s.id !== action.payload);
      if (state.currentShift && state.currentShift.id === action.payload) {
        state.currentShift = null;
      }
      state.error = null;
    },
    deleteShiftFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clearShiftError: (state) => {
      state.error = null;
    },
    clearCurrentShift: (state) => {
      state.currentShift = null;
    },
  },
});

export const {
  fetchShiftsStart,
  fetchShiftsSuccess,
  fetchShiftsFailure,
  fetchShiftStart,
  fetchShiftSuccess,
  fetchShiftFailure,
  createShiftStart,
  createShiftSuccess,
  createShiftFailure,
  updateShiftStart,
  updateShiftSuccess,
  updateShiftFailure,
  deleteShiftStart,
  deleteShiftSuccess,
  deleteShiftFailure,
  clearShiftError,
  clearCurrentShift,
} = shiftSlice.actions;

export default shiftSlice.reducer;