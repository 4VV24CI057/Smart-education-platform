import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { clearAllLocalAccounts } from '../lib/supabase';
import { 
  GraduationCap, 
  Mail, 
  Lock, 
  ArrowRight, 
  AlertCircle, 
  Loader2, 
  RotateCcw, 
  BookOpen, 
  UserCheck 
} from 'lucide-react';

/**
 * Login Page
 * Features dedicated Student Login and Teacher (Faculty) Login options
 */
export default function Login() {
  const [loginRole, setLoginRole] = useState('student'); // 'student' | 'faculty'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { signIn } = useAuth();
  const navigate = useNavigate();

  const isTeacher = loginRole === 'faculty';

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const result = await signIn(email, password, loginRole);
      const role = result?.profile?.role || loginRole;

      // Redirect to appropriate dashboard based on role
      if (role === 'admin') {
        navigate('/admin');
      } else if (role === 'faculty') {
        navigate('/faculty');
      } else {
        navigate('/student');
      }
    } catch (err) {
      console.error('Sign-in error:', err);
      setErrorMsg(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10">
        
        {/* Header & Logo */}
        <div className="text-center mb-6">
          <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl text-white shadow-md mb-4 transition-colors ${isTeacher ? 'bg-purple-600' : 'bg-blue-600'}`}>
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Welcome to CloudEdu
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Cloud-Based Smart Education & Learning Platform
          </p>
        </div>

        {/* Two Login Options: Student vs Teacher */}
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2 text-center">
            Choose Login Portal
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setLoginRole('student');
                setErrorMsg('');
              }}
              className={`py-3 px-3 rounded-2xl border-2 text-sm font-bold flex flex-col items-center justify-center space-y-1 transition ${
                !isTeacher
                  ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600 bg-white'
              }`}
            >
              <BookOpen className={`w-5 h-5 ${!isTeacher ? 'text-blue-600' : 'text-gray-400'}`} />
              <span>Student Login</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setLoginRole('faculty');
                setErrorMsg('');
              }}
              className={`py-3 px-3 rounded-2xl border-2 text-sm font-bold flex flex-col items-center justify-center space-y-1 transition ${
                isTeacher
                  ? 'border-purple-600 bg-purple-50 text-purple-700 shadow-sm'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600 bg-white'
              }`}
            >
              <UserCheck className={`w-5 h-5 ${isTeacher ? 'text-purple-600' : 'text-gray-400'}`} />
              <span>Teacher Login</span>
            </button>
          </div>
        </div>

        {/* Error notification banner */}
        {errorMsg && (
          <div className="mb-5 flex items-start space-x-3 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
              {isTeacher ? 'Teacher Email Address' : 'Student Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isTeacher ? 'ramesh.sharma@college.edu' : 'student@college.edu'}
                className={`w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:border-transparent text-sm text-gray-900 bg-gray-50/50 transition ${isTeacher ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:border-transparent text-sm text-gray-900 bg-gray-50/50 transition ${isTeacher ? 'focus:ring-purple-500' : 'focus:ring-blue-500'}`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 px-4 rounded-xl font-semibold text-white transition shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center space-x-2 text-sm ${
              isTeacher
                ? 'bg-purple-600 hover:bg-purple-700 active:bg-purple-800'
                : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>{isTeacher ? 'Sign In as Teacher' : 'Sign In as Student'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Teacher Credentials Helper */}
        {isTeacher && (
          <div className="mt-4 p-3 rounded-xl bg-purple-50 border border-purple-100 text-xs text-purple-800 flex items-center justify-between">
            <div>
              <span className="font-semibold block">Existing Teacher Account:</span>
              <span className="text-purple-600">ramesh.sharma@college.edu</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('ramesh.sharma@college.edu');
                setPassword('teacher123');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 transition"
            >
              Fill
            </button>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="mt-6 pt-5 border-t border-gray-100 text-center space-y-3">
          <p className="text-sm text-gray-600">
            Don't have an account yet?{' '}
            <Link to="/register" className={`font-semibold ${isTeacher ? 'text-purple-600 hover:text-purple-700' : 'text-blue-600 hover:text-blue-700'}`}>
              Create an account
            </Link>
          </p>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all local accounts and clear storage to start fresh?')) {
                clearAllLocalAccounts();
              }
            }}
            className="inline-flex items-center space-x-1 text-xs text-gray-400 hover:text-red-600 transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear all accounts & reset fresh</span>
          </button>
        </div>

      </div>
    </div>
  );
}
