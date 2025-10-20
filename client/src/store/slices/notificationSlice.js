import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    fetchNotificationsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchNotificationsSuccess: (state, action) => {
      state.isLoading = false;
      state.notifications = action.payload;
      state.unreadCount = action.payload.filter(n => !n.isRead).length;
      state.error = null;
    },
    fetchNotificationsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.isRead) {
        state.unreadCount += 1;
      }
    },
    markAsReadStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    markAsReadSuccess: (state, action) => {
      state.isLoading = false;
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.isRead) {
        notification.isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
      state.error = null;
    },
    markAsReadFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    markAllAsReadStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    markAllAsReadSuccess: (state) => {
      state.isLoading = false;
      state.notifications.forEach(notification => {
        notification.isRead = true;
      });
      state.unreadCount = 0;
      state.error = null;
    },
    markAllAsReadFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    deleteNotificationStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteNotificationSuccess: (state, action) => {
      state.isLoading = false;
      const index = state.notifications.findIndex(n => n.id === action.payload);
      if (index !== -1) {
        const notification = state.notifications[index];
        if (!notification.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications.splice(index, 1);
      }
      state.error = null;
    },
    deleteNotificationFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clearAllNotificationsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    clearAllNotificationsSuccess: (state) => {
      state.isLoading = false;
      state.notifications = [];
      state.unreadCount = 0;
      state.error = null;
    },
    clearAllNotificationsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clearNotificationError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchNotificationsStart,
  fetchNotificationsSuccess,
  fetchNotificationsFailure,
  addNotification,
  markAsReadStart,
  markAsReadSuccess,
  markAsReadFailure,
  markAllAsReadStart,
  markAllAsReadSuccess,
  markAllAsReadFailure,
  deleteNotificationStart,
  deleteNotificationSuccess,
  deleteNotificationFailure,
  clearAllNotificationsStart,
  clearAllNotificationsSuccess,
  clearAllNotificationsFailure,
  clearNotificationError,
} = notificationSlice.actions;

export default notificationSlice.reducer;