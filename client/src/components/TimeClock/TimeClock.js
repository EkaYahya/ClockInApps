import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  ClockIcon,
  MapPinIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { timeEntriesAPI } from '../../services/api';
import {
  clockInStart,
  clockInSuccess,
  clockInFailure,
  clockOutStart,
  clockOutSuccess,
  clockOutFailure,
  fetchTimeEntriesStart,
  fetchTimeEntriesSuccess,
  fetchTimeEntriesFailure,
} from '../../store/slices/timeEntrySlice';
import { addNotification } from '../../store/slices/notificationSlice';

const TimeClock = () => {
  const dispatch = useDispatch();
  const { isClockedIn, currentTimeEntry, timeEntries, isLoading } = useSelector(state => state.timeEntries);
  const { user } = useSelector(state => state.auth);
  const { shifts } = useSelector(state => state.shifts);
  
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [mapKitLoaded, setMapKitLoaded] = useState(false);
  const [map, setMap] = useState(null);
  const [userLocationAnnotation, setUserLocationAnnotation] = useState(null);
  const [shiftLocationAnnotation, setShiftLocationAnnotation] = useState(null);
  const [todayShifts, setTodayShifts] = useState([]);
  const [activeShift, setActiveShift] = useState(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [clockInNote, setClockInNote] = useState('');
  const [clockOutNote, setClockOutNote] = useState('');
  
  const mapRef = useRef(null);
  const mapContainerRef = useRef(null);

  // Check if user has shifts today
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const shiftsToday = shifts.filter(shift => {
      const shiftStart = new Date(shift.startTime);
      const shiftEnd = new Date(shift.endTime);
      return shiftStart >= today && shiftStart < tomorrow;
    });
    
    setTodayShifts(shiftsToday);
    
    // Find active shift (current time is within shift time)
    const now = new Date();
    const activeShift = shiftsToday.find(shift => {
      const shiftStart = new Date(shift.startTime);
      const shiftEnd = new Date(shift.endTime);
      return now >= shiftStart && now <= shiftEnd;
    });
    
    setActiveShift(activeShift);
  }, [shifts]);

  // Initialize MapKit
  useEffect(() => {
    const initMapKit = () => {
      if (window.mapkit && window.mapkit.Map) {
        // In a real app, you would get a token from your server
        // For demo purposes, we'll use a placeholder
        window.mapkit.init({
          authorizationCallback: function(done) {
            // In production, this should fetch a token from your server
            // For demo, we'll use a placeholder
            done("your-mapkit-js-token");
          },
        });
        
        setMapKitLoaded(true);
      }
    };

    // Load MapKit JS script if not already loaded
    if (!window.mapkit) {
      const script = document.createElement('script');
      script.src = 'https://cdn.apple-mapkit.com/ckit-mapt/api/1/latest/mapkit.js';
      script.async = true;
      script.onload = initMapKit;
      document.body.appendChild(script);
    } else {
      initMapKit();
    }
  }, []);

  // Initialize map when MapKit is loaded and container is ready
  useEffect(() => {
    if (mapKitLoaded && mapContainerRef.current && !map) {
      const mapContainer = mapContainerRef.current;
      
      // Create map
      const newMap = new window.mapkit.Map(mapContainer, {
        center: new window.mapkit.Coordinate(40.7128, -74.0060), // Default to NYC
        span: new window.mapkit.CoordinateSpan(0.1, 0.1),
      });
      
      setMap(newMap);
      
      // Add map controls
      newMap.showsCompass = window.mapkit.FeatureVisibility.Adaptive;
      newMap.showsZoomControl = true;
      newMap.showsScale = window.mapkit.FeatureVisibility.Adaptive;
    }
  }, [mapKitLoaded, mapContainerRef.current, map]);

  // Update map when location changes
  useEffect(() => {
    if (map && location) {
      const userCoordinate = new window.mapkit.Coordinate(location.latitude, location.longitude);
      
      // Center map on user location
      map.setCenterAnimated(userCoordinate);
      
      // Remove existing user location annotation
      if (userLocationAnnotation) {
        map.removeAnnotation(userLocationAnnotation);
      }
      
      // Add user location annotation
      const annotation = new window.mapkit.PointAnnotation(userCoordinate, () => {
        const element = document.createElement('div');
        element.className = 'flex items-center justify-center w-8 h-8 bg-connectteam-blue rounded-full shadow-lg';
        element.innerHTML = `
          <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
          </svg>
        `;
        return element;
      });
      
      map.addAnnotation(annotation);
      setUserLocationAnnotation(annotation);
      
      // Add shift location if available
      if (activeShift && activeShift.locationLat && activeShift.locationLng) {
        const shiftCoordinate = new window.mapkit.Coordinate(
          activeShift.locationLat,
          activeShift.locationLng
        );
        
        // Remove existing shift location annotation
        if (shiftLocationAnnotation) {
          map.removeAnnotation(shiftLocationAnnotation);
        }
        
        // Add shift location annotation
        const shiftAnnotation = new window.mapkit.PointAnnotation(shiftCoordinate, () => {
          const element = document.createElement('div');
          element.className = 'flex items-center justify-center w-8 h-8 bg-red-500 rounded-full shadow-lg';
          element.innerHTML = `
            <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
            </svg>
          `;
          return element;
        });
        
        map.addAnnotation(shiftAnnotation);
        setShiftLocationAnnotation(shiftAnnotation);
        
        // Calculate distance between user and shift location
        const distance = calculateDistance(
          location.latitude,
          location.longitude,
          activeShift.locationLat,
          activeShift.locationLng
        );
        
        // Show warning if too far from shift location
        if (distance > 100) { // 100 meters threshold
          setLocationError(`You are too far from the shift location (${Math.round(distance)}m away)`);
        } else {
          setLocationError(null);
        }
      }
    }
  }, [map, location, activeShift]);

  // Get user's current location
  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    setLocationError(null);
    
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setIsGettingLocation(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setIsGettingLocation(false);
      },
      (error) => {
        let errorMessage = 'Unable to get your location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location access.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        
        setLocationError(errorMessage);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  // Calculate distance between two coordinates in meters
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    return R * c; // Distance in meters
  };

  // Handle clock in
  const handleClockIn = async () => {
    if (!location) {
      setLocationError('Please get your location first');
      return;
    }
    
    // Check if user is within acceptable distance from shift location
    if (activeShift && activeShift.locationLat && activeShift.locationLng) {
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        activeShift.locationLat,
        activeShift.locationLng
      );
      
      if (distance > 100) { // 100 meters threshold
        setLocationError(`You are too far from the shift location (${Math.round(distance)}m away)`);
        return;
      }
    }
    
    try {
      dispatch(clockInStart());
      const clockInData = {
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        note: clockInNote,
        shiftId: activeShift ? activeShift.id : null,
      };
      
      const response = await timeEntriesAPI.clockIn(clockInData);
      dispatch(clockInSuccess(response));
      
      // Show success notification
      dispatch(addNotification({
        title: 'Clocked In',
        content: `You have successfully clocked in at ${new Date().toLocaleTimeString()}`,
        type: 'TIME_ENTRY',
        userId: user.id,
      }));
      
      // Reset note
      setClockInNote('');
      setShowLocationModal(false);
    } catch (error) {
      dispatch(clockInFailure(error.message));
    }
  };

  // Handle clock out
  const handleClockOut = async () => {
    if (!currentTimeEntry) {
      setLocationError('No active time entry found');
      return;
    }
    
    try {
      dispatch(clockOutStart());
      const clockOutData = {
        note: clockOutNote,
      };
      
      // Get current location for clock out
      if (location) {
        clockOutData.latitude = location.latitude;
        clockOutData.longitude = location.longitude;
        clockOutData.accuracy = location.accuracy;
      }
      
      const response = await timeEntriesAPI.clockOut(currentTimeEntry.id, clockOutData);
      dispatch(clockOutSuccess(response));
      
      // Show success notification
      dispatch(addNotification({
        title: 'Clocked Out',
        content: `You have successfully clocked out at ${new Date().toLocaleTimeString()}`,
        type: 'TIME_ENTRY',
        userId: user.id,
      }));
      
      // Reset note
      setClockOutNote('');
      setShowLocationModal(false);
    } catch (error) {
      dispatch(clockOutFailure(error.message));
    }
  };

  // Fetch time entries
  const fetchTimeEntries = async () => {
    try {
      dispatch(fetchTimeEntriesStart());
      const response = await timeEntriesAPI.getAll();
      dispatch(fetchTimeEntriesSuccess(response));
    } catch (error) {
      dispatch(fetchTimeEntriesFailure(error.message));
    }
  };

  // Format duration
  const formatDuration = (startTime, endTime) => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const diffMs = end - start;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${diffHours}h ${diffMins}m`;
  };

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-connectteam-dark">Time Clock</h1>
      </div>

      {/* Current Status */}
      <div className="card p-6 mb-6">
        <div className="text-center">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
            isClockedIn ? 'bg-green-100' : 'bg-gray-100'
          }`}>
            {isClockedIn ? (
              <CheckCircleIcon className="h-10 w-10 text-green-600" />
            ) : (
              <ClockIcon className="h-10 w-10 text-gray-600" />
            )}
          </div>
          
          <h2 className={`text-xl font-semibold mb-2 ${
            isClockedIn ? 'text-green-600' : 'text-gray-900'
          }`}>
            {isClockedIn ? 'Clocked In' : 'Clocked Out'}
          </h2>
          
          {isClockedIn && currentTimeEntry && (
            <p className="text-gray-600 mb-4">
              Since {new Date(currentTimeEntry.startTime).toLocaleTimeString()}
            </p>
          )}
          
          {activeShift && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-800">Active Shift</p>
              <p className="text-sm text-blue-600">{activeShift.title}</p>
              {activeShift.location && (
                <p className="text-sm text-blue-600 flex items-center justify-center mt-1">
                  <MapPinIcon className="h-3 w-3 mr-1" />
                  {activeShift.location}
                </p>
              )}
            </div>
          )}
          
          <button
            onClick={() => {
              getCurrentLocation();
              setShowLocationModal(true);
            }}
            className={`btn w-full ${
              isClockedIn ? 'btn-danger' : 'btn-primary'
            }`}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="loading-spinner"></div>
            ) : (
              <>
                {isClockedIn ? 'Clock Out' : 'Clock In'}
                <MapPinIcon className="h-4 w-4 ml-2" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Today's Shifts */}
      {todayShifts.length > 0 && (
        <div className="card p-4 mb-6">
          <h3 className="text-lg font-medium text-connectteam-dark mb-3">Today's Shifts</h3>
          <div className="space-y-3">
            {todayShifts.map((shift) => (
              <div
                key={shift.id}
                className={`p-3 rounded-lg border ${
                  activeShift && activeShift.id === shift.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-connectteam-dark">{shift.title}</h4>
                    <p className="text-sm text-gray-600">
                      {new Date(shift.startTime).toLocaleTimeString()} -{' '}
                      {new Date(shift.endTime).toLocaleTimeString()}
                    </p>
                    {shift.location && (
                      <p className="text-sm text-gray-600 flex items-center mt-1">
                        <MapPinIcon className="h-3 w-3 mr-1" />
                        {shift.location}
                      </p>
                    )}
                  </div>
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: shift.color || '#3B82F6' }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Time Entries */}
      <div className="card p-4">
        <h3 className="text-lg font-medium text-connectteam-dark mb-3">Recent Time Entries</h3>
        {timeEntries.length === 0 ? (
          <p className="text-gray-600 text-center py-4">No time entries yet</p>
        ) : (
          <div className="space-y-3">
            {timeEntries.slice(0, 5).map((entry) => (
              <div key={entry.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-connectteam-dark">
                    {new Date(entry.startTime).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    {new Date(entry.startTime).toLocaleTimeString()} -{' '}
                    {entry.endTime
                      ? new Date(entry.endTime).toLocaleTimeString()
                      : 'In Progress'}
                  </p>
                  {entry.note && (
                    <p className="text-sm text-gray-600 mt-1">Note: {entry.note}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-connectteam-dark">
                    {formatDuration(entry.startTime, entry.endTime)}
                  </p>
                  {entry.location && (
                    <p className="text-xs text-gray-500 flex items-center justify-end mt-1">
                      <MapPinIcon className="h-3 w-3 mr-1" />
                      Location
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Location Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-connectteam-dark">
                {isClockedIn ? 'Clock Out' : 'Clock In'}
              </h2>
              <button
                onClick={() => {
                  setShowLocationModal(false);
                  setLocationError(null);
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Map */}
            <div className="mb-4">
              <div
                ref={mapContainerRef}
                className="map-container h-64 bg-gray-100 rounded-lg"
              ></div>
              
              {locationError && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md flex items-start">
                  <ExclamationTriangleIcon className="h-4 w-4 text-red-500 mr-2 mt-0.5" />
                  <p className="text-sm text-red-600">{locationError}</p>
                </div>
              )}
              
              {location && (
                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm text-green-600">
                    Location acquired (accuracy: ±{Math.round(location.accuracy)}m)
                  </p>
                </div>
              )}
            </div>
            
            {/* Get Location Button */}
            {!location && (
              <button
                onClick={getCurrentLocation}
                disabled={isGettingLocation}
                className="btn btn-secondary w-full mb-4 flex items-center justify-center"
              >
                {isGettingLocation ? (
                  <div className="loading-spinner"></div>
                ) : (
                  <>
                    <MapPinIcon className="h-4 w-4 mr-2" />
                    Get My Location
                  </>
                )}
              </button>
            )}
            
            {/* Note */}
            <div className="mb-4">
              <label htmlFor="note" className="block text-sm font-medium text-gray-700 mb-1">
                Note (optional)
              </label>
              <textarea
                id="note"
                rows={3}
                className="input"
                placeholder="Add a note for this time entry..."
                value={isClockedIn ? clockOutNote : clockInNote}
                onChange={(e) =>
                  isClockedIn
                    ? setClockOutNote(e.target.value)
                    : setClockInNote(e.target.value)
                }
              />
            </div>
            
            {/* Clock In/Out Button */}
            <button
              onClick={isClockedIn ? handleClockOut : handleClockIn}
              disabled={!location || isLoading || locationError}
              className={`btn w-full ${
                isClockedIn ? 'btn-danger' : 'btn-primary'
              }`}
            >
              {isLoading ? (
                <div className="loading-spinner"></div>
              ) : (
                isClockedIn ? 'Clock Out' : 'Clock In'
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimeClock;