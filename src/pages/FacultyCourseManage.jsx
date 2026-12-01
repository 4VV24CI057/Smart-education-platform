import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import { 
  ArrowLeft, 
  Upload, 
  Video, 
  FileText, 
  HelpCircle, 
  Plus, 
  Trash2, 
  Users, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  ExternalLink,
  BookOpen
} from 'lucide-react';

/**
 * FacultyCourseManage Component
 * Enables faculty to upload videos & notes to Supabase Cloud Storage,
 * build interactive MCQ quizzes, and monitor student enrollments & results.
 */
export default function FacultyCourseManage() {
  const { id: courseId } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [quizResults, setQuizResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('materials'); // 'materials' | 'quizzes' | 'students'

  // Material Upload Form State
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialType, setMaterialType] = useState('video'); // 'video' | 'pdf'
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'url'
  const [selectedFile, setSelectedFile] = useState(null);
  const [directUrl, setDirectUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  // Quiz Builder State
  const [quizTitle, setQuizTitle] = useState('');
  const [questions, setQuestions] = useState([
    { question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' }
  ]);
  const [savingQuiz, setSavingQuiz] = useState(false);
  const [quizMsg, setQuizMsg] = useState('');

  // Fetch all course data
  const loadAllData = async () => {
    setLoading(true);
    try {
      // 1. Course Details
      const { data: cData, error: cErr } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();
      if (cErr) throw cErr;
      setCourse(cData);

      // 2. Materials
      const { data: mData } = await supabase
        .from('course_materials')
        .select('*')
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });
      setMaterials(mData || []);

      // 3. Quizzes & questions
      const { data: qData } = await supabase
        .from('quizzes')
        .select('*, quiz_questions(*)')
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });
      setQuizzes(qData || []);

      // 4. Enrollments with student profile details
      const { data: eData } = await supabase
        .from('enrollments')
        .select(`
          *,
          profiles:student_id (
            full_name,
            email
          )
        `)
        .eq('course_id', courseId)
        .order('enrolled_at', { ascending: false });
      setEnrollments(eData || []);

      // 5. Quiz Results
      if (qData?.length > 0) {
        const quizIds = qData.map((q) => q.id);
        const { data: rData } = await supabase
          .from('quiz_results')
          .select(`
            *,
            profiles:student_id (
              full_name,
              email
            ),
            quizzes (
              title
            )
          `)
          .in('quiz_id', quizIds)
          .order('submitted_at', { ascending: false });
        setQuizResults(rData || []);
      }
    } catch (err) {
      console.error('Error fetching course data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [courseId]);

  // Handle uploading material to Supabase Storage & DB
  const handleMaterialUpload = async (e) => {
    e.preventDefault();
    if (!materialTitle.trim()) return;

    setUploading(true);
    setUploadMsg('');

    try {
      let finalUrl = directUrl.trim();

      if (uploadMode === 'file') {
        if (!selectedFile) {
          throw new Error('Please select a file to upload.');
        }

        const bucket = materialType === 'video' ? 'videos' : 'notes';
        const fileExt = selectedFile.name.split('.').pop();
        const safeName = selectedFile.name.replace(/[^a-zA-Z0-9.]/g, '_');
        const filePath = `${courseId}/${Date.now()}_${safeName}`;

        // Upload to Supabase Storage Bucket
        const { error: storageError } = await supabase.storage
          .from(bucket)
          .upload(filePath, selectedFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (storageError) throw storageError;

        // Retrieve public URL from bucket
        const { data: { publicUrl } } = supabase.storage
          .from(bucket)
          .getPublicUrl(filePath);

        finalUrl = publicUrl;
      }

      if (!finalUrl) {
        throw new Error('URL or file was not resolved properly.');
      }

      // Save material record in PostgreSQL
      const { error: dbError } = await supabase.from('course_materials').insert([
        {
          course_id: courseId,
          title: materialTitle.trim(),
          type: materialType,
          url: finalUrl,
        },
      ]);

      if (dbError) throw dbError;

      setUploadMsg('Material uploaded and added to course successfully!');
      setMaterialTitle('');
      setSelectedFile(null);
      setDirectUrl('');
      // Reload materials list
      const { data: mData } = await supabase
        .from('course_materials')
        .select('*')
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });
      setMaterials(mData || []);
    } catch (err) {
      console.error('Upload error:', err);
      alert(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  // Delete material
  const handleDeleteMaterial = async (matId) => {
    if (!window.confirm('Delete this material?')) return;
    try {
      const { error } = await supabase.from('course_materials').delete().eq('id', matId);
      if (error) throw error;
      setMaterials((prev) => prev.filter((m) => m.id !== matId));
    } catch (err) {
      alert(`Failed to delete material: ${err.message}`);
    }
  };

  // Add question field in Quiz Builder
  const handleAddQuestionField = () => {
    setQuestions((prev) => [
      ...prev,
      { question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' },
    ]);
  };

  // Update question field
  const handleUpdateQuestion = (index, field, value) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  // Remove question field
  const handleRemoveQuestion = (index) => {
    if (questions.length === 1) return;
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  // Save Quiz and Questions to Supabase
  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    if (!quizTitle.trim() || questions.length === 0) return;

    // Validate that questions are filled out
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim() || !q.option_a.trim() || !q.option_b.trim() || !q.option_c.trim() || !q.option_d.trim()) {
        alert(`Please fill in all options for Question #${i + 1}.`);
        return;
      }
    }

    setSavingQuiz(true);
    setQuizMsg('');

    try {
      // 1. Insert Quiz
      const { data: quizData, error: qErr } = await supabase
        .from('quizzes')
        .insert([
          {
            course_id: courseId,
            title: quizTitle.trim(),
          },
        ])
        .select()
        .single();

      if (qErr) throw qErr;

      // 2. Insert questions linked to quiz
      const questionsToInsert = questions.map((q) => ({
        quiz_id: quizData.id,
        question: q.question.trim(),
        option_a: q.option_a.trim(),
        option_b: q.option_b.trim(),
        option_c: q.option_c.trim(),
        option_d: q.option_d.trim(),
        correct_option: q.correct_option,
      }));

      const { error: questErr } = await supabase
        .from('quiz_questions')
        .insert(questionsToInsert);

      if (questErr) throw questErr;

      setQuizMsg('Quiz and all questions published successfully!');
      setQuizTitle('');
      setQuestions([
        { question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' },
      ]);

      // Reload quizzes
      const { data: qUpdated } = await supabase
        .from('quizzes')
        .select('*, quiz_questions(*)')
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });
      setQuizzes(qUpdated || []);
    } catch (err) {
      console.error('Quiz creation error:', err);
      alert(`Failed to save quiz: ${err.message}`);
    } finally {
      setSavingQuiz(false);
    }
  };

  // Delete Quiz
  const handleDeleteQuiz = async (quizIdToDelete) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    try {
      const { error } = await supabase.from('quizzes').delete().eq('id', quizIdToDelete);
      if (error) throw error;
      setQuizzes((prev) => prev.filter((q) => q.id !== quizIdToDelete));
    } catch (err) {
      alert(`Error deleting quiz: ${err.message}`);
    }
  };

  if (loading) {
    return <Loader message="Loading course studio..." />;
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Course Not Found</h2>
            <Link to="/faculty" className="mt-4 inline-block text-purple-600 font-semibold text-sm">
              &larr; Back to Faculty Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {/* Back link */}
          <Link
            to="/faculty"
            className="inline-flex items-center space-x-2 text-sm font-semibold text-gray-600 hover:text-purple-600 transition mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Courses</span>
          </Link>

          {/* Course Studio Header */}
          <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm mb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                  {course.category}
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight mt-2">
                  {course.title}
                </h1>
                <p className="text-gray-600 text-sm mt-1 max-w-3xl">
                  {course.description || 'No description provided.'}
                </p>
              </div>

              {/* View as Student shortcut */}
              <Link
                to={`/student/course/${course.id}`}
                target="_blank"
                className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-xs shadow-sm transition self-start md:self-auto"
              >
                <span>Preview Student View</span>
                <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
              </Link>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-2 border-b border-gray-200 mb-8 overflow-x-auto">
            <button
              onClick={() => setActiveTab('materials')}
              className={`flex items-center space-x-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition ${
                activeTab === 'materials'
                  ? 'border-purple-600 text-purple-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Course Materials ({materials.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('quizzes')}
              className={`flex items-center space-x-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition ${
                activeTab === 'quizzes'
                  ? 'border-purple-600 text-purple-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>Quizzes & Questions ({quizzes.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('students')}
              className={`flex items-center space-x-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition ${
                activeTab === 'students'
                  ? 'border-purple-600 text-purple-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Enrolled Students ({enrollments.length})</span>
            </button>
          </div>

          {/* ================================================================= */}
          {/* TAB 1: COURSE MATERIALS (VIDEOS & PDF NOTES) */}
          {/* ================================================================= */}
          {activeTab === 'materials' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Upload Form Card */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center space-x-2.5 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-gray-900">Upload to Cloud</h2>
                </div>

                {uploadMsg && (
                  <div className="mb-4 flex items-center space-x-2 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{uploadMsg}</span>
                  </div>
                )}

                <form onSubmit={handleMaterialUpload} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                      Material Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={materialTitle}
                      onChange={(e) => setMaterialTitle(e.target.value)}
                      placeholder="e.g. Lecture 1: Cloud Fundamentals"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                      Type *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMaterialType('video')}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition ${
                          materialType === 'video'
                            ? 'bg-purple-50 border-purple-600 text-purple-700'
                            : 'border-gray-200 text-gray-600'
                        }`}
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Video (Bucket)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMaterialType('pdf')}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition ${
                          materialType === 'pdf'
                            ? 'bg-purple-50 border-purple-600 text-purple-700'
                            : 'border-gray-200 text-gray-600'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>PDF Notes</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                      Source
                    </label>
                    <div className="flex space-x-2 text-xs mb-2">
                      <button
                        type="button"
                        onClick={() => setUploadMode('file')}
                        className={`px-3 py-1 rounded-lg font-medium transition ${
                          uploadMode === 'file' ? 'bg-gray-800 text-white' : 'text-gray-500 bg-gray-100'
                        }`}
                      >
                        Upload Local File
                      </button>
                      <button
                        type="button"
                        onClick={() => setUploadMode('url')}
                        className={`px-3 py-1 rounded-lg font-medium transition ${
                          uploadMode === 'url' ? 'bg-gray-800 text-white' : 'text-gray-500 bg-gray-100'
                        }`}
                      >
                        Direct URL Link
                      </button>
                    </div>

                    {uploadMode === 'file' ? (
                      <div className="border-2 border-dashed border-gray-200 rounded-2xl p-4 text-center hover:border-purple-400 transition bg-gray-50/50">
                        <input
                          type="file"
                          required={uploadMode === 'file'}
                          accept={materialType === 'video' ? 'video/*' : 'application/pdf'}
                          onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                          className="w-full text-xs text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                        />
                        <p className="text-[11px] text-gray-400 mt-2">
                          Directly uploads to Supabase Storage '{materialType === 'video' ? 'videos' : 'notes'}' bucket
                        </p>
                      </div>
                    ) : (
                      <input
                        type="url"
                        required={uploadMode === 'url'}
                        value={directUrl}
                        onChange={(e) => setDirectUrl(e.target.value)}
                        placeholder={materialType === 'video' ? 'https://www.youtube.com/watch?v=... or lecture.mp4' : 'https://.../study-notes.pdf'}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50"
                      />
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={uploading}
                    className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs transition shadow-md disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Uploading to Cloud...</span>
                      </>
                    ) : (
                      <span>Upload Material</span>
                    )}
                  </button>
                </form>
              </div>

              {/* Uploaded Materials List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                  <h3 className="text-base font-bold text-gray-900 mb-4">
                    Published Course Materials ({materials.length})
                  </h3>

                  {materials.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-8">
                      No materials uploaded yet. Use the upload form on the left to add your first lecture video or notes.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {materials.map((mat) => (
                        <div
                          key={mat.id}
                          className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-gray-100/70 transition"
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                              mat.type === 'video' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                            }`}>
                              {mat.type === 'video' ? <Video className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-800">{mat.title}</p>
                              <span className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">
                                {mat.type} • Cloud Storage
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <a
                              href={mat.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-white transition flex items-center space-x-1"
                            >
                              <span>Preview</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>

                            <button
                              onClick={() => handleDeleteMaterial(mat.id)}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                              title="Delete Material"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: QUIZZES & MCQ BUILDER */}
          {/* ================================================================= */}
          {activeTab === 'quizzes' && (
            <div className="space-y-8">
              {/* Create New Quiz Form */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center space-x-2.5 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Create MCQ Quiz</h2>
                    <p className="text-xs text-gray-500">
                      Add multiple-choice questions with 4 options and mark the correct answer.
                    </p>
                  </div>
                </div>

                {quizMsg && (
                  <div className="mb-6 flex items-center space-x-2 p-3.5 rounded-xl bg-emerald-50 text-emerald-800 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>{quizMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSaveQuiz} className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                      Quiz Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={quizTitle}
                      onChange={(e) => setQuizTitle(e.target.value)}
                      placeholder="e.g. Unit 1 Assessment: Cloud Models (IaaS, PaaS, SaaS)"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50"
                    />
                  </div>

                  {/* Questions Builder */}
                  <div className="space-y-6 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                        Questions ({questions.length})
                      </p>
                      <button
                        type="button"
                        onClick={handleAddQuestionField}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 text-xs font-semibold hover:bg-purple-100 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Question</span>
                      </button>
                    </div>

                    {questions.map((q, qIndex) => (
                      <div
                        key={qIndex}
                        className="bg-gray-50/70 border border-gray-200 rounded-2xl p-5 space-y-4 relative"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                            Question #{qIndex + 1}
                          </span>
                          {questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveQuestion(qIndex)}
                              className="text-red-500 hover:text-red-700 p-1 rounded-lg text-xs"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div>
                          <input
                            type="text"
                            required
                            value={q.question}
                            onChange={(e) => handleUpdateQuestion(qIndex, 'question', e.target.value)}
                            placeholder="Enter the question statement..."
                            className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                        </div>

                        {/* Options A, B, C, D */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {['A', 'B', 'C', 'D'].map((optKey) => (
                            <div key={optKey} className="flex items-center space-x-2">
                              <span className="w-6 h-6 rounded-lg bg-gray-200 text-gray-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                {optKey}
                              </span>
                              <input
                                type="text"
                                required
                                value={q[`option_${optKey.toLowerCase()}`]}
                                onChange={(e) =>
                                  handleUpdateQuestion(qIndex, `option_${optKey.toLowerCase()}`, e.target.value)
                                }
                                placeholder={`Option ${optKey}`}
                                className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                              />
                            </div>
                          ))}
                        </div>

                        {/* Correct Option Selector */}
                        <div className="flex items-center space-x-3 pt-2">
                          <span className="text-xs font-semibold text-gray-700">Correct Option:</span>
                          <div className="flex space-x-2">
                            {['A', 'B', 'C', 'D'].map((optKey) => (
                              <button
                                key={optKey}
                                type="button"
                                onClick={() => handleUpdateQuestion(qIndex, 'correct_option', optKey)}
                                className={`w-8 h-8 rounded-xl text-xs font-bold transition ${
                                  q.correct_option === optKey
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                                }`}
                              >
                                {optKey}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Submit Quiz */}
                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      disabled={savingQuiz}
                      className="px-8 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm shadow-md transition disabled:opacity-50 flex items-center space-x-2"
                    >
                      {savingQuiz ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Saving Quiz to Cloud...</span>
                        </>
                      ) : (
                        <span>Publish Quiz & Questions</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Existing Quizzes Table */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 mb-4">
                  Active Quizzes for this Course ({quizzes.length})
                </h3>

                {quizzes.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">
                    No quizzes created yet. Use the form above to build and publish your first quiz.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {quizzes.map((quiz) => (
                      <div
                        key={quiz.id}
                        className="py-4 flex items-center justify-between hover:bg-gray-50/70 transition px-2 rounded-xl"
                      >
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">{quiz.title}</h4>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {quiz.quiz_questions?.length || 0} Multiple-Choice Questions
                          </p>
                        </div>

                        <div className="flex items-center space-x-3">
                          <Link
                            to={`/student/quiz/${quiz.id}`}
                            target="_blank"
                            className="text-xs font-semibold text-purple-600 hover:text-purple-700"
                          >
                            Preview Quiz &rarr;
                          </Link>

                          <button
                            onClick={() => handleDeleteQuiz(quiz.id)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                            title="Delete Quiz"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: ENROLLED STUDENTS & RESULTS */}
          {/* ================================================================= */}
          {activeTab === 'students' && (
            <div className="space-y-8">
              {/* Enrolled Students Table */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center space-x-2.5 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Enrolled Students ({enrollments.length})</h2>
                    <p className="text-xs text-gray-500">Students actively registered for this course</p>
                  </div>
                </div>

                {enrollments.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">
                    No students have enrolled in this course yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase font-semibold">
                        <tr>
                          <th className="p-3 rounded-l-xl">Student Name</th>
                          <th className="p-3">Email Address</th>
                          <th className="p-3 rounded-r-xl">Enrolled Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {enrollments.map((enr) => (
                          <tr key={enr.id} className="hover:bg-gray-50/50">
                            <td className="p-3 font-semibold text-gray-900">
                              {enr.profiles?.full_name || 'Student'}
                            </td>
                            <td className="p-3 text-gray-600">{enr.profiles?.email}</td>
                            <td className="p-3 text-gray-400">
                              {new Date(enr.enrolled_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Quiz Results Table */}
              <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center space-x-2.5 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Quiz Submissions & Scores</h2>
                    <p className="text-xs text-gray-500">Student performance results recorded in cloud database</p>
                  </div>
                </div>

                {quizResults.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">
                    No quiz submissions recorded yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase font-semibold">
                        <tr>
                          <th className="p-3 rounded-l-xl">Student Name</th>
                          <th className="p-3">Quiz Name</th>
                          <th className="p-3">Score</th>
                          <th className="p-3">Percentage</th>
                          <th className="p-3 rounded-r-xl">Submission Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {quizResults.map((res) => {
                          const pct = Math.round((res.score / res.total_questions) * 100);
                          return (
                            <tr key={res.id} className="hover:bg-gray-50/50">
                              <td className="p-3 font-semibold text-gray-900">
                                {res.profiles?.full_name || 'Student'}
                              </td>
                              <td className="p-3 text-gray-700">{res.quizzes?.title || 'Quiz'}</td>
                              <td className="p-3 font-bold text-gray-900">
                                {res.score} / {res.total_questions}
                              </td>
                              <td className="p-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full font-bold ${
                                    pct >= 50
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                      : 'bg-red-50 text-red-700 border border-red-100'
                                  }`}
                                >
                                  {pct}%
                                </span>
                              </td>
                              <td className="p-3 text-gray-400">
                                {new Date(res.submitted_at).toLocaleDateString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
