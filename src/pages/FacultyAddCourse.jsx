import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { ArrowLeft, BookOpen, Sparkles, Loader2, AlertCircle } from 'lucide-react';

/**
 * FacultyAddCourse Component
 * Allows faculty members to create and publish a new course
 */
export default function FacultyAddCourse() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cloud Computing');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const categoryPresets = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'Economics',
    'Business & Finance',
    'English & Literature',
    'History',
    'Cloud Computing',
    'Artificial Intelligence',
    'Full Stack Web Development',
    'Cybersecurity',
    'Computer Science',
    'DevOps & Cloud',
    'Database Systems',
    'Electronics',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !user) return;

    setLoading(true);
    setErrorMsg('');

    try {
      const { data, error } = await supabase
        .from('courses')
        .insert([
          {
            title: title.trim(),
            category: category,
            description: description.trim(),
            faculty_id: user.id,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      // Navigate straight to the course manager to upload content
      navigate(`/faculty/course/${data.id}`);
    } catch (err) {
      console.error('Error creating course:', err);
      setErrorMsg(err.message || 'Failed to create course.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full">
          {/* Back Navigation */}
          <Link
            to="/faculty"
            className="inline-flex items-center space-x-2 text-sm font-semibold text-gray-600 hover:text-purple-600 transition mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Faculty Dashboard</span>
          </Link>

          {/* Form Card */}
          <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-10 shadow-sm">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  Create a New Course
                </h1>
                <p className="text-sm text-gray-500">
                  Fill in the course details below. Next, you can upload videos, lecture PDFs, and create quizzes.
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-6 flex items-start space-x-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AWS Cloud Architecture & Serverless Design"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-gray-50/50"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-gray-50/50 text-gray-800"
                >
                  {categoryPresets.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                  Course Overview & Description
                </label>
                <textarea
                  rows="5"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the learning objectives, course modules, prerequisites, and expected outcomes..."
                  className="w-full p-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm bg-gray-50/50 leading-relaxed"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-4 flex justify-end space-x-4">
                <Link
                  to="/faculty"
                  className="px-6 py-3 rounded-2xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={loading || !title.trim()}
                  className="px-8 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm shadow-md transition disabled:opacity-50 flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating Course...</span>
                    </>
                  ) : (
                    <span>Create & Continue &rarr;</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
