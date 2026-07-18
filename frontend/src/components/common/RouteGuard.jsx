import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';

export const RouteGuard = ({ children, allowedRoles }) => {
  const { user, role, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cosmic-dark">
        <div className="relative w-16 h-16">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-cosmic-purple border-t-cosmic-gold rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!localStorage.getItem('token')) {
    // Redirect to login if user is not authenticated
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // If Admin accessing unauthorized page (like USER dashboard)
    if (role === 'ADMIN') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    // If User accessing unauthorized page (like Admin Dashboard)
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};
