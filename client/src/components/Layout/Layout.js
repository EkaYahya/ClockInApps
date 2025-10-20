import React from 'react';

// This is a simple layout component that wraps the main content
const Layout = ({ children }) => {
  return (
    <div className="flex flex-col h-screen">
      <main className="flex-1 overflow-y-auto pb-16">
        {children}
      </main>
    </div>
  );
};

export default Layout;