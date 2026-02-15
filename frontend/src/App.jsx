import { AuthProvider } from './components/AuthContext';
import React from 'react';
import { Navigate } from 'react-router-dom';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnBoardingPage';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute'; // ✅ 1. Import PublicRoute
import AppWrapper from './pages/Home';
import User from './pages/User';
import EditProfilePage from './pages/EditProfile';  
import Front from './pages/Front'; // ✅ 2. Import your Front/Welcome page
import axios from 'axios';

axios.defaults.withCredentials = true;

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* --- Public Routes --- */}
          {/* Logged-in users trying to access these will be redirected to /home */}
          <Route 
            path="/"
            element={
              <PublicRoute>
                <Front />
              </PublicRoute>
            }
          />
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            } 
          />
          
          {/* --- Protected Routes --- */}
          {/* Logged-out users trying to access these will be redirected to /login */}
          <Route 
            path="/home" 
            element={
              <ProtectedRoute>
                <AppWrapper />
              </ProtectedRoute>
            } 
          />
          <Route
            path="/home/users"
            element={
             <ProtectedRoute>
               <User/>
             </ProtectedRoute>
            }
          />
          <Route 
            path="/onboarding" 
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/edit-profile" 
            element={
              <ProtectedRoute>
                <EditProfilePage />
              </ProtectedRoute>
            } 
          />
          
          {/* Catch-all to redirect unknown paths to the home page */}
          <Route path="*" element={<Navigate to="/home" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;