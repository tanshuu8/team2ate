import React from 'react';
import { RouterProvider } from 'react-router-dom';
import router from './router'; 
import { DashboardProvider } from './context/DashboardContext';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <DashboardProvider>
          <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
          <RouterProvider router={router} />
        </DashboardProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;