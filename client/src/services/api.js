import { mockAPI, mockAuth } from './mockDataService';

// Flag to use mock data instead of real API
const USE_MOCK_DATA = true;

// Auth API
export const authAPI = {
  login: async (credentials) => {
    if (USE_MOCK_DATA) {
      return mockAuth.login(credentials.email, credentials.password);
    }
    
    // Real API implementation would go here
    // return fetch('/api/auth/login', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify(credentials),
    // }).then(res => res.json());
  },
  
  register: async (userData) => {
    if (USE_MOCK_DATA) {
      return mockAuth.register(userData);
    }
    
    // Real API implementation would go here
  },
  
  getCurrentUser: async () => {
    if (USE_MOCK_DATA) {
      return mockAuth.getCurrentUser();
    }
    
    // Real API implementation would go here
  },
  
  updateCurrentUser: async (userData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.users.update('1', userData);
    }
    
    // Real API implementation would go here
  },
};

// Tasks API
export const tasksAPI = {
  getAll: async (params = {}) => {
    if (USE_MOCK_DATA) {
      return mockAPI.tasks.getAll();
    }
    
    // Real API implementation would go here
  },
  
  getById: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.tasks.getAll().then(tasks => tasks.find(t => t.id === id));
    }
    
    // Real API implementation would go here
  },
  
  create: async (taskData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.tasks.create(taskData);
    }
    
    // Real API implementation would go here
  },
  
  update: async (id, taskData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.tasks.update(id, taskData);
    }
    
    // Real API implementation would go here
  },
  
  delete: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.tasks.delete(id);
    }
    
    // Real API implementation would go here
  },
};

// Chats API
export const chatsAPI = {
  getAll: async () => {
    if (USE_MOCK_DATA) {
      return mockAPI.chats.getAll();
    }
    
    // Real API implementation would go here
  },
  
  getById: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.chats.getById(id);
    }
    
    // Real API implementation would go here
  },
  
  create: async (chatData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.chats.create(chatData);
    }
    
    // Real API implementation would go here
  },
  
  sendMessage: async (chatId, messageData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.chats.sendMessage(chatId, messageData);
    }
    
    // Real API implementation would go here
  },
  
  delete: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.chats.delete(id);
    }
    
    // Real API implementation would go here
  },
};

// Knowledge API
export const knowledgeAPI = {
  getAll: async (params = {}) => {
    if (USE_MOCK_DATA) {
      return mockAPI.knowledge.getAll();
    }
    
    // Real API implementation would go here
  },
  
  getById: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.knowledge.getById(id);
    }
    
    // Real API implementation would go here
  },
  
  create: async (postData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.knowledge.create(postData);
    }
    
    // Real API implementation would go here
  },
  
  update: async (id, postData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.knowledge.update(id, postData);
    }
    
    // Real API implementation would go here
  },
  
  delete: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.knowledge.delete(id);
    }
    
    // Real API implementation would go here
  },
  
  getCategories: async () => {
    if (USE_MOCK_DATA) {
      return mockAPI.knowledge.getCategories();
    }
    
    // Real API implementation would go here
  },
  
  getTags: async () => {
    if (USE_MOCK_DATA) {
      return mockAPI.knowledge.getTags();
    }
    
    // Real API implementation would go here
  },
};

// Time Entries API
export const timeEntriesAPI = {
  getAll: async () => {
    if (USE_MOCK_DATA) {
      return mockAPI.timeEntries.getAll();
    }
    
    // Real API implementation would go here
  },
  
  clockIn: async (entryData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.timeEntries.clockIn(entryData);
    }
    
    // Real API implementation would go here
  },
  
  clockOut: async (id, entryData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.timeEntries.clockOut(id, entryData);
    }
    
    // Real API implementation would go here
  },
};

// Shifts API
export const shiftsAPI = {
  getAll: async (params = {}) => {
    if (USE_MOCK_DATA) {
      return mockAPI.shifts.getAll();
    }
    
    // Real API implementation would go here
  },
  
  getById: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.shifts.getAll().then(shifts => shifts.find(s => s.id === id));
    }
    
    // Real API implementation would go here
  },
  
  create: async (shiftData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.shifts.create(shiftData);
    }
    
    // Real API implementation would go here
  },
  
  update: async (id, shiftData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.shifts.update(id, shiftData);
    }
    
    // Real API implementation would go here
  },
  
  delete: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.shifts.delete(id);
    }
    
    // Real API implementation would go here
  },
};

// Users API
export const usersAPI = {
  getAll: async () => {
    if (USE_MOCK_DATA) {
      return mockAPI.users.getAll();
    }
    
    // Real API implementation would go here
  },
  
  create: async (userData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.users.create(userData);
    }
    
    // Real API implementation would go here
  },
  
  update: async (id, userData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.users.update(id, userData);
    }
    
    // Real API implementation would go here
  },
  
  delete: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.users.delete(id);
    }
    
    // Real API implementation would go here
  },
};

// Teams API
export const teamsAPI = {
  getAll: async () => {
    if (USE_MOCK_DATA) {
      return mockAPI.teams.getAll();
    }
    
    // Real API implementation would go here
  },
  
  getById: async (id) => {
    if (USE_MOCK_DATA) {
      return mockAPI.teams.getAll().then(teams => teams.find(t => t.id === id));
    }
    
    // Real API implementation would go here
  },
  
  create: async (teamData) => {
    if (USE_MOCK_DATA) {
      return mockAPI.teams.create(teamData);
    }
    
    // Real API implementation would go here
  },
};

// Socket.io (Mock Implementation)
export const socketAPI = {
  connect: () => {
    if (USE_MOCK_DATA) {
      // Mock socket connection
      return {
        on: (event, callback) => {
          // Mock event listener
          console.log(`Socket listening for ${event}`);
        },
        emit: (event, data) => {
          // Mock event emission
          console.log(`Socket emitting ${event}`, data);
        },
        disconnect: () => {
          // Mock disconnection
          console.log('Socket disconnected');
        },
      };
    }
    
    // Real Socket.io implementation would go here
  },
};

export default {
  authAPI,
  tasksAPI,
  chatsAPI,
  knowledgeAPI,
  timeEntriesAPI,
  shiftsAPI,
  usersAPI,
  teamsAPI,
  socketAPI,
};