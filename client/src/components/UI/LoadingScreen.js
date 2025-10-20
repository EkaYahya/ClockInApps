import React from 'react';

const LoadingScreen = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <div className="relative w-16 h-16 mb-4">
        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-gray-200"></div>
        <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-connectteam-blue border-t-transparent animate-spin"></div>
      </div>
      <h1 className="text-xl font-semibold text-connectteam-dark">ConnectTeam</h1>
      <p className="text-gray-500 mt-2">Loading your workspace...</p>
    </div>
  );
};

export default LoadingScreen;