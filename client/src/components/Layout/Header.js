import React from 'react';
import { useSelector } from 'react-redux';
import { BellIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

const Header = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const { unreadCount } = useSelector(state => state.notifications);

  const handleProfileClick = () => {
    navigate('/profile');
  };

  const handleNotificationsClick = () => {
    navigate('/notifications');
  };

  return (
    <header className="mobile-header safe-area-top">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">ConnectTeam</h1>
        
        <div className="flex items-center space-x-3">
          {/* Notifications */}
          <button
            onClick={handleNotificationsClick}
            className="relative p-2 text-white hover:bg-blue-600 rounded-lg transition-colors"
            aria-label="Notifications"
          >
            <BellIcon className="h-6 w-6" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
            )}
          </button>
          
          {/* Profile */}
          <button
            onClick={handleProfileClick}
            className="flex items-center space-x-2 p-1 hover:bg-blue-600 rounded-lg transition-colors"
            aria-label="Profile"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.firstName}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <UserCircleIcon className="h-8 w-8 text-white" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;