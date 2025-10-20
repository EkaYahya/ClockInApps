import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser } from './store/slices/authSlice';
import { initializeSocket } from './store/slices/socketSlice';
import { registerServiceWorker } from './utils/performance';

// Components
import AuthScreen from './components/Auth/AuthScreen';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import LoadingScreen from './components/UI/LoadingScreen';
import Layout from './components/Layout/Layout';

// Pages
import Dashboard from './components/Dashboard/Dashboard';
import Tasks from './components/Tasks/Tasks';
import Chat from './components/Chat/Chat';
import Knowledge from './components/Knowledge/Knowledge';
import TimeClock from './components/TimeClock/TimeClock';
import Schedule from './components/Schedule/Schedule';
import Profile from './components/Profile/Profile';
import AdminPanel from './components/Admin/AdminPanel';

// Containers
import Header from './components/Layout/Header';
import Navigation from './components/Layout/Navigation';
import NotificationContainer from './components/Notifications/NotificationContainer';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading, user } = useSelector(state => state.auth);
  const { socket } = useSelector(state => state.socket);

  // Initialize app
  useEffect(() => {
    // Check for existing token and try to fetch current user
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(fetchCurrentUser());
    }
    
    // Register service worker for PWA
    registerServiceWorker();
  }, [dispatch]);

  // Initialize socket when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user && !socket) {
      dispatch(initializeSocket());
    }
  }, [isAuthenticated, user, socket, dispatch]);

  // Show loading screen while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <Router>
      <div className="mobile-container">
        {isAuthenticated ? (
          <div className="flex flex-col h-screen">
            <Header user={user} />
            <div className="flex-1 overflow-y-auto pb-16">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/knowledge" element={<Knowledge />} />
                <Route path="/time-clock" element={<TimeClock />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/profile" element={<Profile />} />
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute requiredRole={['ADMIN', 'MANAGER']}>
                      <AdminPanel />
                    </ProtectedRoute>
                  } 
                />
                <Route path="/auth" element={<Navigate to="/" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <Navigation />
          </div>
        ) : (
          <Routes>
            <Route path="/auth" element={<AuthScreen />} />
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </Routes>
        )}
        <NotificationContainer />
      </div>
    </Router>
  );
}

export default App;