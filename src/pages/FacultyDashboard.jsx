import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import { getSubjectVisual } from '../components/CourseCard';
import { 
  BookOpen, 
  Users, 
  HelpCircle, 
  PlusCircle, 
  ExternalLink, 
  Trash2, 
  Sparkles,
  Calendar,
  Upload
} from 'lucide-react';

/**
 * FacultyDashboard Component
 * Displays summary KPIs, list of courses created by the lecturer,
 * enrolled student counts, and management links.
 */
export default function FacultyDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'mine'
  const [loading, setLoading] = useState(true);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalQuizzes, setTotalQuizzes] = useState(0);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch all curriculum courses so faculty can upload materials & quizzes to any course
  const fetchFacultyData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select(`
          *,
          enrollments(id),
          quizzes(id)
        `)
        .order('created_at', { ascending: false });

      if (coursesError) throw coursesError;

      const facultyCourses = coursesData || [];
      setCourses(facultyCourses);

      // Calculate summary totals
      let studentsCount = 0;
      let quizzesCount = 0;
      facultyCourses.forEach((c) => {
        studentsCount += c.enrollments?.length || 0;
        quizzesCount += c.quizzes?.length || 0;
      });

      setTotalStudents(studentsCount);
      setTotalQuizzes(quizzesCount);
    } catch (err) {
      console.error('Error fetching faculty courses:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacultyData();
  }, [user]);

  // Delete a course
  const handleDeleteCourse = async (courseId, courseTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${courseTitle}"? All materials, quizzes, and enrollments will also be removed.`)) {
      return;
    }

    setDeletingId(courseId);
    try {
      const { error } = await supabase.from('courses').delete().eq('id', courseId);
      if (error) throw error;
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
    } catch (err) {
      alert(`Error deleting course: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-purple-700 to-indigo-800 rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-sm relative overflow-hidden">
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-sm mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Faculty Control Panel</span>
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Educator & Course Studio
                </h1>
                <p className="text-purple-100 text-sm mt-1 max-w-xl">
                  Manage your academic curriculum, upload video lectures and PDF notes to Supabase Cloud Storage, build quizzes, and review student progress.
                </p>
              </div>

              <Link
                to="/faculty/add-course"
                className="inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-white text-purple-700 hover:bg-purple-50 font-bold text-sm shadow-md transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create New Course</span>
              </Link>
            </div>
            {/* Background art */}
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 rounded-l-full pointer-events-none transform translate-x-12" />
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-400">Total Courses</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{courses.length}</p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-400">Total Enrollments</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{totalStudents}</p>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-gray-400">Quizzes Created</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{totalQuizzes}</p>
              </div>
            </div>
          </div>

          {/* Course Management Table / Grid */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Course Studio & Content Uploads</h2>
                <p className="text-xs text-gray-500 mt-0.5">Select any course to upload subject videos, PDF notes, and MCQ quizzes</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    filterMode === 'all' ? 'bg-purple-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  All Courses ({courses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('mine')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    filterMode === 'mine' ? 'bg-purple-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  My Courses ({courses.filter((c) => c.faculty_id === user?.id).length})
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-16">
                <Loader message="Loading curriculum courses..." fullScreen={false} />
              </div>
            ) : (filterMode === 'mine' ? courses.filter((c) => c.faculty_id === user?.id) : courses).length === 0 ? (
              <div className="p-12 text-center">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-gray-800">
                  {filterMode === 'mine' ? "You haven't created any personal courses yet" : 'No courses found'}
                </h3>
                <p className="text-sm text-gray-500 mt-1 mb-6">
                  Create a new course or switch to "All Courses" to upload materials.
                </p>
                <Link
                  to="/faculty/add-course"
                  className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm transition shadow-sm"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Create Course</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {(filterMode === 'mine' ? courses.filter((c) => c.faculty_id === user?.id) : courses).map((course) => {
                  const visual = getSubjectVisual(course.category);

                  return (
                    <div
                      key={course.id}
                      className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50/70 transition"
                    >
                      <div className="flex items-start space-x-4 flex-1">
                        <img
                          src={visual.imageUrl}
                          alt={`${course.category} icon`}
                          className="w-12 h-12 rounded-2xl shadow-sm border border-gray-200 object-cover flex-shrink-0 mt-0.5"
                        />

                        <div className="space-y-1 flex-1">
                          <div className="flex items-center space-x-2.5">
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                              {course.category}
                            </span>
                            <span className="text-xs text-gray-400 flex items-center space-x-1">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{new Date(course.created_at).toLocaleDateString()}</span>
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-gray-900 hover:text-purple-600 transition">
                            {course.title}
                          </h3>
                          <p className="text-xs text-gray-500 line-clamp-1 max-w-2xl">
                            {course.description || 'No description provided.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-sm">
                        <div className="text-center px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-100">
                          <span className="block font-bold text-gray-900">{course.enrollments?.length || 0}</span>
                          <span className="text-[11px] text-gray-500">Students</span>
                        </div>

                        <div className="text-center px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-100">
                          <span className="block font-bold text-gray-900">{course.quizzes?.length || 0}</span>
                          <span className="text-[11px] text-gray-500">Quizzes</span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/faculty/course/${course.id}`}
                            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-sm transition"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload & Manage</span>
                          </Link>

                          <button
                            onClick={() => handleDeleteCourse(course.id, course.title)}
                            disabled={deletingId === course.id}
                            className="p-2 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 transition border border-transparent hover:border-red-100"
                            title="Delete Course"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
