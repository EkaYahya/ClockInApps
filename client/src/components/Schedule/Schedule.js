import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import {
  PlusIcon,
  CalendarIcon,
  MapPinIcon,
  ClockIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';
import { shiftsAPI } from '../../services/api';
import {
  fetchShiftsStart,
  fetchShiftsSuccess,
  fetchShiftsFailure,
  fetchShiftStart,
  fetchShiftSuccess,
  fetchShiftFailure,
  createShiftStart,
  createShiftSuccess,
  createShiftFailure,
  updateShiftStart,
  updateShiftSuccess,
  updateShiftFailure,
  deleteShiftStart,
  deleteShiftSuccess,
  deleteShiftFailure,
} from '../../store/slices/shiftSlice';
import { addNotification } from '../../store/slices/notificationSlice';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';

const Schedule = () => {
  const dispatch = useDispatch();
  const { shifts, isLoading, currentShift } = useSelector(state => state.shifts);
  const { user } = useSelector(state => state.auth);
  const { users } = useSelector(state => state.users);
  
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [viewMode, setViewMode] = useState('month'); // month, week, day
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentShiftToEdit, setCurrentShiftToEdit] = useState(null);
  const [filters, setFilters] = useState({
    assignedId: '',
    status: '',
  });
  
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  // Fetch shifts on component mount and when filters change
  useEffect(() => {
    fetchShifts();
  }, [filters, currentMonth, viewMode]);

  const fetchShifts = async () => {
    try {
      dispatch(fetchShiftsStart());
      const params = { ...filters };
      
      // Add date range based on view mode
      if (viewMode === 'month') {
        params.startDate = startOfMonth(currentMonth).toISOString();
        params.endDate = endOfMonth(currentMonth).toISOString();
      } else if (viewMode === 'week') {
        params.startDate = startOfWeek(selectedDate).toISOString();
        params.endDate = endOfWeek(selectedDate).toISOString();
      } else if (viewMode === 'day') {
        params.startDate = new Date(selectedDate.setHours(0, 0, 0, 0)).toISOString();
        params.endDate = new Date(selectedDate.setHours(23, 59, 59, 999)).toISOString();
      }
      
      const response = await shiftsAPI.getAll(params);
      dispatch(fetchShiftsSuccess(response));
    } catch (error) {
      dispatch(fetchShiftsFailure(error.message));
    }
  };

  const handleCreateShift = async (data) => {
    try {
      dispatch(createShiftStart());
      const shiftData = {
        ...data,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
      };
      
      const response = await shiftsAPI.create(shiftData);
      dispatch(createShiftSuccess(response));
      
      // Reset form and close modal
      reset();
      setShowAddModal(false);
      
      // Show success notification
      dispatch(addNotification({
        title: 'Shift Created',
        content: `Shift "${response.title}" has been created successfully`,
        type: 'SHIFT_ASSIGNED',
        userId: user.id,
      }));
      
      // Send notifications to assigned users
      if (response.assignedUsers && response.assignedUsers.length > 0) {
        response.assignedUsers.forEach(assignedUser => {
          if (assignedUser.id !== user.id) {
            dispatch(addNotification({
              title: 'New Shift Assigned',
              content: `You have been assigned to a new shift: ${response.title}`,
              type: 'SHIFT_ASSIGNED',
              userId: assignedUser.id,
            }));
          }
        });
      }
    } catch (error) {
      dispatch(createShiftFailure(error.message));
    }
  };

  const handleUpdateShift = async (data) => {
    try {
      dispatch(updateShiftStart());
      const shiftData = {
        ...data,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
      };
      
      const response = await shiftsAPI.update(currentShiftToEdit.id, shiftData);
      dispatch(updateShiftSuccess(response));
      
      // Reset form and close modal
      reset();
      setShowEditModal(false);
      setCurrentShiftToEdit(null);
      
      // Show success notification
      dispatch(addNotification({
        title: 'Shift Updated',
        content: `Shift "${response.title}" has been updated successfully`,
        type: 'SHIFT_REMINDER',
        userId: user.id,
      }));
    } catch (error) {
      dispatch(updateShiftFailure(error.message));
    }
  };

  const handleDeleteShift = async (shiftId) => {
    if (window.confirm('Are you sure you want to delete this shift?')) {
      try {
        dispatch(deleteShiftStart());
        await shiftsAPI.delete(shiftId);
        dispatch(deleteShiftSuccess(shiftId));
        
        // Show success notification
        dispatch(addNotification({
          title: 'Shift Deleted',
          content: 'Shift has been deleted successfully',
          type: 'ANNOUNCEMENT',
          userId: user.id,
        }));
      } catch (error) {
        dispatch(deleteShiftFailure(error.message));
      }
    }
  };

  const openEditModal = (shift) => {
    setCurrentShiftToEdit(shift);
    setValue('title', shift.title);
    setValue('description', shift.description || '');
    setValue('startTime', new Date(shift.startTime).toISOString().slice(0, 16));
    setValue('endTime', new Date(shift.endTime).toISOString().slice(0, 16));
    setValue('location', shift.location || '');
    setValue('locationLat', shift.locationLat || '');
    setValue('locationLng', shift.locationLng || '');
    setValue('color', shift.color || '#3B82F6');
    
    // Set assigned users
    if (shift.assignedUsers) {
      const assignedIds = shift.assignedUsers.map(u => u.id);
      setValue('assignedIds', assignedIds);
    }
    
    setShowEditModal(true);
  };

  const applyFilter = (filterData) => {
    setFilters(filterData);
    setShowFilterModal(false);
  };

  const clearFilters = () => {
    setFilters({
      assignedId: '',
      status: '',
    });
    setShowFilterModal(false);
  };

  const navigateMonth = (direction) => {
    if (direction === 'prev') {
      setCurrentMonth(subMonths(currentMonth, 1));
    } else {
      setCurrentMonth(addMonths(currentMonth, 1));
    }
  };

  const navigateWeek = (direction) => {
    const days = direction === 'prev' ? -7 : 7;
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const navigateDay = (direction) => {
    const days = direction === 'prev' ? -1 : 1;
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  // Get days for month view
  const getDaysInMonth = () => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  };

  // Get days for week view
  const getDaysInWeek = () => {
    const start = startOfWeek(selectedDate);
    const end = endOfWeek(selectedDate);
    return eachDayOfInterval({ start, end });
  };

  // Get shifts for a specific day
  const getShiftsForDay = (day) => {
    return shifts.filter(shift => {
      const shiftDate = new Date(shift.startTime);
      return isSameDay(shiftDate, day);
    });
  };

  // Get users for assignment
  const getUsersForAssignment = () => {
    if (user.role === 'ADMIN') {
      return users;
    } else if (user.role === 'MANAGER') {
      return users.filter(u => u.role !== 'ADMIN');
    } else {
      return [user];
    }
  };

  // Format time for display
  const formatTime = (date) => {
    return format(new Date(date), 'h:mm a');
  };

  // Get days based on view mode
  const getDays = () => {
    if (viewMode === 'month') return getDaysInMonth();
    if (viewMode === 'week') return getDaysInWeek();
    return [selectedDate];
  };

  // Get navigation controls based on view mode
  const getNavigationControls = () => {
    if (viewMode === 'month') {
      return {
        title: format(currentMonth, 'MMMM yyyy'),
        onPrev: () => navigateMonth('prev'),
        onNext: () => navigateMonth('next'),
      };
    } else if (viewMode === 'week') {
      const start = startOfWeek(selectedDate);
      const end = endOfWeek(selectedDate);
      return {
        title: `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`,
        onPrev: () => navigateWeek('prev'),
        onNext: () => navigateWeek('next'),
      };
    } else {
      return {
        title: format(selectedDate, 'EEEE, MMMM d, yyyy'),
        onPrev: () => navigateDay('prev'),
        onNext: () => navigateDay('next'),
      };
    }
  };

  const navigation = getNavigationControls();

  return (
    <div className="px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-connectteam-dark">Schedule</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary btn-sm flex items-center"
        >
          <PlusIcon className="h-4 w-4 mr-1" />
          Add Shift
        </button>
      </div>

      {/* View Mode Selector */}
      <div className="flex space-x-1 mb-4 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setViewMode('month')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            viewMode === 'month' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          Month
        </button>
        <button
          onClick={() => setViewMode('week')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            viewMode === 'week' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          Week
        </button>
        <button
          onClick={() => setViewMode('day')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            viewMode === 'day' ? 'bg-white text-connectteam-blue shadow-sm' : 'text-gray-600'
          }`}
        >
          Day
        </button>
      </div>

      {/* Navigation and Filter */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={navigation.onPrev}
            className="p-1 rounded-full hover:bg-gray-200"
          >
            <ChevronLeftIcon className="h-5 w-5 text-gray-600" />
          </button>
          <h2 className="text-lg font-medium text-connectteam-dark">{navigation.title}</h2>
          <button
            onClick={navigation.onNext}
            className="p-1 rounded-full hover:bg-gray-200"
          >
            <ChevronRightIcon className="h-5 w-5 text-gray-600" />
          </button>
        </div>
        
        <button
          onClick={() => setShowFilterModal(true)}
          className="btn btn-secondary btn-sm flex items-center"
        >
          <FunnelIcon className="h-4 w-4 mr-1" />
          Filter
        </button>
      </div>

      {/* Calendar View */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <div className="space-y-2">
          {viewMode === 'month' && (
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
            </div>
          )}
          
          <div className={viewMode === 'month' ? 'grid grid-cols-7 gap-1' : 'space-y-2'}>
            {getDays().map((day, index) => {
              const dayShifts = getShiftsForDay(day);
              const isToday = isSameDay(day, new Date());
              const isSelected = isSameDay(day, selectedDate);
              
              return (
                <div
                  key={day.toString()}
                  className={`card p-2 min-h-[80px] ${
                    viewMode === 'month' ? '' : 'w-full'
                  } ${isToday ? 'border-connectteam-blue' : ''} ${
                    isSelected ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedDate(day)}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-sm font-medium ${
                      isToday ? 'text-connectteam-blue' : 'text-gray-900'
                    }`}>
                      {format(day, 'd')}
                    </span>
                    {isToday && (
                      <span className="text-xs text-connectteam-blue">Today</span>
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    {dayShifts.slice(0, 3).map((shift) => (
                      <div
                        key={shift.id}
                        className="text-xs p-1 rounded truncate cursor-pointer hover:bg-gray-100"
                        style={{ backgroundColor: `${shift.color}20`, borderLeft: `2px solid ${shift.color}` }}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(shift);
                        }}
                      >
                        <div className="font-medium truncate">{shift.title}</div>
                        <div className="text-gray-600">
                          {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                        </div>
                      </div>
                    ))}
                    
                    {dayShifts.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{dayShifts.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Shift Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Add New Shift</h2>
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
            
            <form onSubmit={handleSubmit(handleCreateShift)}>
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
                    <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time *
                    </label>
                    <input
                      id="startTime"
                      type="datetime-local"
                      className={`input ${errors.startTime ? 'border-red-500' : ''}`}
                      {...register('startTime', { required: 'Start time is required' })}
                    />
                    {errors.startTime && (
                      <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-1">
                      End Time *
                    </label>
                    <input
                      id="endTime"
                      type="datetime-local"
                      className={`input ${errors.endTime ? 'border-red-500' : ''}`}
                      {...register('endTime', { required: 'End time is required' })}
                    />
                    {errors.endTime && (
                      <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    id="location"
                    type="text"
                    className="input"
                    placeholder="e.g., Office, Store, etc."
                    {...register('location')}
                  />
                </div>
                
                <div>
                  <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-1">
                    Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      id="color"
                      type="color"
                      className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                      {...register('color')}
                    />
                    <input
                      type="text"
                      className="input flex-1"
                      {...register('color')}
                    />
                  </div>
                </div>
                
                {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                  <div>
                    <label htmlFor="assignedIds" className="block text-sm font-medium text-gray-700 mb-1">
                      Assign To
                    </label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {getUsersForAssignment().map((u) => (
                        <label key={u.id} className="flex items-center">
                          <input
                            type="checkbox"
                            value={u.id}
                            className="mr-2"
                            {...register('assignedIds')}
                          />
                          <span className="text-sm">
                            {u.firstName} {u.lastName} ({getRoleDisplayName(u.role)})
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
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
                  {isLoading ? <div className="loading-spinner"></div> : 'Create Shift'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Shift Modal */}
      {showEditModal && currentShiftToEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">Edit Shift</h2>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setCurrentShiftToEdit(null);
                  reset();
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(handleUpdateShift)}>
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
                    <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time *
                    </label>
                    <input
                      id="startTime"
                      type="datetime-local"
                      className={`input ${errors.startTime ? 'border-red-500' : ''}`}
                      {...register('startTime', { required: 'Start time is required' })}
                    />
                    {errors.startTime && (
                      <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-1">
                      End Time *
                    </label>
                    <input
                      id="endTime"
                      type="datetime-local"
                      className={`input ${errors.endTime ? 'border-red-500' : ''}`}
                      {...register('endTime', { required: 'End time is required' })}
                    />
                    {errors.endTime && (
                      <p className="mt-1 text-sm text-red-600">{errors.endTime.message}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    id="location"
                    type="text"
                    className="input"
                    placeholder="e.g., Office, Store, etc."
                    {...register('location')}
                  />
                </div>
                
                <div>
                  <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-1">
                    Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      id="color"
                      type="color"
                      className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                      {...register('color')}
                    />
                    <input
                      type="text"
                      className="input flex-1"
                      {...register('color')}
                    />
                  </div>
                </div>
                
                {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                  <div>
                    <label htmlFor="assignedIds" className="block text-sm font-medium text-gray-700 mb-1">
                      Assign To
                    </label>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {getUsersForAssignment().map((u) => (
                        <label key={u.id} className="flex items-center">
                          <input
                            type="checkbox"
                            value={u.id}
                            className="mr-2"
                            {...register('assignedIds')}
                          />
                          <span className="text-sm">
                            {u.firstName} {u.lastName} ({getRoleDisplayName(u.role)})
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setCurrentShiftToEdit(null);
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
                  {isLoading ? <div className="loading-spinner"></div> : 'Update Shift'}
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
              <h2 className="text-xl font-semibold text-connectteam-dark">Filter Shifts</h2>
              <button
                onClick={() => setShowFilterModal(false)}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <XMarkIcon className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-4">
              {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                <div>
                  <label htmlFor="assignedId" className="block text-sm font-medium text-gray-700 mb-1">
                    Assigned To
                  </label>
                  <select
                    id="assignedId"
                    className="input"
                    {...register('assignedId')}
                  >
                    <option value="">All Users</option>
                    {getUsersForAssignment().map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.firstName} {u.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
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

// Helper function to get role display name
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

export default Schedule;