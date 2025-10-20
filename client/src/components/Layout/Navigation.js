import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  HomeIcon,
  ClockIcon,
  CalendarIcon,
  CheckIcon,
  ChatBubbleLeftRightIcon,
  BookOpenIcon,
  CogIcon,
} from '@heroicons/react/24/outline';

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);

  const navItems = [
    {
      name: 'Home',
      path: '/',
      icon: HomeIcon,
    },
    {
      name: 'Time Clock',
      path: '/time-clock',
      icon: ClockIcon,
    },
    {
      name: 'Schedule',
      path: '/schedule',
      icon: CalendarIcon,
    },
    {
      name: 'Tasks',
      path: '/tasks',
      icon: CheckIcon,
    },
    {
      name: 'Chat',
      path: '/chat',
      icon: ChatBubbleLeftRightIcon,
    },
    {
      name: 'Knowledge',
      path: '/knowledge',
      icon: BookOpenIcon,
    },
  ];

  // Add admin panel for admin/manager users
  if (user?.role === 'ADMIN' || user?.role === 'MANAGER') {
    navItems.push({
      name: 'Admin',
      path: '/admin',
      icon: CogIcon,
    });
  }

  return (
    <nav className="mobile-nav safe-area-bottom">
      <div className="flex justify-around">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`nav-item ${isActive ? 'active' : ''}`}
              aria-label={item.name}
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs mt-1">{item.name}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;