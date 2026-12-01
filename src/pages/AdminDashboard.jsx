import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  TrendingUp, 
  Trash2, 
  ShieldCheck, 
  Power, 
  CheckCircle2, 
  ExternalLink,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Cell 
} from 'recharts';

/**
 * AdminDashboard Component
 * Provides platform administrators with KPI summary metrics,
 * a Recharts enrollment analytics chart, user management (delete/deactivate),
 * and course moderation controls.
 */
export default function AdminDashboard() {
  const { user: currentAdmin } = useAuth();

  const [usersList, setUsersList] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [enrollmentsCount, setEnrollmentsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  // Fetch all system users, courses, and enrollments
  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch all user profiles
      const { data: profilesData, error: profilesErr } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesErr) throw profilesErr;
      setUsersList(profilesData || []);

      // 2. Fetch all courses with faculty profile and enrollments
      const { data: coursesData, error: coursesErr } = await supabase
        .from('courses')
        .select(`
          *,
          profiles:faculty_id (
            full_name,
            email
          ),
          enrollments (
            id
          )
        `)
        .order('created_at', { ascending: false });

      if (coursesErr) throw coursesErr;
      setCoursesList(coursesData || []);

      // 3. Fetch total enrollments count
      const { count: enrCount, error: enrErr } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true });

      if (enrErr) throw enrErr;
      setEnrollmentsCount(enrCount || 0);

    } catch (err) {
      console.error('Error fetching admin data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Toggle user active status (deactivate / activate)
  const handleToggleUserActive = async (targetUserId, currentStatus) => {
    if (targetUserId === currentAdmin?.id) {
      alert('You cannot deactivate your own admin account.');
      return;
    }

    try {
      const nextStatus = currentStatus === false ? true : false;
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: nextStatus })
        .eq('id', targetUserId);

      if (error) throw error;

      setUsersList((prev) =>
        prev.map((u) => (u.id === targetUserId ? { ...u, is_active: nextStatus } : u))
      );

      setActionMsg(`User status updated to ${nextStatus ? 'Active' : 'Deactivated'}.`);
      setTimeout(() => setActionMsg(''), 4000);
    } catch (err) {
      alert(`Failed to update user: ${err.message}`);
    }
  };

  // Delete user from profiles (cascades through DB)
  const handleDeleteUser = async (targetUserId, userName) => {
    if (targetUserId === currentAdmin?.id) {
      alert('You cannot delete your own admin account.');
      return;
    }

    if (!window.confirm(`Are you sure you want to permanently delete user "${userName}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(targetUserId);
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', targetUserId);
      if (error) throw error;

      setUsersList((prev) => prev.filter((u) => u.id !== targetUserId));
      setActionMsg(`User "${userName}" has been removed from the platform.`);
      setTimeout(() => setActionMsg(''), 4000);
    } catch (err) {
      alert(`Failed to delete user: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  // Delete course
  const handleDeleteCourse = async (courseId, courseTitle) => {
    if (!window.confirm(`Delete course "${courseTitle}" and all associated materials and quizzes?`)) {
      return;
    }

    setDeletingId(courseId);
    try {
      const { error } = await supabase.from('courses').delete().eq('id', courseId);
      if (error) throw error;

      setCoursesList((prev) => prev.filter((c) => c.id !== courseId));
      setActionMsg(`Course "${courseTitle}" removed successfully.`);
      setTimeout(() => setActionMsg(''), 4000);
    } catch (err) {
      alert(`Failed to delete course: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  // Compute KPI values
  const studentCount = usersList.filter((u) => u.role === 'student').length;
  const facultyCount = usersList.filter((u) => u.role === 'faculty').length;
  const totalCourses = coursesList.length;

  // Prepare chart dataset: enrollments per course
  const chartData = coursesList.map((c) => ({
    name: c.title.length > 18 ? c.title.substring(0, 16) + '...' : c.title,
    fullTitle: c.title,
    enrollments: c.enrollments?.length || 0,
  }));

  // Bar colors
  const barColors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-sm relative overflow-hidden">
            <div className="relative z-10">
              <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-sm mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Cloud Administrator Console</span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Platform Analytics & System Governance
              </h1>
              <p className="text-emerald-100 text-sm mt-1 max-w-2xl leading-relaxed">
                Live oversight of cloud resources, registered students and lecturers, course moderation, and enrollment engagement metrics.
              </p>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 rounded-l-full pointer-events-none transform translate-x-12" />
          </div>

          {/* Action Notification Banner */}
          {actionMsg && (
            <div className="mb-6 flex items-center space-x-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm shadow-sm transition">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span className="font-medium">{actionMsg}</span>
            </div>
          )}

          {/* 4 Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Students */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-400">Total Students</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{studentCount}</p>
              </div>
            </div>

            {/* Total Faculty */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-400">Total Faculty</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{facultyCount}</p>
              </div>
            </div>

            {/* Total Courses */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-400">Total Courses</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{totalCourses}</p>
              </div>
            </div>

            {/* Total Enrollments */}
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-400">Total Enrollments</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{enrollmentsCount}</p>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* RECHARTS: ENROLLMENTS PER COURSE BAR CHART */}
          {/* ================================================================= */}
          <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm mb-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Enrollments per Course Analytics</h2>
                <p className="text-xs text-gray-500">Live graphical comparison of student interest across all subjects</p>
              </div>
            </div>

            {chartData.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-12">
                No courses published yet to chart analytics.
              </p>
            ) : (
              <div className="w-full h-72 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white p-3 rounded-xl shadow-lg border border-gray-100 text-xs">
                              <p className="font-bold text-gray-900 mb-1">{data.fullTitle}</p>
                              <p className="text-blue-600 font-semibold">
                                {data.enrollments} Student{data.enrollments === 1 ? '' : 's'} Enrolled
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="enrollments" radius={[8, 8, 0, 0]}>
                      {chartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* ================================================================= */}
          {/* USERS MANAGEMENT TABLE */}
          {/* ================================================================= */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden mb-8">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">User Management ({usersList.length})</h2>
                <p className="text-xs text-gray-500">View registered users, deactivate accounts, or remove users</p>
              </div>
            </div>

            {loading ? (
              <div className="py-12">
                <Loader message="Loading registered users..." fullScreen={false} />
              </div>
            ) : usersList.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No registered users found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase font-semibold">
                    <tr>
                      <th className="p-4">User</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Joined Date</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {usersList.map((u) => {
                      const isSelf = u.id === currentAdmin?.id;
                      const roleBadgeStyle = {
                        admin: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                        faculty: 'bg-purple-100 text-purple-800 border-purple-200',
                        student: 'bg-blue-100 text-blue-800 border-blue-200',
                      }[u.role] || 'bg-gray-100 text-gray-800';

                      return (
                        <tr key={u.id} className="hover:bg-gray-50/60 transition">
                          <td className="p-4">
                            <p className="font-bold text-gray-900 text-sm">{u.full_name}</p>
                            <span className="text-gray-500">{u.email}</span>
                          </td>
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full font-semibold border capitalize ${roleBadgeStyle}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4">
                            {u.is_active === false ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 font-semibold border border-red-200">
                                Deactivated
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-gray-500">
                            {new Date(u.created_at).toLocaleDateString()}
                          </td>
                          <td className="p-4 text-right">
                            {!isSelf && (
                              <div className="inline-flex items-center space-x-2">
                                {/* Toggle Active/Deactivate Button */}
                                <button
                                  onClick={() => handleToggleUserActive(u.id, u.is_active)}
                                  className={`px-2.5 py-1.5 rounded-lg font-semibold text-xs border transition ${
                                    u.is_active === false
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                      : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                                  }`}
                                  title={u.is_active === false ? 'Activate User' : 'Deactivate User'}
                                >
                                  <Power className="w-3.5 h-3.5 inline mr-1" />
                                  <span>{u.is_active === false ? 'Activate' : 'Deactivate'}</span>
                                </button>

                                {/* Delete User */}
                                <button
                                  onClick={() => handleDeleteUser(u.id, u.full_name)}
                                  disabled={deletingId === u.id}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition"
                                  title="Delete User"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ================================================================= */}
          {/* ALL COURSES MODERATION TABLE */}
          {/* ================================================================= */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">All Platform Courses ({coursesList.length})</h2>
                <p className="text-xs text-gray-500">Monitor course content and faculty listings</p>
              </div>
            </div>

            {loading ? (
              <div className="py-12">
                <Loader message="Loading courses..." fullScreen={false} />
              </div>
            ) : coursesList.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">No courses available on the platform yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase font-semibold">
                    <tr>
                      <th className="p-4">Course Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Faculty Instructor</th>
                      <th className="p-4">Enrolled Count</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {coursesList.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50/60 transition">
                        <td className="p-4">
                          <p className="font-bold text-gray-900 text-sm">{c.title}</p>
                          <span className="text-gray-400 text-[11px]">
                            Created: {new Date(c.created_at).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-100">
                            {c.category}
                          </span>
                        </td>
                        <td className="p-4">
                          <p className="font-semibold text-gray-800">{c.profiles?.full_name || 'Faculty Member'}</p>
                          <span className="text-gray-500">{c.profiles?.email}</span>
                        </td>
                        <td className="p-4 font-bold text-gray-900">
                          {c.enrollments?.length || 0} Students
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center space-x-2">
                            <a
                              href={`/student/course/${c.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold flex items-center space-x-1"
                            >
                              <span>View</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>

                            <button
                              onClick={() => handleDeleteCourse(c.id, c.title)}
                              disabled={deletingId === c.id}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition"
                              title="Delete Course"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}
