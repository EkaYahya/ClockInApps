import React from 'react';
import { useSelector } from 'react-redux';
import {
  ClockIcon,
  CalendarIcon,
  CheckIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useSelector(state => state.auth);
  const { isClockedIn } = useSelector(state => state.timeEntries);
  const { shifts } = useSelector(state => state.shifts);
  const { tasks } = useSelector(state => state.tasks);
  const { chats } = useSelector(state => state.chats);

  const today = new Date();
  const todayShifts = shifts.filter(shift => {
    const shiftDate = new Date(shift.startTime);
    return shiftDate.toDateString() === today.toDateString();
  });

  const pendingTasks = tasks.filter(task => task.status === 'TODO' || task.status === 'IN_PROGRESS');
  const unreadChats = chats.filter(chat => {
    if (!chat.messages || chat.messages.length === 0) return false;
    const lastMessage = chat.messages[0];
    return lastMessage.authorId !== user?.id;
  });

  const quickActions = [
    {
      title: 'Time Clock',
      description: isClockedIn ? 'Clock Out' : 'Clock In',
      icon: ClockIcon,
      color: 'bg-blue-500',
      action: () => navigate('/time-clock'),
    },
    {
      title: 'Schedule',
      description: `${todayShifts.length} shift${todayShifts.length !== 1 ? 's' : ''} today`,
      icon: CalendarIcon,
      color: 'bg-green-500',
      action: () => navigate('/schedule'),
    },
    {
      title: 'Tasks',
      description: `${pendingTasks.length} pending task${pendingTasks.length !== 1 ? 's' : ''}`,
      icon: CheckIcon,
      color: 'bg-yellow-500',
      action: () => navigate('/tasks'),
    },
    {
      title: 'Chat',
      description: `${unreadChats.length} unread chat${unreadChats.length !== 1 ? 's' : ''}`,
      icon: ChatBubbleLeftRightIcon,
      color: 'bg-purple-500',
      action: () => navigate('/chat'),
    },
  ];

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-connectteam-dark">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-gray-600 mt-1">
          {today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className="card p-4 text-left hover:shadow-md transition-shadow"
          >
            <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center mb-3`}>
              <action.icon className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-semibold text-connectteam-dark">{action.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{action.description}</p>
          </button>
        ))}
      </div>

      {/* Today's Shifts */}
      {todayShifts.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-connectteam-dark mb-3">Today's Shifts</h2>
          <div className="space-y-3">
            {todayShifts.map(shift => (
              <div key={shift.id} className="card p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-connectteam-dark">{shift.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {new Date(shift.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {' '}
                      {new Date(shift.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {shift.location && (
                      <p className="text-sm text-gray-600 mt-1">📍 {shift.location}</p>
                    )}
                  </div>
                  <div className={`w-3 h-3 rounded-full ${shift.color || 'bg-gray-400'}`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pending Tasks */}
      {pendingTasks.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-connectteam-dark mb-3">Pending Tasks</h2>
          <div className="space-y-3">
            {pendingTasks.slice(0, 3).map(task => (
              <div key={task.id} className="card p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-connectteam-dark">{task.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                  </div>
                  <span className={`status-badge status-${task.status.toLowerCase().replace('_', '-')}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
            {pendingTasks.length > 3 && (
              <button
                onClick={() => navigate('/tasks')}
                className="text-connectteam-blue text-sm font-medium"
              >
                View all {pendingTasks.length} tasks →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {todayShifts.length === 0 && pendingTasks.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarIcon className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-connectteam-dark mb-2">No scheduled activities</h3>
          <p className="text-gray-600">You don't have any shifts or tasks scheduled for today.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;