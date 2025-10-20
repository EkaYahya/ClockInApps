import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  teams: [],
  currentTeam: null,
  isLoading: false,
  error: null,
};

const teamSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {
    fetchTeamsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchTeamsSuccess: (state, action) => {
      state.isLoading = false;
      state.teams = action.payload;
      state.error = null;
    },
    fetchTeamsFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchTeamStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchTeamSuccess: (state, action) => {
      state.isLoading = false;
      state.currentTeam = action.payload;
      state.error = null;
    },
    fetchTeamFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    createTeamStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    createTeamSuccess: (state, action) => {
      state.isLoading = false;
      state.teams.unshift(action.payload);
      state.error = null;
    },
    createTeamFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updateTeamStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    updateTeamSuccess: (state, action) => {
      state.isLoading = false;
      const index = state.teams.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.teams[index] = action.payload;
      }
      if (state.currentTeam && state.currentTeam.id === action.payload.id) {
        state.currentTeam = action.payload;
      }
      state.error = null;
    },
    updateTeamFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    deleteTeamStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    deleteTeamSuccess: (state, action) => {
      state.isLoading = false;
      state.teams = state.teams.filter(t => t.id !== action.payload);
      if (state.currentTeam && state.currentTeam.id === action.payload) {
        state.currentTeam = null;
      }
      state.error = null;
    },
    deleteTeamFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    addTeamMemberStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    addTeamMemberSuccess: (state, action) => {
      state.isLoading = false;
      if (state.currentTeam && state.currentTeam.id === action.payload.teamId) {
        state.currentTeam.members.push(action.payload.user);
      }
      
      // Update the team in the teams list
      const teamIndex = state.teams.findIndex(t => t.id === action.payload.teamId);
      if (teamIndex !== -1) {
        state.teams[teamIndex].members.push(action.payload.user);
      }
      
      state.error = null;
    },
    addTeamMemberFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    removeTeamMemberStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    removeTeamMemberSuccess: (state, action) => {
      state.isLoading = false;
      if (state.currentTeam && state.currentTeam.id === action.payload.teamId) {
        state.currentTeam.members = state.currentTeam.members.filter(
          m => m.userId !== action.payload.userId
        );
      }
      
      // Update the team in the teams list
      const teamIndex = state.teams.findIndex(t => t.id === action.payload.teamId);
      if (teamIndex !== -1) {
        state.teams[teamIndex].members = state.teams[teamIndex].members.filter(
          m => m.userId !== action.payload.userId
        );
      }
      
      state.error = null;
    },
    removeTeamMemberFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    clearTeamError: (state) => {
      state.error = null;
    },
    clearCurrentTeam: (state) => {
      state.currentTeam = null;
    },
  },
});

export const {
  fetchTeamsStart,
  fetchTeamsSuccess,
  fetchTeamsFailure,
  fetchTeamStart,
  fetchTeamSuccess,
  fetchTeamFailure,
  createTeamStart,
  createTeamSuccess,
  createTeamFailure,
  updateTeamStart,
  updateTeamSuccess,
  updateTeamFailure,
  deleteTeamStart,
  deleteTeamSuccess,
  deleteTeamFailure,
  addTeamMemberStart,
  addTeamMemberSuccess,
  addTeamMemberFailure,
  removeTeamMemberStart,
  removeTeamMemberSuccess,
  removeTeamMemberFailure,
  clearTeamError,
  clearCurrentTeam,
} = teamSlice.actions;

export default teamSlice.reducer;