import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  PlusIcon,
  FunnelIcon,
  XMarkIcon,
  PencilIcon,
  TrashIcon,
  CheckIcon,
  XMarkIcon as CloseIcon,
} from '@heroicons/react/24/outline';
import { tasksAPI } from '../../services/api';
import {
  fetchTasksStart,
  fetchTasksSuccess,
  fetchTasksFailure,
  createTaskStart,
  createTaskSuccess,
  createTaskFailure,
  updateTaskStart,
  updateTaskSuccess,
  updateTaskFailure,
  deleteTaskStart,
  deleteTaskSuccess,
  deleteTaskFailure,
  setTaskFilters,
  clearTaskFilters,
} from '../../store/slices/taskSlice';
import { addNotification } from '../../store/slices/notificationSlice';

const Tasks = () => {
  const dispatch = useDispatch();
  const { tasks, isLoading, filters } = useSelector(state => state.tasks);
  const { user } = useSelector(state => state.auth);
  const { socket } = useSelector(state => state.socket);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  // Fetch tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, [filters]);

  const fetchTasks = async () => {
    try {
      dispatch(fetchTasksStart());
      const response = await tasksAPI.getAll(filters);
      dispatch(fetchTasksSuccess(response));
    } catch (error) {
      dispatch(fetchTasksFailure(error.message));
    }
  };

  const handleAddTask = async (data) => {
    try {
      dispatch(createTaskStart());
      const response = await tasksAPI.create(data);
      dispatch(createTaskSuccess(response));
      
      // Reset form and close modal
      reset();
      setShowAddModal(false);
      
      // Show success notification
      dispatch(addNotification({
        title: 'Task Created',
        content: `Task "${response.title}" has been created successfully`,
        type: 'TASK_ASSIGNED',
        userId: user.id,
      }));
      
      // Send real-time notification if task is assigned to someone else
      if (response.assignedId && response.assignedId !== user.id && socket) {
        socket.emit('send-notification', {
          title: 'New Task Assigned',
          content: `You have been assigned a new task: ${response.title}`,
          type: 'TASK_ASSIGNED',
          userId: response.assignedId,
        });
      }
    } catch (error) {
      dispatch(createTaskFailure(error.message));
    }
  };

  const handleUpdateTask = async (data) => {
    try {
      dispatch(updateTaskStart());
      const response = await tasksAPI.update(currentTask.id, data);
      dispatch(updateTaskSuccess(response));
      
      // Reset form and close modal
      reset();
      setShowEditModal(false);
      setCurrentTask(null);
      
      // Show success notification
      dispatch(addNotification({
        title: 'Task Updated',
        content: `Task "${response.title}" has been updated successfully`,
        type: 'TASK_DUE',
        userId: user.id,
      }));
    } catch (error) {
      dispatch(updateTaskFailure(error.message));
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        dispatch(deleteTaskStart());
        await tasksAPI.delete(taskId);
        dispatch(deleteTaskSuccess(taskId));
        
        // Show success notification
        dispatch(addNotification({
          title: 'Task Deleted',
          content: 'Task has been deleted successfully',
          type: 'ANNOUNCEMENT',
          userId: user.id,
        }));
      } catch (error) {
        dispatch(deleteTaskFailure(error.message));
      }
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      dispatch(updateTaskStart());
      const response = await tasksAPI.update(task.id, { status: newStatus });
      dispatch(updateTaskSuccess(response));
      
      // Show success notification
      dispatch(addNotification({
        title: 'Task Status Updated',
        content: `Task status changed to ${newStatus.replace('_', ' ')}`,
        type: 'TASK_DUE',
        userId: user.id,
      }));
    } catch (error) {
      dispatch(updateTaskFailure(error.message));
    }
  };

  const openEditModal = (task) => {
    setCurrentTask(task);
    setValue('title', task.title);
    setValue('description', task.description || '');
    setValue('status', task.status);
    setValue('priority', task.priority);
    setValue('dueDate', task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
    setValue('assignedId', task.assignedId || '');
    setShowEditModal(true);
  };

  const applyFilter = (filterData) => {
    dispatch(setTaskFilters(filterData));
    setShowFilterModal(false);
  };

  const clearFilters = () => {
    dispatch(clearTaskFilters());
    setShowFilterModal(false);
  };

  // Filter tasks based on active tab
  const getFilteredTasks = () => {
    if (activeTab === 'all') return tasks;
    if (activeTab === 'my') return tasks.filter(task => task.assignedId === user.id || task.createdById === user.id);
    if (activeTab === 'completed') return tasks.filter(task => task.status === 'COMPLETED');
    if (activeTab === 'pending') return tasks.filter(task => task.status === 'TODO' || task.status === 'IN_PROGRESS');
    return tasks;
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-connectteam-dark">Tasks</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary btn-sm flex items-center"
        >
          <PlusIcon className="h-4 w-4 mr-1" />
          Add Task
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('all')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'all' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setActiveTab('my')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'my' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          My Tasks
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'pending' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'completed' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          Completed
        </button>
      </div>

      {/* Filter Button */}
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => setShowFilterModal(true)}
          className="btn btn-secondary btn-sm flex items-center"
        >
          <FunnelIcon className="h-4 w-4 mr-1" />
          Filter
        </button>
        <span className="text-sm text-gray-600">{filteredTasks.length} tasks</span>
      </div>

      {/* Tasks List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="loading-spinner"></div>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckIcon className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-connectteam-dark mb-2">No tasks found</h3>
          <p className="text-gray-600 mb-4">
            {activeTab === 'all' 
              ? "You don't have any tasks yet. Create your first task to get started." 
              : `No ${activeTab} tasks found.`}
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
          >
            Create Task
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <div key={task.id} className="card p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-medium text-connectteam-dark">{task.title}</h3>
                  {task.description && (
                    <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                  )}
                </div>
                <div className="flex items-center space-x-1 ml-2">
                  <button
                    onClick={() => openEditModal(task)}
                    className="p-1 text-gray-400 hover:text-connectteam-blue"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-1 text-gray-400 hover:text-red-500"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`status-badge status-${task.status.toLowerCase().replace('_', '-')}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                  <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                    {task.priority}
                  </span>
                  {task.dueDate && (
                    <span className="text-xs text-gray-500">
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center space-x-1">
                  {task.status !== 'COMPLETED' && (
                    <button
                      onClick={() => handleStatusChange(task, 'COMPLETED')}
                      className="p-1 text-green-500 hover:text-green-600"
                      title="Mark as completed"
                    >
                      <CheckIcon className="h-4 w-4" />
                    </button>
                  )}
                  {task.status === 'COMPLETED' && (
                    <button
                      onClick={() => handleStatusChange(task, 'TODO')}
                      className="p-1 text-gray-400 hover:text-gray-600"
                      title="Reopen task"
                    >
                      <CloseIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Add New Task</h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  reset();
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(handleAddTask)}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    id="title"
                    type="text"
                    className={`input ${errors.title ? 'border-red-500' : ''}`}
                    {...register('title', { required: 'Title is required' })}
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    className="input"
                    {...register('description')}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      id="status"
                      className="input"
                      {...register('status')}
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <select
                      id="priority"
                      className="input"
                      {...register('priority')}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <input
                    id="dueDate"
                    type="date"
                    className="input"
                    {...register('dueDate')}
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    reset();
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? <div className="loading-spinner"></div> : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {showEditModal && currentTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Edit Task</h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setCurrentTask(null);
                  reset();
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(handleUpdateTask)}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    id="title"
                    type="text"
                    className={`input ${errors.title ? 'border-red-500' : ''}`}
                    {...register('title', { required: 'Title is required' })}
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    className="input"
                    {...register('description')}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      id="status"
                      className="input"
                      {...register('status')}
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                  
                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <select
                      id="priority"
                      className="input"
                      {...register('priority')}
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date
                  </label>
                  <input
                    id="dueDate"
                    type="date"
                    className="input"
                    {...register('dueDate')}
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setCurrentTask(null);
                    reset();
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? <div className="loading-spinner"></div> : 'Update Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Filter Tasks</h2>
              <button
                onClick={() => setShowFilterModal(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  id="status"
                  className="input"
                  {...register('status')}
                >
                  <option value="">All Statuses</option>
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  id="priority"
                  className="input"
                  {...register('priority')}
                >
                  <option value="">All Priorities</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-between space-x-3 mt-6">
              <button
                type="button"
                onClick={clearFilters}
                className="btn btn-secondary"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleSubmit(applyFilter)}
                className="btn btn-primary"
              >
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;