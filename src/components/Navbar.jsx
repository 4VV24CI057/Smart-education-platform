import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, LogOut, User } from 'lucide-react';

/**
 * Navbar Component
 * Displays brand logo, active user details, role badge, and logout button
 */
export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Badge color mapping by role
  const roleBadgeStyle = {
    admin: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    faculty: 'bg-purple-100 text-purple-800 border-purple-200',
    student: 'bg-blue-100 text-blue-800 border-blue-200',
  }[profile?.role || 'student'];

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Platform Name */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm group-hover:bg-blue-700 transition">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-bold text-gray-900 tracking-tight block">
                CloudEdu
              </span>
              <span className="text-xs text-gray-500 hidden sm:block">
                Smart Cloud Learning Platform
              </span>
            </div>
          </Link>

          {/* User info & Logout */}
          {user && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 border border-gray-200">
                  <User className="w-4 h-4" />
                </div>
                <div className="text-left hidden md:block">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">
                    {profile?.full_name || user.email}
                  </p>
                  <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full border mt-0.5 capitalize ${roleBadgeStyle}`}>
                    {profile?.role || 'student'}
                  </span>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition border border-transparent hover:border-red-100"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
