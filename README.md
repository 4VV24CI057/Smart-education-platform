# Cloud-Based Smart Education & Learning Platform

A modern, serverless, cloud-native educational web application built with **React**, **Tailwind CSS**, and **Supabase (Backend-as-a-Service)** on **AWS infrastructure**.

---

## 🌟 Key Features by Role

### 1. 🎓 Student
- **Course Catalog & Instant Search:** Filter courses instantly by title, description, instructor, or category.
- **Course Enrollment:** One-click enrollment with a dedicated "My Courses" view.
- **Lecture Streaming:** Watch lecture videos with a responsive HTML5 video player.
- **Download Study Notes:** Directly download PDF notes stored in Supabase Cloud Storage.
- **Interactive MCQ Quizzes:** Take course quizzes with instant score evaluation and question reviews.
- **Ratings & Reviews:** Rate courses 1–5 stars and submit text reviews.

### 2. 👨‍🏫 Faculty (Lecturer)
- **Course Studio:** Author and publish new courses (title, category, syllabus description).
- **Cloud Storage Uploads:** Upload video lectures to the `videos` bucket and PDF notes to the `notes` bucket.
- **MCQ Quiz Builder:** Create multi-question quizzes with 4 choices (A, B, C, D) and marked correct answers.
- **Student Performance Oversight:** View enrolled student names and inspect their quiz scores.

### 3. 🛡️ Admin
- **Executive KPI Dashboard:** Real-time metrics for Total Students, Total Faculty, Total Courses, and Total Enrollments.
- **Enrollment Analytics:** Interactive bar chart powered by **Recharts** displaying enrollment popularity per course.
- **User Governance:** Inspect all user accounts with one-click **Activate / Deactivate** toggles and account deletion.
- **Course Moderation:** Review all published courses across departments and moderate content.

---

## 🛠️ Technology Stack

- **Frontend:** React 18 (functional components + hooks), Vite (SWC bundler), JavaScript (ESModules).
- **Routing:** React Router v6 (declarative protected routes).
- **Styling:** Tailwind CSS + Lucide React icons.
- **Charts:** Recharts.
- **Cloud Backend:** Supabase (Auth, Managed PostgreSQL, S3-Compatible Object Storage).
- **Hosting:** Vercel / Netlify with Edge CDN and automatic SSL/TLS certificates.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org) (v18 or higher)
- A free [Supabase](https://supabase.com) account

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/your-username/cloud-education-platform.git
cd cloud-education-platform

# Install dependencies
npm install
```

### 3. Configure Supabase Cloud
1. Create a new project in [Supabase](https://supabase.com).
2. Go to **SQL Editor** -> run the SQL script from `supabase_schema.sql`.
3. Copy your **Project URL** and **Anon Key** from **Project Settings** -> **API**.
4. Create a `.env.local` file in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ☁️ Cloud Architecture & Documentation
For a complete technical explanation of the cloud services, BaaS models, security, and viva questions, see [CLOUD_EXPLANATION.md](file:///Users/harshith/Documents/Harshi-cloud/CLOUD_EXPLANATION.md).
