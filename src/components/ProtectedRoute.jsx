import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

/**
 * ProtectedRoute Component
 * Guards routes against unauthorized access based on login status and role
 * 
 * @param {React.ReactNode} children - Protected component
 * @param {string[]} allowedRoles - Array of roles allowed ('student', 'faculty', 'admin')
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, profile, loading } = useAuth();

  // Show loading indicator while session is validating
  if (loading) {
    return <Loader message="Verifying session..." />;
  }

  // Not logged in -> redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Role validation: if allowedRoles is specified, ensure profile role is included
  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    // Redirect user to their own role's home page
    if (profile.role === 'admin') return <Navigate to="/admin" replace />;
    if (profile.role === 'faculty') return <Navigate to="/faculty" replace />;
    return <Navigate to="/student" replace />;
  }

  return children;
}
