import React from 'react';
import { useSelector } from 'react-redux';
import { XMarkIcon } from '@heroicons/react/24/outline';

const NotificationContainer = () => {
  const { notifications } = useSelector(state => state.notifications);
  const [visibleNotifications, setVisibleNotifications] = React.useState([]);

  React.useEffect(() => {
    // Show only the 3 most recent notifications
    setVisibleNotifications(notifications.slice(0, 3));
  }, [notifications]);

  const removeNotification = (id) => {
    setVisibleNotifications(prev => prev.filter(n => n.id !== id));
  };

  if (visibleNotifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
      {visibleNotifications.map((notification) => (
        <div
          key={notification.id}
          className="notification show bg-white rounded-lg shadow-lg border border-gray-200 p-4 flex items-start space-x-3"
        >
          <div className="flex-1">
            <h4 className="text-sm font-medium text-gray-900">{notification.title}</h4>
            <p className="text-sm text-gray-600 mt-1">{notification.content}</p>
          </div>
          <button
            onClick={() => removeNotification(notification.id)}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationContainer;