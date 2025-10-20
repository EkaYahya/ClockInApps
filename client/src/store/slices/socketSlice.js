import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { socketAPI } from '../../services/api';

// Async thunks
export const initializeSocket = createAsyncThunk(
  'socket/initialize',
  async (_, { rejectWithValue }) => {
    try {
      const socket = socketAPI.connect();
      return socket;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  socket: null,
  isConnected: false,
  error: null,
};

const socketSlice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    setSocket: (state, action) => {
      state.socket = action.payload;
      state.isConnected = !!action.payload;
      state.error = null;
    },
    disconnectSocket: (state) => {
      if (state.socket) {
        state.socket.disconnect();
      }
      state.socket = null;
      state.isConnected = false;
      state.error = null;
    },
    setSocketError: (state, action) => {
      state.error = action.payload;
    },
    clearSocketError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setSocket,
  disconnectSocket,
  setSocketError,
  clearSocketError,
} = socketSlice.actions;

export default socketSlice.reducer;