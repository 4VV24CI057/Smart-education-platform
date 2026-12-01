-- ==============================================================================
-- Cloud-Based Smart Education & Learning Platform
-- Complete PostgreSQL Database Schema & Row Level Security (RLS)
-- Target Backend: Supabase (PostgreSQL)
-- ==============================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- 2. DROP TABLES (for clean re-runs if needed)
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop table if exists public.reviews cascade;
drop table if exists public.quiz_results cascade;
drop table if exists public.quiz_questions cascade;
drop table if exists public.quizzes cascade;
drop table if exists public.enrollments cascade;
drop table if exists public.course_materials cascade;
drop table if exists public.courses cascade;
drop table if exists public.profiles cascade;

-- ==============================================================================
-- 3. PROFILES TABLE
-- Linked directly to Supabase auth.users
-- ==============================================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text not null,
  role text not null check (role in ('student', 'faculty', 'admin')) default 'student',
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Helper function to check if the current user is an Admin
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer;

-- Trigger to automatically create a profile when a user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'student')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ==============================================================================
-- 4. COURSES TABLE
-- Courses authored and managed by Faculty
-- ==============================================================================
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null default 'General',
  faculty_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz default now()
);

-- ==============================================================================
-- 5. COURSE MATERIALS TABLE
-- Stores uploaded video & PDF links pointing to Supabase Storage
-- ==============================================================================
create table public.course_materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  type text not null check (type in ('video', 'pdf')),
  url text not null,
  created_at timestamptz default now()
);

-- ==============================================================================
-- 6. ENROLLMENTS TABLE
-- Tracks students enrolled in courses
-- ==============================================================================
create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  enrolled_at timestamptz default now(),
  unique (course_id, student_id)
);

-- ==============================================================================
-- 7. QUIZZES & QUESTIONS TABLES
-- MCQ quizzes created by Faculty for courses
-- ==============================================================================
create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  created_at timestamptz default now()
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  created_at timestamptz default now()
);

-- ==============================================================================
-- 8. QUIZ RESULTS TABLE
-- Tracks student attempts and scores
-- ==============================================================================
create table public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null,
  total_questions integer not null,
  submitted_at timestamptz default now()
);

-- ==============================================================================
-- 9. REVIEWS TABLE
-- Student course ratings (1-5) and feedback
-- ==============================================================================
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  review_text text not null,
  created_at timestamptz default now()
);

-- ==============================================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_materials enable row level security;
alter table public.enrollments enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_results enable row level security;
alter table public.reviews enable row level security;

-- PROFILES POLICIES
create policy "Authenticated users can view profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id or public.is_admin());

create policy "Admins can delete profiles"
  on public.profiles for delete
  to authenticated
  using (public.is_admin());

-- COURSES POLICIES
create policy "Anyone authenticated can view courses"
  on public.courses for select
  to authenticated
  using (true);

create policy "Faculty and Admin can create courses"
  on public.courses for insert
  to authenticated
  with check (
    faculty_id = auth.uid() or public.is_admin()
  );

create policy "Faculty can update their own courses or Admin"
  on public.courses for update
  to authenticated
  using (
    faculty_id = auth.uid() or public.is_admin()
  );

create policy "Faculty can delete their own courses or Admin"
  on public.courses for delete
  to authenticated
  using (
    faculty_id = auth.uid() or public.is_admin()
  );

-- COURSE MATERIALS POLICIES
create policy "Authenticated users can view materials"
  on public.course_materials for select
  to authenticated
  using (true);

create policy "Faculty course owners or Admin can manage materials"
  on public.course_materials for all
  to authenticated
  using (
    exists (
      select 1 from public.courses
      where courses.id = course_materials.course_id
      and (courses.faculty_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.courses
      where courses.id = course_materials.course_id
      and (courses.faculty_id = auth.uid() or public.is_admin())
    )
  );

-- ENROLLMENTS POLICIES
create policy "Users can view enrollments relevant to them or Admin"
  on public.enrollments for select
  to authenticated
  using (
    student_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.courses
      where courses.id = enrollments.course_id
      and courses.faculty_id = auth.uid()
    )
  );

create policy "Students can enroll themselves"
  on public.enrollments for insert
  to authenticated
  with check (student_id = auth.uid());

create policy "Students can unenroll themselves or Admin"
  on public.enrollments for delete
  to authenticated
  using (student_id = auth.uid() or public.is_admin());

-- QUIZZES & QUESTIONS POLICIES
create policy "Authenticated users can view quizzes"
  on public.quizzes for select
  to authenticated
  using (true);

create policy "Faculty course owners or Admin can manage quizzes"
  on public.quizzes for all
  to authenticated
  using (
    exists (
      select 1 from public.courses
      where courses.id = quizzes.course_id
      and (courses.faculty_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.courses
      where courses.id = quizzes.course_id
      and (courses.faculty_id = auth.uid() or public.is_admin())
    )
  );

create policy "Authenticated users can view quiz questions"
  on public.quiz_questions for select
  to authenticated
  using (true);

create policy "Faculty course owners or Admin can manage quiz questions"
  on public.quiz_questions for all
  to authenticated
  using (
    exists (
      select 1 from public.quizzes
      join public.courses on courses.id = quizzes.course_id
      where quizzes.id = quiz_questions.quiz_id
      and (courses.faculty_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.quizzes
      join public.courses on courses.id = quizzes.course_id
      where quizzes.id = quiz_questions.quiz_id
      and (courses.faculty_id = auth.uid() or public.is_admin())
    )
  );

-- QUIZ RESULTS POLICIES
create policy "Students can view their results, Faculty can view results for their courses, Admin sees all"
  on public.quiz_results for select
  to authenticated
  using (
    student_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.quizzes
      join public.courses on courses.id = quizzes.course_id
      where quizzes.id = quiz_results.quiz_id
      and courses.faculty_id = auth.uid()
    )
  );

create policy "Students can submit their own quiz results"
  on public.quiz_results for insert
  to authenticated
  with check (student_id = auth.uid());

-- REVIEWS POLICIES
create policy "Authenticated users can view reviews"
  on public.reviews for select
  to authenticated
  using (true);

create policy "Students can create reviews"
  on public.reviews for insert
  to authenticated
  with check (student_id = auth.uid());

create policy "Review authors or Admin can delete reviews"
  on public.reviews for delete
  to authenticated
  using (student_id = auth.uid() or public.is_admin());

-- ==============================================================================
-- 11. STORAGE BUCKETS SETUP
-- Create 'videos' and 'notes' buckets for course materials
-- ==============================================================================
insert into storage.buckets (id, name, public)
values 
  ('videos', 'videos', true),
  ('notes', 'notes', true)
on conflict (id) do nothing;

-- Storage RLS Policies
create policy "Public Access to Videos"
  on storage.objects for select
  using (bucket_id = 'videos');

create policy "Authenticated Upload to Videos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'videos');

create policy "Public Access to Notes"
  on storage.objects for select
  using (bucket_id = 'notes');

create policy "Authenticated Upload to Notes"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'notes');
