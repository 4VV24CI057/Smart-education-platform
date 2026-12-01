import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  PlusCircle, 
  LayoutDashboard, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';

/**
 * Sidebar Component
 * Renders role-specific navigation menus
 */
export default function Sidebar() {
  const { profile } = useAuth();
  const role = profile?.role || 'student';

  // Navigation items based on role
  const navItems = {
    student: [
      { name: 'Browse Courses', path: '/student', icon: BookOpen },
    ],
    faculty: [
      { name: 'My Courses', path: '/faculty', icon: BookOpen },
      { name: 'Create Course', path: '/faculty/add-course', icon: PlusCircle },
    ],
    admin: [
      { name: 'Admin Dashboard', path: '/admin', icon: LayoutDashboard },
    ],
  }[role] || [];

  const linkClasses = ({ isActive }) =>
    `flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-xl transition ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex">
      <div>
        <div className="mb-6 px-3">
          <p className="text-xs uppercase font-semibold tracking-wider text-gray-400">
            {role.toUpperCase()} MENU
          </p>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.path} to={item.path} end className={linkClasses}>
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Cloud Info Box */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-4 text-xs text-blue-900">
        <div className="flex items-center space-x-2 font-semibold mb-1 text-blue-800">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span>Cloud Connected</span>
        </div>
        <p className="text-gray-600">
          Backed by Supabase PostgreSQL with real-time Row Level Security.
        </p>
      </div>
    </aside>
  );
}
