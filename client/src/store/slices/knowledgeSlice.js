import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  knowledgePosts: [],
  currentPost: null,
  categories: [],
  tags: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedCategory: null,
};

const knowledgeSlice = createSlice({
  name: 'knowledge',
  initialState,
  reducers: {
    fetchKnowledgePostsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchKnowledgePostsSuccess: (state, action) => {
      state.isLoading = false;
      state.knowledgePosts = action.payload;
      state.error = null;
    },
    fetchKnowledgePostsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchKnowledgePostStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchKnowledgePostSuccess: (state, action) => {
      state.isLoading = false;
      state.currentPost = action.payload;
      state.error = null;
    },
    fetchKnowledgePostFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    createKnowledgePostStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    createKnowledgePostSuccess: (state, action) => {
      state.isLoading = false;
      state.knowledgePosts.unshift(action.payload);
      state.error = null;
    },
    createKnowledgePostFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updateKnowledgePostStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateKnowledgePostSuccess: (state, action) => {
      state.isLoading = false;
      const index = state.knowledgePosts.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.knowledgePosts[index] = action.payload;
      }
      if (state.currentPost && state.currentPost.id === action.payload.id) {
        state.currentPost = action.payload;
      }
      state.error = null;
    },
    updateKnowledgePostFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    deleteKnowledgePostStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteKnowledgePostSuccess: (state, action) => {
      state.isLoading = false;
      state.knowledgePosts = state.knowledgePosts.filter(p => p.id !== action.payload);
      if (state.currentPost && state.currentPost.id === action.payload) {
        state.currentPost = null;
      }
      state.error = null;
    },
    deleteKnowledgePostFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchCategoriesStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchCategoriesSuccess: (state, action) => {
      state.isLoading = false;
      state.categories = action.payload;
      state.error = null;
    },
    fetchCategoriesFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchTagsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchTagsSuccess: (state, action) => {
      state.isLoading = false;
      state.tags = action.payload;
      state.error = null;
    },
    fetchTagsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    clearKnowledgeError: (state) => {
      state.error = null;
    },
    clearCurrentPost: (state) => {
      state.currentPost = null;
    },
  },
});

export const {
  fetchKnowledgePostsStart,
  fetchKnowledgePostsSuccess,
  fetchKnowledgePostsFailure,
  fetchKnowledgePostStart,
  fetchKnowledgePostSuccess,
  fetchKnowledgePostFailure,
  createKnowledgePostStart,
  createKnowledgePostSuccess,
  createKnowledgePostFailure,
  updateKnowledgePostStart,
  updateKnowledgePostSuccess,
  updateKnowledgePostFailure,
  deleteKnowledgePostStart,
  deleteKnowledgePostSuccess,
  deleteKnowledgePostFailure,
  fetchCategoriesStart,
  fetchCategoriesSuccess,
  fetchCategoriesFailure,
  fetchTagsStart,
  fetchTagsSuccess,
  fetchTagsFailure,
  setSearchQuery,
  setSelectedCategory,
  clearKnowledgeError,
  clearCurrentPost,
} = knowledgeSlice.actions;

export default knowledgeSlice.reducer;