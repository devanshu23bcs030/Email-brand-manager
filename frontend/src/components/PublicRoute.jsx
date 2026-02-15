import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const PublicRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        // You can show a loading spinner here while auth status is being checked
        return <div>Loading...</div>;
    }

    // If the user is logged in, redirect them away from the public page to the home page
    if (user) {
        return <Navigate to="/home" replace />;
    }

    // If the user is not logged in, show the public page (e.g., Welcome or Login)
    return children;
};

export default PublicRoute;