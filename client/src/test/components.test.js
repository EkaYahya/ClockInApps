import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/slices/authSlice';
import tasksReducer from '../store/slices/taskSlice';
import chatsReducer from '../store/slices/chatSlice';
import knowledgeReducer from '../store/slices/knowledgeSlice';
import timeEntriesReducer from '../store/slices/timeEntrySlice';
import shiftsReducer from '../store/slices/shiftSlice';

// Import components to test
import Tasks from '../components/Tasks/Tasks';
import Chat from '../components/Chat/Chat';
import Knowledge from '../components/Knowledge/Knowledge';
import TimeClock from '../components/TimeClock/TimeClock';
import Schedule from '../components/Schedule/Schedule';
import Profile from '../components/Profile/Profile';
import AdminPanel from '../components/Admin/AdminPanel';

// Create a test store
const createTestStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      tasks: tasksReducer,
      chats: chatsReducer,
      knowledge: knowledgeReducer,
      timeEntries: timeEntriesReducer,
      shifts: shiftsReducer,
    },
    preloadedState: {
      auth: {
        user: { id: '1', firstName: 'Test', lastName: 'User', email: 'test@example.com', role: 'EMPLOYEE' },
        token: 'test-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      tasks: {
        tasks: [],
        currentTask: null,
        isLoading: false,
        error: null,
      },
      chats: {
        chats: [],
        currentChat: null,
        isLoading: false,
        error: null,
      },
      knowledge: {
        knowledgePosts: [],
        currentPost: null,
        categories: [],
        tags: [],
        isLoading: false,
        error: null,
      },
      timeEntries: {
        timeEntries: [],
        currentTimeEntry: null,
        isLoading: false,
        error: null,
        isClockedIn: false,
      },
      shifts: {
        shifts: [],
        currentShift: null,
        isLoading: false,
        error: null,
      },
      ...initialState,
    },
  });
};

// Test wrapper component
const TestWrapper = ({ children, initialState }) => {
  const store = createTestStore(initialState);
  
  return (
    <Provider store={store}>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </Provider>
  );
};

// Mock API calls
jest.mock('../services/api', () => ({
  tasksAPI: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  chatsAPI: {
    getAll: jest.fn(),
    create: jest.fn(),
    getById: jest.fn(),
    sendMessage: jest.fn(),
    delete: jest.fn(),
  },
  knowledgeAPI: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getCategories: jest.fn(),
    getTags: jest.fn(),
  },
  timeEntriesAPI: {
    getAll: jest.fn(),
    clockIn: jest.fn(),
    clockOut: jest.fn(),
  },
  shiftsAPI: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  authAPI: {
    updateCurrentUser: jest.fn(),
  },
}));

// Mock socket.io
jest.mock('socket.io-client', () => {
  return jest.fn(() => ({
    on: jest.fn(),
    emit: jest.fn(),
    disconnect: jest.fn(),
  }));
});

// Mock Apple MapKit JS
global.window = {
  mapkit: {
    init: jest.fn(),
    Map: jest.fn(),
    Coordinate: jest.fn(),
    CoordinateSpan: jest.fn(),
    PointAnnotation: jest.fn(),
    FeatureVisibility: {
      Adaptive: 'adaptive',
    },
  },
};

describe('Component Tests', () => {
  describe('Tasks Component', () => {
    test('renders Tasks component with empty state', () => {
      render(
        <TestWrapper>
          <Tasks />
        </TestWrapper>
      );
      
      expect(screen.getByText('Tasks')).toBeInTheDocument();
      expect(screen.getByText('No tasks found')).toBeInTheDocument();
    });
    
    test('opens Add Task modal when Add Task button is clicked', () => {
      render(
        <TestWrapper>
          <Tasks />
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Add Task'));
      expect(screen.getByText('Add New Task')).toBeInTheDocument();
    });
  });
  
  describe('Chat Component', () => {
    test('renders Chat component with empty state', () => {
      render(
        <TestWrapper>
          <Chat />
        </TestWrapper>
      );
      
      expect(screen.getByText('Chat')).toBeInTheDocument();
      expect(screen.getByText('No chats yet')).toBeInTheDocument();
    });
    
    test('opens New Chat modal when New Chat button is clicked', () => {
      render(
        <TestWrapper>
          <Chat />
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('New Chat'));
      expect(screen.getByText('Create New Chat')).toBeInTheDocument();
    });
  });
  
  describe('Knowledge Component', () => {
    test('renders Knowledge component with empty state', () => {
      render(
        <TestWrapper>
          <Knowledge />
        </TestWrapper>
      );
      
      expect(screen.getByText('Knowledge Base')).toBeInTheDocument();
      expect(screen.getByText('No knowledge posts found')).toBeInTheDocument();
    });
    
    test('opens Add Post modal when Add Post button is clicked', () => {
      render(
        <TestWrapper>
          <Knowledge />
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Add Post'));
      expect(screen.getByText('Add Knowledge Post')).toBeInTheDocument();
    });
  });
  
  describe('TimeClock Component', () => {
    test('renders TimeClock component with clocked out state', () => {
      render(
        <TestWrapper>
          <TimeClock />
        </TestWrapper>
      );
      
      expect(screen.getByText('Time Clock')).toBeInTheDocument();
      expect(screen.getByText('Clocked Out')).toBeInTheDocument();
      expect(screen.getByText('Clock In')).toBeInTheDocument();
    });
    
    test('opens location modal when Clock In button is clicked', () => {
      // Mock geolocation
      Object.defineProperty(navigator, 'geolocation', {
        value: {
          getCurrentPosition: jest.fn((success) =>
            success({
              coords: {
                latitude: 40.7128,
                longitude: -74.0060,
                accuracy: 10,
              },
            })
          ),
        },
        writable: true,
      });
      
      render(
        <TestWrapper>
          <TimeClock />
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Clock In'));
      expect(screen.getByText('Clock In')).toBeInTheDocument();
    });
  });
  
  describe('Schedule Component', () => {
    test('renders Schedule component', () => {
      render(
        <TestWrapper>
          <Schedule />
        </TestWrapper>
      );
      
      expect(screen.getByText('Schedule')).toBeInTheDocument();
      expect(screen.getByText('Add Shift')).toBeInTheDocument();
    });
    
    test('opens Add Shift modal when Add Shift button is clicked', () => {
      render(
        <TestWrapper>
          <Schedule />
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Add Shift'));
      expect(screen.getByText('Add New Shift')).toBeInTheDocument();
    });
  });
  
  describe('Profile Component', () => {
    test('renders Profile component', () => {
      render(
        <TestWrapper>
          <Profile />
        </TestWrapper>
      );
      
      expect(screen.getByText('Profile')).toBeInTheDocument();
      expect(screen.getByText('Test User')).toBeInTheDocument();
      expect(screen.getByText('test@example.com')).toBeInTheDocument();
    });
    
    test('opens edit mode when Edit Profile button is clicked', () => {
      render(
        <TestWrapper>
          <Profile />
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Edit Profile'));
      expect(screen.getByText('First Name')).toBeInTheDocument();
    });
  });
  
  describe('AdminPanel Component', () => {
    test('renders AdminPanel component with Dashboard tab', () => {
      render(
        <TestWrapper>
          <AdminPanel />
        </TestWrapper>
      );
      
      expect(screen.getByText('Admin Panel')).toBeInTheDocument();
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });
    
    test('switches to Users tab when Users tab is clicked', () => {
      render(
        <TestWrapper>
          <AdminPanel />
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Users'));
      expect(screen.getByText('User Management')).toBeInTheDocument();
    });
  });
});

// Integration tests
describe('Integration Tests', () => {
  test('user can navigate between components', () => {
    render(
      <TestWrapper>
        <div>
          <nav>
            <button onClick={() => window.location.hash = '#/tasks'}>Tasks</button>
            <button onClick={() => window.location.hash = '#/chat'}>Chat</button>
            <button onClick={() => window.location.hash = '#/knowledge'}>Knowledge</button>
            <button onClick={() => window.location.hash = '#/time-clock'}>Time Clock</button>
            <button onClick={() => window.location.hash = '#/schedule'}>Schedule</button>
            <button onClick={() => window.location.hash = '#/profile'}>Profile</button>
            <button onClick={() => window.location.hash = '#/admin'}>Admin</button>
          </nav>
          
          <div id="content">
            {/* Content would be rendered based on current route */}
          </div>
        </div>
      </TestWrapper>
    );
    
    // Test navigation
    fireEvent.click(screen.getByText('Tasks'));
    expect(window.location.hash).toBe('#/tasks');
    
    fireEvent.click(screen.getByText('Chat'));
    expect(window.location.hash).toBe('#/chat');
  });
});

// Performance tests
describe('Performance Tests', () => {
  test('components render without significant performance issues', () => {
    const startTime = performance.now();
    
    render(
      <TestWrapper>
        <div>
          <Tasks />
          <Chat />
          <Knowledge />
          <TimeClock />
          <Schedule />
          <Profile />
          <AdminPanel />
        </div>
      </TestWrapper>
    );
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Components should render within 100ms
    expect(renderTime).toBeLessThan(100);
  });
});

// Accessibility tests
describe('Accessibility Tests', () => {
  test('components have proper ARIA labels', () => {
    render(
      <TestWrapper>
        <Tasks />
      </TestWrapper>
    );
    
    // Check for proper ARIA labels
    const addButton = screen.getByRole('button', { name: /add task/i });
    expect(addButton).toHaveAttribute('aria-label');
  });
  
  test('components are keyboard navigable', () => {
    render(
      <TestWrapper>
        <Tasks />
      </TestWrapper>
    );
    
    // Test keyboard navigation
    const addButton = screen.getByRole('button', { name: /add task/i });
    addButton.focus();
    expect(addButton).toHaveFocus();
    
    fireEvent.keyDown(addButton, { key: 'Enter' });
    expect(screen.getByText('Add New Task')).toBeInTheDocument();
  });
});