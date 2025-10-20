import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import socketReducer from './slices/socketSlice';
import notificationReducer from './slices/notificationSlice';
import shiftReducer from './slices/shiftSlice';
import taskReducer from './slices/taskSlice';
import timeEntryReducer from './slices/timeEntrySlice';
import chatReducer from './slices/chatSlice';
import knowledgeReducer from './slices/knowledgeSlice';
import userReducer from './slices/userSlice';
import teamReducer from './slices/teamSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    socket: socketReducer,
    notifications: notificationReducer,
    shifts: shiftReducer,
    tasks: taskReducer,
    timeEntries: timeEntryReducer,
    chats: chatReducer,
    knowledge: knowledgeReducer,
    users: userReducer,
    teams: teamReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export default store;