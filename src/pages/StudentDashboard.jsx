import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import CourseCard from '../components/CourseCard';
import Loader from '../components/Loader';
import { Search, BookOpen, CheckCircle, Sparkles, Filter } from 'lucide-react';

/**
 * StudentDashboard Component
 * Allows students to browse all courses, search in real-time,
 * view their enrolled courses, and enroll in new courses.
 */
export default function StudentDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'enrolled'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [notification, setNotification] = useState('');

  // Fetch all courses and the student's enrollments from Supabase
  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch courses with faculty profile details
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select(`
          *,
          profiles:faculty_id (
            full_name,
            email
          )
        `)
        .order('created_at', { ascending: false });

      if (coursesError) throw coursesError;
      setCourses(coursesData || []);

      // 2. Fetch current user's enrollments
      if (user) {
        const { data: enrollmentsData, error: enrollError } = await supabase
          .from('enrollments')
          .select('course_id')
          .eq('student_id', user.id);

        if (enrollError) throw enrollError;
        const enrolledSet = new Set((enrollmentsData || []).map((e) => e.course_id));
        setEnrolledCourseIds(enrolledSet);
      }
    } catch (err) {
      console.error('Error fetching student courses:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  // Handle student enrollment
  const handleEnroll = async (courseId, courseTitle) => {
    if (!user) return;
    setEnrollingId(courseId);
    try {
      const { error } = await supabase.from('enrollments').insert([
        {
          course_id: courseId,
          student_id: user.id,
        },
      ]);

      if (error) throw error;

      // Update local state immediately
      setEnrolledCourseIds((prev) => new Set([...prev, courseId]));
      setNotification(`Enrolled in "${courseTitle}" successfully!`);
      setTimeout(() => setNotification(''), 4000);
    } catch (err) {
      console.error('Enrollment error:', err.message);
      setNotification(`Failed to enroll: ${err.message}`);
    } finally {
      setEnrollingId(null);
    }
  };

  // Distinct categories list
  const categories = ['All', ...new Set(courses.map((c) => c.category).filter(Boolean))];

  // Instant search and tab filtering
  const filteredCourses = courses.filter((course) => {
    // Tab filter
    if (activeTab === 'enrolled' && !enrolledCourseIds.has(course.id)) {
      return false;
    }
    // Category filter
    if (selectedCategory !== 'All' && course.category !== selectedCategory) {
      return false;
    }
    // Search query filter
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    const matchTitle = course.title?.toLowerCase().includes(query);
    const matchDesc = course.description?.toLowerCase().includes(query);
    const matchCat = course.category?.toLowerCase().includes(query);
    const matchFaculty = course.profiles?.full_name?.toLowerCase().includes(query);

    return matchTitle || matchDesc || matchCat || matchFaculty;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {/* Welcome Banner */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-sm relative overflow-hidden">
            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-sm mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Student Learning Portal</span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Expand Your Knowledge Today
              </h1>
              <p className="text-blue-100 text-sm mt-2 leading-relaxed">
                Discover courses taught by faculty, stream recorded lectures, download study notes, and test your skills with quizzes.
              </p>
            </div>
            {/* Background decoration */}
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 rounded-l-full pointer-events-none transform translate-x-12" />
          </div>

          {/* Success Notification Alert */}
          {notification && (
            <div className="mb-6 flex items-center space-x-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm shadow-sm transition">
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span className="font-medium">{notification}</span>
            </div>
          )}

          {/* Search, Filter & Tabs Bar */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-6 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Tabs */}
            <div className="flex items-center space-x-2 w-full md:w-auto">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  activeTab === 'all'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                All Courses ({courses.length})
              </button>
              <button
                onClick={() => setActiveTab('enrolled')}
                className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  activeTab === 'enrolled'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                My Courses ({enrolledCourseIds.size})
              </button>
            </div>

            {/* Instant Search Bar */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, topics..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-gray-50/50"
              />
            </div>

            {/* Category Filter */}
            {categories.length > 2 && (
              <div className="flex items-center space-x-2 w-full md:w-auto">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Courses Grid */}
          {loading ? (
            <div className="py-12">
              <Loader message="Loading courses from cloud..." fullScreen={false} />
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-3xl p-12 text-center max-w-md mx-auto my-6 shadow-sm">
              <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800">
                {activeTab === 'enrolled' ? 'No Enrolled Courses Yet' : 'No Courses Found'}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {activeTab === 'enrolled'
                  ? 'Switch to "All Courses" above to explore and enroll in courses.'
                  : 'Try adjusting your search query or category filter.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => {
                const isEnrolled = enrolledCourseIds.has(course.id);
                return (
                  <div key={course.id} className="relative flex flex-col">
                    <CourseCard
                      course={course}
                      isEnrolled={isEnrolled}
                      actionUrl={`/student/course/${course.id}`}
                      actionText={isEnrolled ? 'Open Course' : 'View Details'}
                    />
                    {!isEnrolled && (
                      <button
                        onClick={() => handleEnroll(course.id, course.title)}
                        disabled={enrollingId === course.id}
                        className="mt-2 w-full py-2 px-4 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition disabled:opacity-50"
                      >
                        {enrollingId === course.id ? 'Enrolling...' : '+ Quick Enroll'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
