import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  UserGroupIcon,
  UserPlusIcon,
  PencilIcon,
  TrashIcon,
  FunnelIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ChartBarIcon,
  CalendarIcon,
  ClockIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';
import { usersAPI, teamsAPI, shiftsAPI, tasksAPI } from '../../services/api';
import {
  fetchUsersStart,
  fetchUsersSuccess,
  fetchUsersFailure,
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
} from '../../store/slices/userSlice';
import {
  fetchTeamsStart,
  fetchTeamsSuccess,
  fetchTeamsFailure,
} from '../../store/slices/teamSlice';
import {
  fetchShiftsStart,
  fetchShiftsSuccess,
  fetchShiftsFailure,
} from '../../store/slices/shiftSlice';
import {
  fetchTasksStart,
  fetchTasksSuccess,
  fetchTasksFailure,
} from '../../store/slices/taskSlice';
import {
  addNotification,
} from '../../store/slices/notificationSlice';

const AdminPanel = () => {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector(state => state.auth);
  const { users, isLoading: usersLoading } = useSelector(state => state.users);
  const { teams, isLoading: teamsLoading } = useSelector(state => state.teams);
  const { shifts, isLoading: shiftsLoading } = useSelector(state => state.shifts);
  const { tasks, isLoading: tasksLoading } = useSelector(state => state.tasks);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);
  const [currentUserToEdit, setCurrentUserToEdit] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [filterRole, setFilterRole] = useState('');
  
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  // Fetch data on component mount and tab change
  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'teams') {
      fetchTeams();
    } else if (activeTab === 'shifts') {
      fetchShifts();
    } else if (activeTab === 'tasks') {
      fetchTasks();
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    try {
      dispatch(fetchUsersStart());
      const response = await usersAPI.getAll();
      dispatch(fetchUsersSuccess(response));
    } catch (error) {
      dispatch(fetchUsersFailure(error.message));
    }
  };

  const fetchTeams = async () => {
    try {
      dispatch(fetchTeamsStart());
      const response = await teamsAPI.getAll();
      dispatch(fetchTeamsSuccess(response));
    } catch (error) {
      dispatch(fetchTeamsFailure(error.message));
    }
  };

  const fetchShifts = async () => {
    try {
      dispatch(fetchShiftsStart());
      const response = await shiftsAPI.getAll();
      dispatch(fetchShiftsSuccess(response));
    } catch (error) {
      dispatch(fetchShiftsFailure(error.message));
    }
  };

  const fetchTasks = async () => {
    try {
      dispatch(fetchTasksStart());
      const response = await tasksAPI.getAll();
      dispatch(fetchTasksSuccess(response));
    } catch (error) {
      dispatch(fetchTasksFailure(error.message));
    }
  };

  const handleCreateUser = async (data) => {
    try {
      const userData = {
        ...data,
        role: data.role,
      };
      
      const response = await usersAPI.create(userData);
      
      // Show success notification
      dispatch(addNotification({
        title: 'User Created',
        content: `User "${response.firstName} ${response.lastName}" has been created successfully`,
        type: 'ANNOUNCEMENT',
        userId: currentUser.id,
      }));
      
      // Reset form and close modal
      reset();
      setShowAddUserModal(false);
      
      // Refresh users list
      fetchUsers();
    } catch (error) {
      console.error('Failed to create user:', error);
    }
  };

  const handleUpdateUser = async (data) => {
    try {
      const response = await usersAPI.update(currentUserToEdit.id, data);
      dispatch(updateUserSuccess(response));
      
      // Show success notification
      dispatch(addNotification({
        title: 'User Updated',
        content: `User "${response.firstName} ${response.lastName}" has been updated successfully`,
        type: 'ANNOUNCEMENT',
        userId: currentUser.id,
      }));
      
      // Reset form and close modal
      reset();
      setShowEditUserModal(false);
      setCurrentUserToEdit(null);
    } catch (error) {
      dispatch(updateUserFailure(error.message));
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await usersAPI.delete(userId);
        dispatch(deleteUserSuccess(userId));
        
        // Show success notification
        dispatch(addNotification({
          title: 'User Deleted',
          content: 'User has been deleted successfully',
          type: 'ANNOUNCEMENT',
          userId: currentUser.id,
        }));
      } catch (error) {
        dispatch(deleteUserFailure(error.message));
      }
    }
  };

  const openEditUserModal = (user) => {
    setCurrentUserToEdit(user);
    setValue('firstName', user.firstName);
    setValue('lastName', user.lastName);
    setValue('email', user.email);
    setValue('phone', user.phone || '');
    setValue('role', user.role);
    setShowEditUserModal(true);
  };

  const toggleSection = (section) => {
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section],
    });
  };

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'Administrator';
      case 'MANAGER':
        return 'Manager';
      case 'EMPLOYEE':
        return 'Employee';
      default:
        return role;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-100 text-red-800';
      case 'MANAGER':
        return 'bg-blue-100 text-blue-800';
      case 'EMPLOYEE':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Filter users based on role
  const filteredUsers = filterRole
    ? users.filter(user => user.role === filterRole)
    : users;

  // Calculate dashboard stats
  const dashboardStats = {
    totalUsers: users.length,
    totalTeams: teams.length,
    totalShifts: shifts.length,
    totalTasks: tasks.length,
    adminUsers: users.filter(user => user.role === 'ADMIN').length,
    managerUsers: users.filter(user => user.role === 'MANAGER').length,
    employeeUsers: users.filter(user => user.role === 'EMPLOYEE').length,
    completedTasks: tasks.filter(task => task.status === 'COMPLETED').length,
    pendingTasks: tasks.filter(task => task.status === 'TODO' || task.status === 'IN_PROGRESS').length,
  };

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-connectteam-dark">Admin Panel</h1>
      </div>

      {/* Admin Tabs */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg overflow-x-auto">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'dashboard' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          <ChartBarIcon className="h-4 w-4 mr-1" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'users' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          <UserGroupIcon className="h-4 w-4 mr-1" />
          Users
        </button>
        <button
          onClick={() => setActiveTab('teams')}
          className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'teams' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          <UserGroupIcon className="h-4 w-4 mr-1" />
          Teams
        </button>
        <button
          onClick={() => setActiveTab('shifts')}
          className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'shifts' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          <CalendarIcon className="h-4 w-4 mr-1" />
          Shifts
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            activeTab === 'tasks' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          <CheckIcon className="h-4 w-4 mr-1" />
          Tasks
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="card p-4">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg mr-3">
                  <UserGroupIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-xl font-semibold text-connectteam-dark">{dashboardStats.totalUsers}</p>
                </div>
              </div>
            </div>
            
            <div className="card p-4">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg mr-3">
                  <UserGroupIcon className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Teams</p>
                  <p className="text-xl font-semibold text-connectteam-dark">{dashboardStats.totalTeams}</p>
                </div>
              </div>
            </div>
            
            <div className="card p-4">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg mr-3">
                  <CalendarIcon className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Shifts</p>
                  <p className="text-xl font-semibold text-connectteam-dark">{dashboardStats.totalShifts}</p>
                </div>
              </div>
            </div>
            
            <div className="card p-4">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg mr-3">
                  <CheckIcon className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Tasks</p>
                  <p className="text-xl font-semibold text-connectteam-dark">{dashboardStats.totalTasks}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* User Distribution */}
          <div className="card p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-connectteam-dark">User Distribution</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Administrators</span>
                <span className="text-sm font-medium text-connectteam-dark">{dashboardStats.adminUsers}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Managers</span>
                <span className="text-sm font-medium text-connectteam-dark">{dashboardStats.managerUsers}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Employees</span>
                <span className="text-sm font-medium text-connectteam-dark">{dashboardStats.employeeUsers}</span>
              </div>
            </div>
          </div>
          
          {/* Task Status */}
          <div className="card p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-connectteam-dark">Task Status</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Completed</span>
                <span className="text-sm font-medium text-green-600">{dashboardStats.completedTasks}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Pending</span>
                <span className="text-sm font-medium text-yellow-600">{dashboardStats.pendingTasks}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-connectteam-dark">User Management</h2>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="btn btn-primary btn-sm flex items-center"
            >
              <UserPlusIcon className="h-4 w-4 mr-1" />
              Add User
            </button>
          </div>
          
          {/* Role Filter */}
          <div className="mb-4">
            <div className="flex items-center space-x-2">
              <FunnelIcon className="h-4 w-4 text-gray-500" />
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="input text-sm py-1"
              >
                <option value="">All Roles</option>
                <option value="ADMIN">Administrators</option>
                <option value="MANAGER">Managers</option>
                <option value="EMPLOYEE">Employees</option>
              </select>
            </div>
          </div>
          
          {/* Users List */}
          {usersLoading ? (
            <div className="flex justify-center py-12">
              <div className="loading-spinner"></div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-12">
              <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-connectteam-dark mb-1">No users found</h3>
              <p className="text-gray-600 mb-4">
                {filterRole ? 'No users with this role found' : 'Create your first user to get started'}
              </p>
              <button
                onClick={() => setShowAddUserModal(true)}
                className="btn btn-primary"
              >
                Add User
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredUsers.map((user) => (
                <div key={user.id} className="card p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.firstName}
                          className="w-10 h-10 rounded-full mr-3"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-gray-700">
                            {user.firstName.charAt(0)}
                          </span>
                        </div>
                      )}
                      
                      <div>
                        <h3 className="font-medium text-connectteam-dark">
                          {user.firstName} {user.lastName}
                        </h3>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        {user.phone && (
                          <p className="text-sm text-gray-600">{user.phone}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`status-badge ${getRoleColor(user.role)}`}>
                        {getRoleDisplayName(user.role)}
                      </span>
                      
                      <button
                        onClick={() => openEditUserModal(user)}
                        className="p-1 text-gray-400 hover:text-connectteam-blue"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      
                      {user.id !== currentUser.id && (
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-1 text-gray-400 hover:text-red-500"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Teams Tab */}
      {activeTab === 'teams' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-connectteam-dark">Team Management</h2>
            <button
              onClick={() => setShowAddTeamModal(true)}
              className="btn btn-primary btn-sm flex items-center"
            >
              <UserPlusIcon className="h-4 w-4 mr-1" />
              Add Team
            </button>
          </div>
          
          {teamsLoading ? (
            <div className="flex justify-center py-12">
              <div className="loading-spinner"></div>
            </div>
          ) : teams.length === 0 ? (
            <div className="text-center py-12">
              <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-connectteam-dark mb-1">No teams found</h3>
              <p className="text-gray-600 mb-4">Create your first team to get started</p>
              <button
                onClick={() => setShowAddTeamModal(true)}
                className="btn btn-primary"
              >
                Add Team
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {teams.map((team) => (
                <div key={team.id} className="card p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-connectteam-dark">{team.name}</h3>
                      {team.description && (
                        <p className="text-sm text-gray-600 mt-1">{team.description}</p>
                      )}
                      <p className="text-sm text-gray-600 mt-1">
                        {team._count?.members || 0} member{(team._count?.members || 0) !== 1 ? 's' : ''}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {team.color && (
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: team.color }}
                        ></div>
                      )}
                      
                      <button
                        onClick={() => toggleSection(team.id)}
                        className="p-1 text-gray-400 hover:text-connectteam-blue"
                      >
                        {expandedSections[team.id] ? (
                          <ChevronUpIcon className="h-4 w-4" />
                        ) : (
                          <ChevronDownIcon className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  
                  {expandedSections[team.id] && team.members && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-sm font-medium text-gray-700 mb-2">Team Members:</p>
                      <div className="space-y-2">
                        {team.members.map((member) => (
                          <div key={member.id} className="flex items-center">
                            {member.user.avatar ? (
                              <img
                                src={member.user.avatar}
                                alt={member.user.firstName}
                                className="w-6 h-6 rounded-full mr-2"
                              />
                            ) : (
                              <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center mr-2">
                                <span className="text-xs font-medium text-gray-700">
                                  {member.user.firstName.charAt(0)}
                                </span>
                              </div>
                            )}
                            
                            <div className="flex-1">
                              <p className="text-sm text-gray-900">
                                {member.user.firstName} {member.user.lastName}
                              </p>
                              <p className="text-xs text-gray-600">{member.user.email}</p>
                            </div>
                            
                            <span className={`status-badge ${getRoleColor(member.user.role)}`}>
                              {getRoleDisplayName(member.user.role)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Shifts Tab */}
      {activeTab === 'shifts' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-connectteam-dark">Shift Management</h2>
          </div>
          
          {shiftsLoading ? (
            <div className="flex justify-center py-12">
              <div className="loading-spinner"></div>
            </div>
          ) : shifts.length === 0 ? (
            <div className="text-center py-12">
              <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-connectteam-dark mb-1">No shifts found</h3>
              <p className="text-gray-600">Create your first shift to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {shifts.map((shift) => (
                <div key={shift.id} className="card p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-connectteam-dark">{shift.title}</h3>
                      {shift.description && (
                        <p className="text-sm text-gray-600 mt-1">{shift.description}</p>
                      )}
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(shift.startTime).toLocaleString()} - {new Date(shift.endTime).toLocaleString()}
                      </p>
                      {shift.location && (
                        <p className="text-sm text-gray-600">📍 {shift.location}</p>
                      )}
                      <p className="text-sm text-gray-600 mt-1">
                        {shift._count?.assignedUsers || 0} assigned user{(shift._count?.assignedUsers || 0) !== 1 ? 's' : ''}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {shift.color && (
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: shift.color }}
                        ></div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tasks Tab */}
      {activeTab === 'tasks' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-connectteam-dark">Task Management</h2>
          </div>
          
          {tasksLoading ? (
            <div className="flex justify-center py-12">
              <div className="loading-spinner"></div>
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12">
              <CheckIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-connectteam-dark mb-1">No tasks found</h3>
              <p className="text-gray-600">Create your first task to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div key={task.id} className="card p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-connectteam-dark">{task.title}</h3>
                      {task.description && (
                        <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`status-badge status-${task.status.toLowerCase().replace('_', '-')}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                      <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Add New User</h2>
              <button
                onClick={() => {
                  setShowAddUserModal(false);
                  reset();
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(handleCreateUser)}>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      className={`input ${errors.firstName ? 'border-red-500' : ''}`}
                      {...register('firstName', { required: 'First name is required' })}
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      className={`input ${errors.lastName ? 'border-red-500' : ''}`}
                      {...register('lastName', { required: 'Last name is required' })}
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    id="email"
                    type="email"
                    className={`input ${errors.email ? 'border-red-500' : ''}`}
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address',
                      },
                    })}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="input"
                    {...register('phone')}
                  />
                </div>
                
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password *
                  </label>
                  <input
                    id="password"
                    type="password"
                    className={`input ${errors.password ? 'border-red-500' : ''}`}
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                  />
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    Role *
                  </label>
                  <select
                    id="role"
                    className={`input ${errors.role ? 'border-red-500' : ''}`}
                    {...register('role', { required: 'Role is required' })}
                  >
                    <option value="">Select a role</option>
                    <option value="ADMIN">Administrator</option>
                    <option value="MANAGER">Manager</option>
                    <option value="EMPLOYEE">Employee</option>
                  </select>
                  {errors.role && (
                    <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddUserModal(false);
                    reset();
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={usersLoading}
                >
                  {usersLoading ? <div className="loading-spinner"></div> : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && currentUserToEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Edit User</h2>
              <button
                onClick={() => {
                  setShowEditUserModal(false);
                  setCurrentUserToEdit(null);
                  reset();
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(handleUpdateUser)}>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      className={`input ${errors.firstName ? 'border-red-500' : ''}`}
                      {...register('firstName', { required: 'First name is required' })}
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      className={`input ${errors.lastName ? 'border-red-500' : ''}`}
                      {...register('lastName', { required: 'Last name is required' })}
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    id="email"
                    type="email"
                    className={`input ${errors.email ? 'border-red-500' : ''}`}
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address',
                      },
                    })}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="input"
                    {...register('phone')}
                  />
                </div>
                
                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    Role *
                  </label>
                  <select
                    id="role"
                    className={`input ${errors.role ? 'border-red-500' : ''}`}
                    {...register('role', { required: 'Role is required' })}
                  >
                    <option value="">Select a role</option>
                    <option value="ADMIN">Administrator</option>
                    <option value="MANAGER">Manager</option>
                    <option value="EMPLOYEE">Employee</option>
                  </select>
                  {errors.role && (
                    <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditUserModal(false);
                    setCurrentUserToEdit(null);
                    reset();
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={usersLoading}
                >
                  {usersLoading ? <div className="loading-spinner"></div> : 'Update User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;