import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import { getSubjectVisual } from '../components/CourseCard';
import { downloadNotesFile } from '../lib/downloadHelper';
import { 
  ArrowLeft, 
  Video, 
  FileText, 
  HelpCircle, 
  Star, 
  User, 
  Download, 
  PlayCircle, 
  CheckCircle, 
  Award,
  Send,
  ExternalLink
} from 'lucide-react';

/**
 * StudentCourseDetail Component
 * Displays videos, PDF notes, quiz links, and student reviews for a course
 */
export default function StudentCourseDetail() {
  const { id: courseId } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [quizResults, setQuizResults] = useState({});
  const [reviews, setReviews] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);

  // Active video player state
  const [activeVideoUrl, setActiveVideoUrl] = useState(null);
  const [activeVideoTitle, setActiveVideoTitle] = useState('');

  // Review submission state
  const [newRating, setNewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState('');

  // Fetch course details, materials, quizzes, and reviews
  const loadCourseData = async () => {
    setLoading(true);
    try {
      // 1. Fetch course details & faculty info
      const { data: courseData, error: courseErr } = await supabase
        .from('courses')
        .select(`
          *,
          profiles:faculty_id (
            full_name,
            email
          )
        `)
        .eq('id', courseId)
        .single();

      if (courseErr) throw courseErr;
      setCourse(courseData);

      // 2. Check enrollment
      if (user) {
        const { data: enrollData } = await supabase
          .from('enrollments')
          .select('id')
          .eq('course_id', courseId)
          .eq('student_id', user.id)
          .maybeSingle();

        setIsEnrolled(!!enrollData);
      }

      // 3. Fetch course materials (videos & PDFs)
      const { data: matData, error: matErr } = await supabase
        .from('course_materials')
        .select('*')
        .eq('course_id', courseId)
        .order('created_at', { ascending: true });

      if (matErr) throw matErr;
      setMaterials(matData || []);

      // Set default active video if available
      const firstVideo = (matData || []).find((m) => m.type === 'video');
      if (firstVideo) {
        setActiveVideoUrl(firstVideo.url);
        setActiveVideoTitle(firstVideo.title);
      }

      // 4. Fetch quizzes for this course
      const { data: quizData, error: quizErr } = await supabase
        .from('quizzes')
        .select('*')
        .eq('course_id', courseId);

      if (quizErr) throw quizErr;
      setQuizzes(quizData || []);

      // 5. Fetch student's existing quiz results if logged in
      if (user && quizData?.length > 0) {
        const quizIds = quizData.map((q) => q.id);
        const { data: resData } = await supabase
          .from('quiz_results')
          .select('*')
          .in('quiz_id', quizIds)
          .eq('student_id', user.id);

        const resultsMap = {};
        (resData || []).forEach((r) => {
          resultsMap[r.quiz_id] = r;
        });
        setQuizResults(resultsMap);
      }

      // 6. Fetch reviews with student names
      const { data: reviewData, error: revErr } = await supabase
        .from('reviews')
        .select(`
          *,
          profiles:student_id (
            full_name
          )
        `)
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });

      if (revErr) throw revErr;
      setReviews(reviewData || []);

    } catch (err) {
      console.error('Error loading course details:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourseData();
  }, [courseId, user]);

  // Handle enrolling from the course page
  const handleEnroll = async () => {
    if (!user) return;
    try {
      const { error } = await supabase.from('enrollments').insert([
        {
          course_id: courseId,
          student_id: user.id,
        },
      ]);
      if (error) throw error;
      setIsEnrolled(true);
    } catch (err) {
      alert(`Enrollment failed: ${err.message}`);
    }
  };

  // Submit a new rating & review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReviewText.trim() || !user) return;

    setSubmittingReview(true);
    try {
      const { error } = await supabase.from('reviews').insert([
        {
          course_id: courseId,
          student_id: user.id,
          rating: newRating,
          review_text: newReviewText.trim(),
        },
      ]);

      if (error) throw error;

      setNewReviewText('');
      setReviewSuccess('Review submitted successfully!');
      setTimeout(() => setReviewSuccess(''), 4000);
      loadCourseData(); // reload reviews
    } catch (err) {
      alert(`Error submitting review: ${err.message}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <Loader message="Loading course content from cloud..." />;
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Course Not Found</h2>
            <Link to="/student" className="mt-4 inline-block text-blue-600 font-semibold text-sm">
              &larr; Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const videos = materials.filter((m) => m.type === 'video');
  const notes = materials.filter((m) => m.type === 'pdf');

  // Compute average rating
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  // Subject visual theme according to course category
  const visual = getSubjectVisual(course.category);

  // Convert YouTube URLs to embeddable iframe URLs if applicable
  const getYouTubeEmbedUrl = (url = '') => {
    try {
      if (url.includes('youtube.com/watch')) {
        const parsed = new URL(url);
        const videoId = parsed.searchParams.get('v');
        if (videoId) return `https://www.youtube.com/embed/${videoId}?rel=0`;
      }
      if (url.includes('youtu.be/')) {
        const videoId = url.split('youtu.be/')[1]?.split(/[?&]/)[0];
        if (videoId) return `https://www.youtube.com/embed/${videoId}?rel=0`;
      }
      if (url.includes('youtube.com/embed/')) {
        return url;
      }
    } catch {
      return null;
    }
    return null;
  };

  const activeEmbedUrl = activeVideoUrl ? getYouTubeEmbedUrl(activeVideoUrl) : null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {/* Back Navigation */}
          <Link
            to="/student"
            className="inline-flex items-center space-x-2 text-sm font-semibold text-gray-600 hover:text-blue-600 transition mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Courses</span>
          </Link>

          {/* Course Header Banner with Subject Image Icon & Gradient */}
          <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm mb-8">
            <div className={`bg-gradient-to-r ${visual.gradient} p-6 sm:p-8 text-white relative overflow-hidden`}>
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start space-x-4 sm:space-x-5">
                  <img
                    src={visual.imageUrl}
                    alt={`${course.category || 'Course'} icon`}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl shadow-lg border-2 border-white/40 bg-white/10 object-cover flex-shrink-0"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/20">
                        {course.category || 'General'}
                      </span>
                      {avgRating && (
                        <div className="flex items-center space-x-1 text-xs font-bold bg-white text-amber-700 px-3 py-1 rounded-full shadow-sm">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{avgRating} ({reviews.length} reviews)</span>
                        </div>
                      )}
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {course.title}
                    </h1>
                    <p className="text-white/90 text-sm mt-2 max-w-3xl leading-relaxed">
                      {course.description || 'Comprehensive curriculum with video lectures, downloadable notes, and quizzes.'}
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-white/80 mt-3.5">
                      <User className="w-4 h-4" />
                      <span>Instructor: <strong className="text-white font-semibold">{course.profiles?.full_name || 'Faculty Professor'}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Enrollment Button / Status */}
                <div className="flex-shrink-0">
                  {isEnrolled ? (
                    <div className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-white text-emerald-800 text-sm font-bold shadow-md">
                      <CheckCircle className="w-5 h-5 text-emerald-600" />
                      <span>Enrolled in this Course</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleEnroll}
                      className="px-6 py-3.5 rounded-2xl bg-white text-blue-700 hover:bg-blue-50 font-bold text-sm shadow-lg transition"
                    >
                      Enroll Now (Free)
                    </button>
                  )}
                </div>
              </div>

              {/* Decorative background circle */}
              <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/10 rounded-l-full pointer-events-none transform translate-x-12" />
            </div>
          </div>

          {/* Main Course Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left 2 Cols: Video Player & Lectures */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Lecture Videos Section */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <Video className="w-6 h-6 text-blue-600" />
                  <h2 className="text-lg font-bold text-gray-900">Lecture Videos</h2>
                </div>

                {videos.length === 0 ? (
                  <p className="text-sm text-gray-500 py-6 text-center">
                    No lecture videos uploaded yet by the instructor.
                  </p>
                ) : (
                  <div>
                    {/* Active Video Player (Supports YouTube Embeds & Direct Video Files) */}
                    {activeVideoUrl && (
                      <div className="mb-6">
                        <div className="bg-black rounded-2xl overflow-hidden aspect-video shadow-md">
                          {activeEmbedUrl ? (
                            <iframe
                              key={activeEmbedUrl}
                              src={activeEmbedUrl}
                              title={activeVideoTitle}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                            />
                          ) : (
                            <video
                              key={activeVideoUrl}
                              controls
                              className="w-full h-full"
                              src={activeVideoUrl}
                            >
                              Your browser does not support HTML5 video streaming.
                            </video>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                          <p className="text-sm font-semibold text-gray-800 flex items-center space-x-2">
                            <PlayCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                            <span>Currently Playing: {activeVideoTitle}</span>
                          </p>
                          <a
                            href={activeVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                          >
                            <span>Open Video</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Playlist of Videos */}
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                        All Video Lessons ({videos.length})
                      </p>
                      {videos.map((vid, idx) => (
                        <button
                          key={vid.id}
                          onClick={() => {
                            setActiveVideoUrl(vid.url);
                            setActiveVideoTitle(vid.title);
                          }}
                          className={`w-full flex items-center justify-between p-3.5 rounded-xl text-left text-sm transition ${
                            activeVideoUrl === vid.url
                              ? 'bg-blue-50 border border-blue-200 text-blue-900 font-semibold'
                              : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                              {idx + 1}
                            </span>
                            <span>{vid.title}</span>
                          </div>
                          <PlayCircle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Study Notes (PDF) Section */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <FileText className="w-6 h-6 text-purple-600" />
                  <h2 className="text-lg font-bold text-gray-900">Study Notes & PDFs</h2>
                </div>

                {notes.length === 0 ? (
                  <p className="text-sm text-gray-500 py-6 text-center">
                    No downloadable notes uploaded yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notes.map((pdf) => (
                      <div
                        key={pdf.id}
                        className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-gray-100/70 transition"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{pdf.title}</p>
                            <span className="text-xs text-gray-400">PDF Document (Cloud Storage)</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => downloadNotesFile(pdf.title, course.title, pdf.url)}
                            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-sm transition active:scale-95"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download Notes</span>
                          </button>

                          <a
                            href={pdf.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded-lg transition"
                            title="Preview online"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Right Col: Quizzes & Reviews */}
            <div className="space-y-8">
              
              {/* Quizzes Box */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <HelpCircle className="w-6 h-6 text-emerald-600" />
                  <h2 className="text-lg font-bold text-gray-900">Course Quizzes</h2>
                </div>

                {quizzes.length === 0 ? (
                  <p className="text-sm text-gray-500 py-4 text-center">
                    No quizzes created for this course yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {quizzes.map((quiz) => {
                      const prevResult = quizResults[quiz.id];
                      return (
                        <div
                          key={quiz.id}
                          className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50 flex flex-col justify-between space-y-3"
                        >
                          <div>
                            <h4 className="font-semibold text-gray-800 text-sm">{quiz.title}</h4>
                            {prevResult ? (
                              <div className="flex items-center space-x-1.5 text-xs text-emerald-700 font-medium mt-1">
                                <Award className="w-4 h-4 text-emerald-600" />
                                <span>Previous Score: {prevResult.score} / {prevResult.total_questions}</span>
                              </div>
                            ) : (
                              <p className="text-xs text-gray-400 mt-1">Not attempted yet</p>
                            )}
                          </div>

                          <Link
                            to={`/student/quiz/${quiz.id}`}
                            className="w-full text-center py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow-sm"
                          >
                            {prevResult ? 'Retake Quiz' : 'Attend Quiz'}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Reviews & Ratings Box */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                  <h2 className="text-lg font-bold text-gray-900">Reviews & Feedback</h2>
                </div>

                {/* Submit Review Form */}
                <form onSubmit={handleSubmitReview} className="mb-6 pb-6 border-b border-gray-100">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                    Leave Your Rating
                  </p>

                  {/* 1-5 Star Picker */}
                  <div className="flex items-center space-x-1.5 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setNewRating(star)}
                        className="p-1 hover:scale-110 transition focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= newRating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-semibold text-gray-600 ml-2">
                      {newRating} / 5 Stars
                    </span>
                  </div>

                  {/* Feedback Textarea */}
                  <textarea
                    rows="3"
                    required
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    placeholder="Write your feedback about this course..."
                    className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50/50"
                  />

                  {reviewSuccess && (
                    <p className="text-xs text-emerald-600 font-medium mt-1">
                      {reviewSuccess}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="mt-2.5 w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition shadow-sm disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submittingReview ? 'Submitting...' : 'Post Review'}</span>
                  </button>
                </form>

                {/* List of Reviews */}
                <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                  {reviews.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-2">
                      No reviews posted yet. Be the first to review!
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div key={rev.id} className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-semibold text-gray-800">
                            {rev.profiles?.full_name || 'Student'}
                          </span>
                          <div className="flex items-center space-x-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < rev.rating
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-600 leading-relaxed">{rev.review_text}</p>
                      </div>
                    ))
                  )}
                </div>

              </div>

            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
