import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  chats: [],
  currentChat: null,
  isLoading: false,
  error: null,
  isTyping: false,
};

const chatSlice = createSlice({
  name: 'chats',
  initialState,
  reducers: {
    fetchChatsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchChatsSuccess: (state, action) => {
      state.isLoading = false;
      state.chats = action.payload;
      state.error = null;
    },
    fetchChatsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchChatStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchChatSuccess: (state, action) => {
      state.isLoading = false;
      state.currentChat = action.payload;
      state.error = null;
    },
    fetchChatFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    createChatStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    createChatSuccess: (state, action) => {
      state.isLoading = false;
      state.chats.unshift(action.payload);
      state.error = null;
    },
    createChatFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    sendMessageStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    sendMessageSuccess: (state, action) => {
      state.isLoading = false;
      if (state.currentChat && state.currentChat.id === action.payload.chatId) {
        state.currentChat.messages.push(action.payload);
      }
      
      // Update the chat in the chats list
      const chatIndex = state.chats.findIndex(c => c.id === action.payload.chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].messages = [action.payload, ...(state.chats[chatIndex].messages || [])];
        // Move chat to top
        const chat = state.chats.splice(chatIndex, 1)[0];
        state.chats.unshift(chat);
      }
      
      state.error = null;
    },
    sendMessageFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    receiveMessage: (state, action) => {
      if (state.currentChat && state.currentChat.id === action.payload.chatId) {
        state.currentChat.messages.push(action.payload);
      }
      
      // Update the chat in the chats list
      const chatIndex = state.chats.findIndex(c => c.id === action.payload.chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].messages = [action.payload, ...(state.chats[chatIndex].messages || [])];
        // Move chat to top
        const chat = state.chats.splice(chatIndex, 1)[0];
        state.chats.unshift(chat);
      }
    },
    addParticipantStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    addParticipantSuccess: (state, action) => {
      state.isLoading = false;
      if (state.currentChat && state.currentChat.id === action.payload.chatId) {
        state.currentChat.participants.push(action.payload.user);
      }
      
      // Update the chat in the chats list
      const chatIndex = state.chats.findIndex(c => c.id === action.payload.chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].participants.push(action.payload.user);
      }
      
      state.error = null;
    },
    addParticipantFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    removeParticipantStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    removeParticipantSuccess: (state, action) => {
      state.isLoading = false;
      if (state.currentChat && state.currentChat.id === action.payload.chatId) {
        state.currentChat.participants = state.currentChat.participants.filter(
          p => p.id !== action.payload.userId
        );
      }
      
      // Update the chat in the chats list
      const chatIndex = state.chats.findIndex(c => c.id === action.payload.chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].participants = state.chats[chatIndex].participants.filter(
          p => p.id !== action.payload.userId
        );
      }
      
      state.error = null;
    },
    removeParticipantFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    deleteChatStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteChatSuccess: (state, action) => {
      state.isLoading = false;
      state.chats = state.chats.filter(c => c.id !== action.payload);
      if (state.currentChat && state.currentChat.id === action.payload) {
        state.currentChat = null;
      }
      state.error = null;
    },
    deleteChatFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setTyping: (state, action) => {
      state.isTyping = action.payload;
    },
    clearChatError: (state) => {
      state.error = null;
    },
    clearCurrentChat: (state) => {
      state.currentChat = null;
    },
  },
});

export const {
  fetchChatsStart,
  fetchChatsSuccess,
  fetchChatsFailure,
  fetchChatStart,
  fetchChatSuccess,
  fetchChatFailure,
  createChatStart,
  createChatSuccess,
  createChatFailure,
  sendMessageStart,
  sendMessageSuccess,
  sendMessageFailure,
  receiveMessage,
  addParticipantStart,
  addParticipantSuccess,
  addParticipantFailure,
  removeParticipantStart,
  removeParticipantSuccess,
  removeParticipantFailure,
  deleteChatStart,
  deleteChatSuccess,
  deleteChatFailure,
  setTyping,
  clearChatError,
  clearCurrentChat,
} = chatSlice.actions;

export default chatSlice.reducer;