import React from 'react';
import { Link } from 'react-router-dom';
import {
  Cloud,
  Cpu,
  Code2,
  ShieldCheck,
  Binary,
  Server,
  BookOpen,
  ChevronRight,
  Video,
  FileText,
  Atom,
  FlaskConical,
  Dna,
  Sigma,
  TrendingUp,
  Landmark,
  BookMarked,
  ScrollText,
  Database,
  Microchip
} from 'lucide-react';

/**
 * Returns icon, image URL, gradient, and visual theme according to course subject/category
 */
export function getSubjectVisual(category = '') {
  const cat = category.toLowerCase();

  if (cat.includes('math') || cat.includes('calculus') || cat.includes('algebra') || cat.includes('statistic')) {
    return {
      icon: Sigma,
      imageUrl: '/course-icons/mathematics.svg',
      gradient: 'from-indigo-600 to-cyan-500',
      badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    };
  }
  if (cat.includes('physic') || cat.includes('quantum') || cat.includes('mechanic')) {
    return {
      icon: Atom,
      imageUrl: '/course-icons/physics.svg',
      gradient: 'from-sky-600 to-violet-600',
      badgeBg: 'bg-sky-50 text-sky-700 border-sky-100',
    };
  }
  if (cat.includes('chem')) {
    return {
      icon: FlaskConical,
      imageUrl: '/course-icons/chemistry.svg',
      gradient: 'from-emerald-600 to-teal-600',
      badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    };
  }
  if (cat.includes('bio') || cat.includes('genetic')) {
    return {
      icon: Dna,
      imageUrl: '/course-icons/biology.svg',
      gradient: 'from-green-600 to-lime-600',
      badgeBg: 'bg-green-50 text-green-700 border-green-100',
    };
  }
  if (cat.includes('devops') || cat.includes('docker') || cat.includes('kubernetes')) {
    return {
      icon: Server,
      imageUrl: '/course-icons/devops.svg',
      gradient: 'from-violet-600 to-blue-600',
      badgeBg: 'bg-violet-50 text-violet-700 border-violet-100',
    };
  }
  if (cat.includes('cloud') || cat.includes('aws')) {
    return {
      icon: Cloud,
      imageUrl: '/course-icons/cloud.svg',
      gradient: 'from-blue-600 to-cyan-500',
      badgeBg: 'bg-blue-50 text-blue-700 border-blue-100',
    };
  }
  if (cat.includes('ai') || cat.includes('intelligence') || cat.includes('machine')) {
    return {
      icon: Cpu,
      imageUrl: '/course-icons/ai.svg',
      gradient: 'from-purple-600 to-pink-600',
      badgeBg: 'bg-purple-50 text-purple-700 border-purple-100',
    };
  }
  if (cat.includes('web') || cat.includes('stack') || cat.includes('react')) {
    return {
      icon: Code2,
      imageUrl: '/course-icons/webdev.svg',
      gradient: 'from-emerald-600 to-blue-600',
      badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    };
  }
  if (cat.includes('cyber') || cat.includes('security') || cat.includes('hack')) {
    return {
      icon: ShieldCheck,
      imageUrl: '/course-icons/cybersecurity.svg',
      gradient: 'from-red-600 to-rose-700',
      badgeBg: 'bg-rose-50 text-rose-700 border-rose-100',
    };
  }
  if (cat.includes('database') || cat.includes('sql')) {
    return {
      icon: Database,
      imageUrl: '/course-icons/database.svg',
      gradient: 'from-teal-700 to-sky-600',
      badgeBg: 'bg-teal-50 text-teal-700 border-teal-100',
    };
  }
  if (cat.includes('electron') || cat.includes('microprocessor') || cat.includes('digital')) {
    return {
      icon: Microchip,
      imageUrl: '/course-icons/electronics.svg',
      gradient: 'from-slate-700 to-slate-900',
      badgeBg: 'bg-slate-100 text-slate-800 border-slate-200',
    };
  }
  if (cat.includes('econ')) {
    return {
      icon: TrendingUp,
      imageUrl: '/course-icons/economics.svg',
      gradient: 'from-sky-700 to-emerald-700',
      badgeBg: 'bg-sky-50 text-sky-700 border-sky-100',
    };
  }
  if (cat.includes('finance') || cat.includes('business') || cat.includes('account')) {
    return {
      icon: Landmark,
      imageUrl: '/course-icons/finance.svg',
      gradient: 'from-amber-700 to-yellow-500',
      badgeBg: 'bg-amber-50 text-amber-800 border-amber-100',
    };
  }
  if (cat.includes('english') || cat.includes('literature') || cat.includes('writing')) {
    return {
      icon: BookMarked,
      imageUrl: '/course-icons/literature.svg',
      gradient: 'from-pink-700 to-purple-600',
      badgeBg: 'bg-pink-50 text-pink-700 border-pink-100',
    };
  }
  if (cat.includes('history')) {
    return {
      icon: ScrollText,
      imageUrl: '/course-icons/history.svg',
      gradient: 'from-amber-800 to-amber-600',
      badgeBg: 'bg-amber-50 text-amber-800 border-amber-100',
    };
  }
  if (cat.includes('computer') || cat.includes('algorithm') || cat.includes('data')) {
    return {
      icon: Binary,
      imageUrl: '/course-icons/cs.svg',
      gradient: 'from-amber-600 to-orange-600',
      badgeBg: 'bg-orange-50 text-orange-700 border-orange-100',
    };
  }

  return {
    icon: BookOpen,
    imageUrl: '/course-icons/cs.svg',
    gradient: 'from-blue-600 to-indigo-600',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-100',
  };
}

/**
 * CourseCard Component
 * Displays rich course preview with subject-specific image icons,
 * professor details, and enrolled status.
 */
export default function CourseCard({ course, isEnrolled = false, actionUrl, actionText = 'View Course' }) {
  const { id, title, description, category, profiles } = course || {};
  const facultyName = profiles?.full_name || 'Faculty Professor';
  const visual = getSubjectVisual(category);

  return (
    <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
      <div>
        {/* Subject Visual Header Banner with Custom Subject Image Icon */}
        <div className={`h-36 bg-gradient-to-r ${visual.gradient} p-5 flex flex-col justify-between relative overflow-hidden text-white`}>
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/20">
              {category || 'General'}
            </span>
            {isEnrolled && (
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-white text-emerald-800 shadow-sm">
                ✓ Enrolled
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3.5 relative z-10">
            <img
              src={visual.imageUrl}
              alt={`${category || 'Course'} icon`}
              className="w-14 h-14 rounded-2xl shadow-lg border-2 border-white/40 bg-white/10 object-cover flex-shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="min-w-0">
              <p className="text-[11px] text-white/80 font-medium uppercase tracking-wider">Subject Course</p>
              <p className="text-sm font-bold text-white leading-snug line-clamp-2">{title}</p>
            </div>
          </div>

          {/* Decorative Background Circles */}
          <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-white/10 rounded-full pointer-events-none" />
          <div className="absolute right-12 -top-6 w-16 h-16 bg-white/10 rounded-full pointer-events-none" />
        </div>

        {/* Course Info */}
        <div className="p-5">
          <h3 className="text-base font-bold text-gray-900 group-hover:text-blue-600 transition mb-2 line-clamp-1">
            {title}
          </h3>

          <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed">
            {description || 'Comprehensive curriculum with video lectures, downloadable notes, and quizzes.'}
          </p>

          {/* Badges: Video & Notes */}
          <div className="flex items-center space-x-3 text-[11px] text-gray-500 mb-2">
            <span className="flex items-center space-x-1 font-medium bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
              <Video className="w-3.5 h-3.5 text-blue-600" />
              <span>Video Lectures</span>
            </span>
            <span className="flex items-center space-x-1 font-medium bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
              <FileText className="w-3.5 h-3.5 text-purple-600" />
              <span>PDF Notes</span>
            </span>
          </div>
        </div>
      </div>

      {/* Footer: Professor & Action */}
      <div className="px-5 pb-5">
        <div className="flex items-center space-x-2 text-xs text-gray-500 mb-4 pt-3 border-t border-gray-100">
          <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-[10px]">
            {facultyName.charAt(0)}
          </div>
          <span className="font-semibold text-gray-700 truncate">{facultyName}</span>
        </div>

        <Link
          to={actionUrl || `/student/course/${id}`}
          className="w-full flex items-center justify-center space-x-1.5 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 transition shadow-sm"
        >
          <span>{actionText}</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
