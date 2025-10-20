// Mock data service for frontend without backend

// Mock users
export const mockUsers = [
  {
    id: '1',
    email: 'admin@connectteam.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'ADMIN',
    avatar: null,
  },
  {
    id: '2',
    email: 'manager@connectteam.com',
    firstName: 'Manager',
    lastName: 'User',
    role: 'MANAGER',
    avatar: null,
  },
  {
    id: '3',
    email: 'employee1@connectteam.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'EMPLOYEE',
    avatar: null,
  },
  {
    id: '4',
    email: 'employee2@connectteam.com',
    firstName: 'Jane',
    lastName: 'Smith',
    role: 'EMPLOYEE',
    avatar: null,
  },
  {
    id: '5',
    email: 'employee3@connectteam.com',
    firstName: 'Bob',
    lastName: 'Johnson',
    role: 'EMPLOYEE',
    avatar: null,
  },
];

// Mock teams
export const mockTeams = [
  {
    id: '1',
    name: 'Frontend Team',
    description: 'Frontend development team',
    color: '#3B82F6',
    creatorId: '1',
    members: [
      { id: '2', user: mockUsers[1] },
      { id: '3', user: mockUsers[2] },
      { id: '4', user: mockUsers[3] },
    ],
  },
  {
    id: '2',
    name: 'Backend Team',
    description: 'Backend development team',
    color: '#10B981',
    creatorId: '1',
    members: [
      { id: '2', user: mockUsers[1] },
      { id: '5', user: mockUsers[4] },
    ],
  },
];

// Mock shifts
export const mockShifts = [
  {
    id: '1',
    title: 'Morning Shift',
    description: 'Regular morning shift',
    startTime: new Date(new Date().setDate(new Date().getDate() + 1)).setHours(9, 0, 0, 0),
    endTime: new Date(new Date().setDate(new Date().getDate() + 1)).setHours(17, 0, 0, 0),
    location: 'Office',
    locationLat: 40.7128,
    locationLng: -74.0060,
    color: '#3B82F6',
    creatorId: '2',
    teamId: '1',
    assignedUsers: [mockUsers[2], mockUsers[3]],
  },
  {
    id: '2',
    title: 'Evening Shift',
    description: 'Regular evening shift',
    startTime: new Date(new Date().setDate(new Date().getDate() + 2)).setHours(17, 0, 0, 0),
    endTime: new Date(new Date().setDate(new Date().getDate() + 2)).setHours(1, 0, 0, 0),
    location: 'Remote',
    color: '#10B981',
    creatorId: '2',
    teamId: '2',
    assignedUsers: [mockUsers[4]],
  },
];

// Mock tasks
export const mockTasks = [
  {
    id: '1',
    title: 'Implement user authentication',
    description: 'Add JWT-based authentication to the application',
    status: 'COMPLETED',
    priority: 'HIGH',
    dueDate: new Date(new Date().setDate(new Date().getDate() - 1)),
    creatorId: '2',
    assignedId: '3',
    teamId: '1',
    createdById: '2',
    assignedTo: mockUsers[2],
  },
  {
    id: '2',
    title: 'Design mobile-first UI',
    description: 'Create responsive design optimized for mobile devices',
    status: 'IN_PROGRESS',
    priority: 'MEDIUM',
    dueDate: new Date(new Date().setDate(new Date().getDate() + 3)),
    creatorId: '2',
    assignedId: '4',
    teamId: '1',
    createdById: '2',
    assignedTo: mockUsers[3],
  },
  {
    id: '3',
    title: 'Set up database schema',
    description: 'Create Prisma schema for all data models',
    status: 'COMPLETED',
    priority: 'HIGH',
    dueDate: new Date(new Date().setDate(new Date().getDate() - 2)),
    creatorId: '2',
    assignedId: '5',
    teamId: '2',
    createdById: '2',
    assignedTo: mockUsers[4],
  },
  {
    id: '4',
    title: 'Implement real-time chat',
    description: 'Add chat functionality with Socket.io',
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: new Date(new Date().setDate(new Date().getDate() + 5)),
    creatorId: '2',
    assignedId: '3',
    teamId: '1',
    createdById: '2',
    assignedTo: mockUsers[2],
  },
];

// Mock chats
export const mockChats = [
  {
    id: '1',
    name: null,
    isPrivate: true,
    members: [mockUsers[1], mockUsers[2]],
    messages: [
      {
        id: '1',
        content: 'Welcome to the team!',
        createdAt: new Date(new Date().setHours(new Date().getHours() - 2)),
        authorId: '2',
        author: mockUsers[1],
      },
      {
        id: '2',
        content: 'Thanks! Excited to be here.',
        createdAt: new Date(new Date().setHours(new Date().getHours() - 1)),
        authorId: '3',
        author: mockUsers[2],
      },
    ],
  },
  {
    id: '2',
    name: 'Frontend Team',
    isPrivate: false,
    members: [mockUsers[1], mockUsers[2], mockUsers[3]],
    messages: [
      {
        id: '3',
        content: 'Let\'s discuss the UI design in our next meeting.',
        createdAt: new Date(new Date().setHours(new Date().getHours() - 3)),
        authorId: '2',
        author: mockUsers[1],
      },
      {
        id: '4',
        content: 'I\'ll prepare the mockups.',
        createdAt: new Date(new Date().setHours(new Date().getHours() - 2)),
        authorId: '4',
        author: mockUsers[3],
      },
    ],
  },
];

// Mock knowledge posts
export const mockKnowledgePosts = [
  {
    id: '1',
    title: 'Getting Started with ConnectTeam',
    content: 'This guide will help you get started with using ConnectTeam for workforce management. ConnectTeam is a comprehensive workforce management solution designed to help businesses manage their employees, schedules, tasks, and communication all in one place.\n\nTo get started, simply log in with your credentials and explore the dashboard. From there, you can access all the features available to you based on your role.',
    category: 'Getting Started',
    tags: ['onboarding', 'tutorial', 'guide'],
    createdAt: new Date(new Date().setDate(new Date().getDate() - 5)),
    updatedAt: new Date(new Date().setDate(new Date().getDate() - 5)),
    authorId: '1',
    author: mockUsers[0],
  },
  {
    id: '2',
    title: 'Mobile App Features',
    content: 'ConnectTeam\'s mobile app provides all the features you need to manage your workforce on the go. With our mobile-first design, you can access all the same features as the desktop version, optimized for your mobile device.\n\nKey features include:\n- Clock in/out with location verification\n- View and manage your schedule\n- Communicate with your team\n- Access knowledge base\n- Manage tasks',
    category: 'Mobile',
    tags: ['mobile', 'app', 'features'],
    createdAt: new Date(new Date().setDate(new Date().getDate() - 3)),
    updatedAt: new Date(new Date().setDate(new Date().getDate() - 3)),
    authorId: '1',
    author: mockUsers[0],
  },
  {
    id: '3',
    title: 'Time Clock Best Practices',
    content: 'To ensure accurate time tracking, follow these best practices when using the time clock feature:\n\n1. Always clock in/out at the designated location\n2. Clock in at the beginning of your shift\n3. Clock out at the end of your shift\n4. Add notes for any discrepancies\n5. Review your time entries regularly\n\nFollowing these practices will help ensure accurate payroll processing and compliance with labor regulations.',
    category: 'Time Tracking',
    tags: ['time clock', 'best practices', 'tracking'],
    createdAt: new Date(new Date().setDate(new Date().getDate() - 2)),
    updatedAt: new Date(new Date().setDate(new Date().getDate() - 2)),
    authorId: '2',
    author: mockUsers[1],
  },
];

// Mock categories
export const mockCategories = [
  'Getting Started',
  'Mobile',
  'Time Tracking',
  'Tasks',
  'Chat',
  'Scheduling',
];

// Mock tags
export const mockTags = [
  'onboarding',
  'tutorial',
  'guide',
  'mobile',
  'app',
  'features',
  'time clock',
  'best practices',
  'tracking',
  'tasks',
  'projects',
  'communication',
  'teamwork',
];

// Mock notifications
export const mockNotifications = [
  {
    id: '1',
    title: 'Welcome to ConnectTeam',
    content: 'Your account has been created successfully.',
    type: 'ANNOUNCEMENT',
    read: false,
    createdAt: new Date(new Date().setHours(new Date().getHours() - 24)),
    userId: '3',
  },
  {
    id: '2',
    title: 'New Task Assigned',
    content: 'You have been assigned a new task: Design mobile-first UI',
    type: 'TASK_ASSIGNED',
    read: false,
    createdAt: new Date(new Date().setHours(new Date().getHours() - 2)),
    userId: '4',
  },
  {
    id: '3',
    title: 'Shift Reminder',
    content: 'You have a shift scheduled for tomorrow at 9:00 AM',
    type: 'SHIFT_REMINDER',
    read: false,
    createdAt: new Date(new Date().setHours(new Date().getHours() - 5)),
    userId: '3',
  },
];

// Mock time entries
export const mockTimeEntries = [
  {
    id: '1',
    startTime: new Date(new Date().setDate(new Date().getDate() - 1)).setHours(9, 0, 0, 0),
    endTime: new Date(new Date().setDate(new Date().getDate() - 1)).setHours(17, 0, 0, 0),
    latitude: 40.7128,
    longitude: -74.0060,
    accuracy: 10,
    note: 'Regular work day',
    userId: '3',
    shiftId: '1',
  },
  {
    id: '2',
    startTime: new Date(new Date().setDate(new Date().getDate() - 2)).setHours(9, 0, 0, 0),
    endTime: new Date(new Date().setDate(new Date().getDate() - 2)).setHours(17, 0, 0, 0),
    latitude: 40.7128,
    longitude: -74.0060,
    accuracy: 10,
    note: 'Regular work day',
    userId: '3',
    shiftId: '1',
  },
];

// Mock current time entry
export const mockCurrentTimeEntry = {
  id: '3',
  startTime: new Date(new Date().setHours(new Date().getHours() - 2)),
  endTime: null,
  latitude: 40.7128,
  longitude: -74.0060,
  accuracy: 10,
  note: null,
  userId: '3',
  shiftId: '1',
};

// Helper functions
export const mockAuth = {
  login: async (email, password) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    // Mock password check
    const validPasswords = {
      'admin@connectteam.com': 'admin123',
      'manager@connectteam.com': 'manager123',
      'employee1@connectteam.com': 'employee123',
      'employee2@connectteam.com': 'employee123',
      'employee3@connectteam.com': 'employee123',
    };
    
    if (validPasswords[email] !== password) {
      throw new Error('Invalid credentials');
    }
    
    return {
      user,
      token: 'mock-jwt-token',
    };
  },
  
  register: async (userData) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    const existingUser = mockUsers.find(u => u.email === userData.email);
    if (existingUser) {
      throw new Error('User already exists');
    }
    
    // Create new user
    const newUser = {
      id: (mockUsers.length + 1).toString(),
      ...userData,
    };
    
    return {
      user: newUser,
      token: 'mock-jwt-token',
    };
  },
  
  getCurrentUser: async () => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return mock user
    return mockUsers[0];
  },
};

export const mockAPI = {
  // Tasks API
  tasks: {
    getAll: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockTasks;
    },
    
    create: async (taskData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newTask = {
        id: (mockTasks.length + 1).toString(),
        ...taskData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return newTask;
    },
    
    update: async (id, taskData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const taskIndex = mockTasks.findIndex(t => t.id === id);
      if (taskIndex === -1) {
        throw new Error('Task not found');
      }
      
      const updatedTask = {
        ...mockTasks[taskIndex],
        ...taskData,
        updatedAt: new Date(),
      };
      
      return updatedTask;
    },
    
    delete: async (id) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const taskIndex = mockTasks.findIndex(t => t.id === id);
      if (taskIndex === -1) {
        throw new Error('Task not found');
      }
      
      return { success: true };
    },
  },
  
  // Chats API
  chats: {
    getAll: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockChats;
    },
    
    getById: async (id) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const chat = mockChats.find(c => c.id === id);
      if (!chat) {
        throw new Error('Chat not found');
      }
      
      return chat;
    },
    
    create: async (chatData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newChat = {
        id: (mockChats.length + 1).toString(),
        ...chatData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      return newChat;
    },
    
    sendMessage: async (chatId, messageData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newMessage = {
        id: (mockChats.length + 1).toString(),
        ...messageData,
        createdAt: new Date(),
      };
      
      return newMessage;
    },
    
    delete: async (id) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const chatIndex = mockChats.findIndex(c => c.id === id);
      if (chatIndex === -1) {
        throw new Error('Chat not found');
      }
      
      return { success: true };
    },
  },
  
  // Knowledge API
  knowledge: {
    getAll: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockKnowledgePosts;
    },
    
    getById: async (id) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const post = mockKnowledgePosts.find(p => p.id === id);
      if (!post) {
        throw new Error('Knowledge post not found');
      }
      
      return post;
    },
    
    create: async (postData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newPost = {
        id: (mockKnowledgePosts.length + 1).toString(),
        ...postData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      return newPost;
    },
    
    update: async (id, postData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const postIndex = mockKnowledgePosts.findIndex(p => p.id === id);
      if (postIndex === -1) {
        throw new Error('Knowledge post not found');
      }
      
      const updatedPost = {
        ...mockKnowledgePosts[postIndex],
        ...postData,
        updatedAt: new Date(),
      };
      
      return updatedPost;
    },
    
    delete: async (id) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const postIndex = mockKnowledgePosts.findIndex(p => p.id === id);
      if (postIndex === -1) {
        throw new Error('Knowledge post not found');
      }
      
      return { success: true };
    },
    
    getCategories: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockCategories;
    },
    
    getTags: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockTags;
    },
  },
  
  // Time Entries API
  timeEntries: {
    getAll: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockTimeEntries;
    },
    
    clockIn: async (entryData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockCurrentTimeEntry;
    },
    
    clockOut: async (id, entryData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const updatedEntry = {
        ...mockCurrentTimeEntry,
        endTime: new Date(),
        ...entryData,
      };
      
      return updatedEntry;
    },
  },
  
  // Shifts API
  shifts: {
    getAll: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockShifts;
    },
    
    create: async (shiftData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newShift = {
        id: (mockShifts.length + 1).toString(),
        ...shiftData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      return newShift;
    },
    
    update: async (id, shiftData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const shiftIndex = mockShifts.findIndex(s => s.id === id);
      if (shiftIndex === -1) {
        throw new Error('Shift not found');
      }
      
      const updatedShift = {
        ...mockShifts[shiftIndex],
        ...shiftData,
        updatedAt: new Date(),
      };
      
      return updatedShift;
    },
    
    delete: async (id) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const shiftIndex = mockShifts.findIndex(s => s.id === id);
      if (shiftIndex === -1) {
        throw new Error('Shift not found');
      }
      
      return { success: true };
    },
  },
  
  // Users API
  users: {
    getAll: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockUsers;
    },
    
    create: async (userData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newUser = {
        id: (mockUsers.length + 1).toString(),
        ...userData,
      };
      
      return newUser;
    },
    
    update: async (id, userData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const userIndex = mockUsers.findIndex(u => u.id === id);
      if (userIndex === -1) {
        throw new Error('User not found');
      }
      
      const updatedUser = {
        ...mockUsers[userIndex],
        ...userData,
      };
      
      return updatedUser;
    },
    
    delete: async (id) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const userIndex = mockUsers.findIndex(u => u.id === id);
      if (userIndex === -1) {
        throw new Error('User not found');
      }
      
      return { success: true };
    },
  },
  
  // Teams API
  teams: {
    getAll: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockTeams;
    },
    
    create: async (teamData) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      const newTeam = {
        id: (mockTeams.length + 1).toString(),
        ...teamData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      return newTeam;
    },
  },
};

export default {
  mockUsers,
  mockTeams,
  mockShifts,
  mockTasks,
  mockChats,
  mockKnowledgePosts,
  mockCategories,
  mockTags,
  mockNotifications,
  mockTimeEntries,
  mockCurrentTimeEntry,
  mockAuth,
  mockAPI,
};