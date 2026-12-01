import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Award, 
  RotateCcw,
  BookOpen
} from 'lucide-react';

/**
 * StudentQuiz Component
 * Interactive MCQ quiz evaluation with instant score calculation
 * and PostgreSQL cloud results recording.
 */
export default function StudentQuiz() {
  const { id: quizId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({}); // { [questionId]: 'A' | 'B' | 'C' | 'D' }
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { score, total, submitted: true }

  // Fetch quiz and questions from Supabase
  useEffect(() => {
    const fetchQuiz = async () => {
      setLoading(true);
      try {
        // 1. Fetch quiz meta
        const { data: qData, error: qErr } = await supabase
          .from('quizzes')
          .select('*, courses(id, title)')
          .eq('id', quizId)
          .single();

        if (qErr) throw qErr;
        setQuiz(qData);

        // 2. Fetch quiz questions
        const { data: questData, error: questErr } = await supabase
          .from('quiz_questions')
          .select('*')
          .eq('quiz_id', quizId)
          .order('created_at', { ascending: true });

        if (questErr) throw questErr;
        setQuestions(questData || []);
      } catch (err) {
        console.error('Error fetching quiz:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  // Handle option select
  const handleSelectOption = (questionId, optionKey) => {
    if (result) return; // Prevent changing after submission
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  };

  // Submit quiz and calculate score
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || questions.length === 0) return;

    setSubmitting(true);
    let calculatedScore = 0;

    questions.forEach((q) => {
      if (answers[q.id] === q.correct_option) {
        calculatedScore += 1;
      }
    });

    try {
      // Record result in Supabase PostgreSQL
      const { error } = await supabase.from('quiz_results').insert([
        {
          quiz_id: quizId,
          student_id: user.id,
          score: calculatedScore,
          total_questions: questions.length,
        },
      ]);

      if (error) throw error;

      setResult({
        score: calculatedScore,
        total: questions.length,
        percentage: Math.round((calculatedScore / questions.length) * 100),
      });
    } catch (err) {
      alert(`Error saving quiz result: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Reset quiz to retake
  const handleRetake = () => {
    setAnswers({});
    setResult(null);
  };

  if (loading) {
    return <Loader message="Loading quiz questions from cloud..." />;
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Quiz Not Found</h2>
            <Link to="/student" className="mt-4 inline-block text-blue-600 font-semibold text-sm">
              &larr; Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full p-6 md:p-8">
        
        {/* Navigation */}
        <div className="flex items-center justify-between mb-6">
          <Link
            to={quiz.courses?.id ? `/student/course/${quiz.courses.id}` : '/student'}
            className="inline-flex items-center space-x-2 text-sm font-semibold text-gray-600 hover:text-blue-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Course</span>
          </Link>

          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
            {quiz.courses?.title || 'Course Quiz'}
          </span>
        </div>

        {/* Quiz Title Banner */}
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <HelpCircle className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              {quiz.title}
            </h1>
          </div>
          <p className="text-gray-500 text-sm">
            Total Questions: {questions.length} | Passing Score: 50%
          </p>
        </div>

        {/* Quiz Result Summary Card (Shown after submission) */}
        {result && (
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg mb-8 text-center">
            <Award className="w-16 h-16 mx-auto mb-3 text-amber-300" />
            <h2 className="text-2xl font-bold">Quiz Completed!</h2>
            <p className="text-blue-100 text-sm mt-1">
              Your results have been securely recorded in the cloud database.
            </p>

            <div className="inline-flex items-center space-x-6 my-6 bg-white/10 px-6 py-4 rounded-2xl backdrop-blur-sm">
              <div>
                <p className="text-xs text-blue-200 uppercase tracking-wider font-semibold">Your Score</p>
                <p className="text-3xl font-extrabold text-white mt-0.5">
                  {result.score} / {result.total}
                </p>
              </div>
              <div className="w-px h-10 bg-white/20" />
              <div>
                <p className="text-xs text-blue-200 uppercase tracking-wider font-semibold">Percentage</p>
                <p className="text-3xl font-extrabold text-white mt-0.5">
                  {result.percentage}%
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-4">
              <button
                onClick={handleRetake}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white font-semibold text-sm transition"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>

              <Link
                to={`/student/course/${quiz.courses?.id}`}
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-semibold text-sm shadow-md transition"
              >
                <BookOpen className="w-4 h-4" />
                <span>Return to Course</span>
              </Link>
            </div>
          </div>
        )}

        {/* Questions Form */}
        {questions.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-3xl p-12 text-center shadow-sm">
            <p className="text-gray-500 text-sm">
              There are no questions added to this quiz yet.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {questions.map((q, index) => {
              const selected = answers[q.id];
              const isCorrect = selected === q.correct_option;

              return (
                <div
                  key={q.id}
                  className={`bg-white border rounded-3xl p-6 shadow-sm transition ${
                    result
                      ? isCorrect
                        ? 'border-emerald-300 bg-emerald-50/20'
                        : 'border-red-300 bg-red-50/20'
                      : 'border-gray-200'
                  }`}
                >
                  {/* Question header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3">
                      <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <h3 className="text-base font-semibold text-gray-900 leading-snug">
                        {q.question}
                      </h3>
                    </div>

                    {/* Result icon if evaluated */}
                    {result && (
                      <div>
                        {isCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Options (A, B, C, D) */}
                  <div className="space-y-2.5 ml-10">
                    {[
                      { key: 'A', text: q.option_a },
                      { key: 'B', text: q.option_b },
                      { key: 'C', text: q.option_c },
                      { key: 'D', text: q.option_d },
                    ].map((opt) => {
                      const isOptionSelected = selected === opt.key;
                      const isOptionCorrect = result && opt.key === q.correct_option;

                      let optionClasses = 'border-gray-200 bg-gray-50/60 hover:bg-gray-100 text-gray-700';

                      if (result) {
                        if (isOptionCorrect) {
                          optionClasses = 'border-emerald-500 bg-emerald-100 text-emerald-900 font-semibold';
                        } else if (isOptionSelected && !isCorrect) {
                          optionClasses = 'border-red-400 bg-red-100 text-red-900 line-through';
                        }
                      } else if (isOptionSelected) {
                        optionClasses = 'border-blue-600 bg-blue-50 text-blue-900 font-semibold shadow-sm';
                      }

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={!!result}
                          onClick={() => handleSelectOption(q.id, opt.key)}
                          className={`w-full flex items-center space-x-3 p-3.5 rounded-2xl border text-sm text-left transition ${optionClasses}`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-white border border-gray-300 text-gray-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {opt.key}
                          </span>
                          <span className="flex-1">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Submit Quiz Button */}
            {!result && (
              <div className="pt-4 pb-8 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || Object.keys(answers).length === 0}
                  className="px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition disabled:opacity-50"
                >
                  {submitting ? 'Evaluating & Saving...' : 'Submit Answers'}
                </button>
              </div>
            )}
          </form>
        )}

      </main>
    </div>
  );
}
