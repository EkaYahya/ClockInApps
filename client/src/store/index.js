import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import teamReducer from './slices/teamSlice';
import shiftReducer from './slices/shiftSlice';
import taskReducer from './slices/taskSlice';
import timeEntryReducer from './slices/timeEntrySlice';
import chatReducer from './slices/chatSlice';
import notificationReducer from './slices/notificationSlice';
import knowledgeReducer from './slices/knowledgeSlice';
import socketReducer from './slices/socketSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: userReducer,
    teams: teamReducer,
    shifts: shiftReducer,
    tasks: taskReducer,
    timeEntries: timeEntryReducer,
    chats: chatReducer,
    notifications: notificationReducer,
    knowledge: knowledgeReducer,
    socket: socketReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['socket/connect', 'socket/disconnect'],
      },
    }),
});

export default store;