import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Loader from './components/Loader';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';

// Student Pages
import StudentDashboard from './pages/StudentDashboard';
import StudentCourseDetail from './pages/StudentCourseDetail';
import StudentQuiz from './pages/StudentQuiz';

// Faculty Pages
import FacultyDashboard from './pages/FacultyDashboard';
import FacultyAddCourse from './pages/FacultyAddCourse';
import FacultyCourseManage from './pages/FacultyCourseManage';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';

/**
 * Root Redirector
 * Sends logged-in users to their respective dashboard, or guests to /login
 */
function RootRedirect() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return <Loader message="Checking authentication..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (profile?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  if (profile?.role === 'faculty') {
    return <Navigate to="/faculty" replace />;
  }
  return <Navigate to="/student" replace />;
}

/**
 * Main Application Component
 * Sets up global routing and authentication context
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Root Redirect Route */}
          <Route path="/" element={<RootRedirect />} />

          {/* Protected Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/course/:id"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentCourseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/quiz/:id"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentQuiz />
              </ProtectedRoute>
            }
          />

          {/* Protected Faculty Routes */}
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/add-course"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyAddCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/faculty/course/:id"
            element={
              <ProtectedRoute allowedRoles={['faculty']}>
                <FacultyCourseManage />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
