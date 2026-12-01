import { createClient } from '@supabase/supabase-js';

const envUrl = import.meta.env.VITE_SUPABASE_URL;
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if user has configured real Supabase credentials
export const isConfigured = Boolean(
  envUrl && 
  envKey && 
  !envUrl.includes('placeholder') && 
  !envUrl.includes('your-project-id') &&
  !envKey.includes('placeholder') &&
  !envKey.includes('your-anon')
);

// If real credentials exist, initialize the official Supabase client
const realClient = isConfigured ? createClient(envUrl, envKey) : null;

// ==============================================================================
// SEED DATA (18 Academic & Non-Engineering Subjects with Verified Videos & Real PDFs)
// ==============================================================================
const STORAGE_PREFIX = 'cloudedu_mock_v5_';

const initialProfiles = [
  {
    id: 'faculty_1',
    email: 'ramesh.sharma@college.edu',
    full_name: 'Dr. Ramesh Sharma',
    role: 'faculty',
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
  {
    id: 'faculty_2',
    email: 'anita.rao@college.edu',
    full_name: 'Prof. Anita Rao',
    role: 'faculty',
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 25).toISOString(),
  },
  {
    id: 'faculty_3',
    email: 'k.patel@college.edu',
    full_name: 'Dr. K. Patel',
    role: 'faculty',
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
  },
  {
    id: 'faculty_4',
    email: 'meera.iyer@college.edu',
    full_name: 'Prof. Meera Iyer',
    role: 'faculty',
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 18).toISOString(),
  },
  {
    id: 'faculty_5',
    email: 'arjun.menon@college.edu',
    full_name: 'Dr. Arjun Menon',
    role: 'faculty',
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 16).toISOString(),
  },
  {
    id: 'admin_1',
    email: 'admin@college.edu',
    full_name: 'System Administrator',
    role: 'admin',
    is_active: true,
    created_at: new Date(Date.now() - 86400000 * 40).toISOString(),
  },
];

const initialCourses = [
  // MATHEMATICS
  {
    id: 'course_math_1',
    title: 'Calculus & Linear Algebra',
    category: 'Mathematics',
    description: 'Master limits, derivatives, integrals, vector spaces, eigenvalues, and matrix transformations with visual geometric intuition.',
    faculty_id: 'faculty_4',
    created_at: new Date(Date.now() - 86400000 * 18).toISOString(),
  },
  {
    id: 'course_math_2',
    title: 'Probability, Statistics & Data Analysis',
    category: 'Mathematics',
    description: 'Understand descriptive statistics, mean, median, variance, probability distributions, and hypothesis testing.',
    faculty_id: 'faculty_4',
    created_at: new Date(Date.now() - 86400000 * 17).toISOString(),
  },
  // PHYSICS
  {
    id: 'course_phys_1',
    title: 'Classical Mechanics & Electromagnetism',
    category: 'Physics',
    description: 'Explore kinematics, Newton’s laws, magnetism, Ampère’s law, electromagnetic induction, and Maxwell’s equations.',
    faculty_id: 'faculty_5',
    created_at: new Date(Date.now() - 86400000 * 16).toISOString(),
  },
  {
    id: 'course_phys_2',
    title: 'Quantum Physics & Modern Optics',
    category: 'Physics',
    description: 'Dive into wave-particle duality, quantum mechanics fundamentals, geometric optics, wave interference, and spectra.',
    faculty_id: 'faculty_5',
    created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
  },
  // CHEMISTRY & BIOLOGY
  {
    id: 'course_chem_1',
    title: 'General & Physical Chemistry',
    category: 'Chemistry',
    description: 'Study atomic structure, periodic trends, chemical bonding, stoichiometry, thermodynamics, and reaction kinetics.',
    faculty_id: 'faculty_5',
    created_at: new Date(Date.now() - 86400000 * 14).toISOString(),
  },
  {
    id: 'course_bio_1',
    title: 'Molecular Biology & Genetics',
    category: 'Biology',
    description: 'Learn cellular architecture, biological macromolecules, DNA replication, gene expression, and metabolic pathways.',
    faculty_id: 'faculty_4',
    created_at: new Date(Date.now() - 86400000 * 13).toISOString(),
  },
  // ECONOMICS, FINANCE, LITERATURE, HISTORY
  {
    id: 'course_econ_1',
    title: 'Microeconomics & Macroeconomics',
    category: 'Economics',
    description: 'Analyze supply and demand, market equilibrium, GDP, monetary policy, inflation, and global trade systems.',
    faculty_id: 'faculty_4',
    created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
  },
  {
    id: 'course_fin_1',
    title: 'Financial Accounting & Balance Sheets',
    category: 'Business & Finance',
    description: 'Understand balance sheets, income statements, assets, liabilities, equity, debits/credits, and cash flow statements.',
    faculty_id: 'faculty_4',
    created_at: new Date(Date.now() - 86400000 * 11).toISOString(),
  },
  {
    id: 'course_lit_1',
    title: 'English Literature & Critical Reading',
    category: 'English & Literature',
    description: 'Examine classic literary works from Shakespeare to Fitzgerald, narrative techniques, symbolism, and academic writing.',
    faculty_id: 'faculty_2',
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: 'course_hist_1',
    title: 'World History & Modern Civilizations',
    category: 'History',
    description: 'Trace human history from the Agricultural Revolution, Mesopotamia, and Indus Valley to the Renaissance.',
    faculty_id: 'faculty_5',
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
  },
  // ENGINEERING & COMPUTER SCIENCE
  {
    id: 'course_1',
    title: 'Cloud Computing & AWS Architecture',
    category: 'Cloud Computing',
    description: 'Master enterprise cloud design, AWS S3 object buckets, IAM token security, serverless compute, and microservices scalability.',
    faculty_id: 'faculty_1',
    created_at: new Date(Date.now() - 86400000 * 8).toISOString(),
  },
  {
    id: 'course_2',
    title: 'Artificial Intelligence & Neural Networks',
    category: 'Artificial Intelligence',
    description: 'Explore neural network forward & backpropagation, deep learning architectures, CNNs, and modern AI systems.',
    faculty_id: 'faculty_1',
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: 'course_3',
    title: 'Modern Full Stack Web Development',
    category: 'Full Stack Web Development',
    description: 'Build production-ready web apps using React 18 hooks, responsive Tailwind CSS layouts, RESTful APIs, and edge hosting.',
    faculty_id: 'faculty_2',
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: 'course_4',
    title: 'Cybersecurity, Ethical Hacking & Defense',
    category: 'Cybersecurity',
    description: 'Learn ethical penetration testing, OWASP Top 10 web vulnerabilities, cryptography, firewalls, and network defense.',
    faculty_id: 'faculty_3',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'course_5',
    title: 'Data Structures & Algorithms',
    category: 'Computer Science',
    description: 'Master algorithmic problem solving, Big-O analysis, linked lists, trees, graphs, sorting, and dynamic programming.',
    faculty_id: 'faculty_2',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'course_6',
    title: 'DevOps Engineering: Docker & Kubernetes',
    category: 'DevOps & Cloud',
    description: 'Continuous Integration & Deployment (CI/CD) pipelines, Docker containerization, Kubernetes orchestration, and monitoring.',
    faculty_id: 'faculty_3',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'course_dbms_1',
    title: 'Database Management Systems (SQL & PostgreSQL)',
    category: 'Database Systems',
    description: 'Design normalized relational schemas, write complex SQL joins, indexes, transactions, and row-level security policies.',
    faculty_id: 'faculty_1',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'course_elec_1',
    title: 'Digital Electronics & Logic Design',
    category: 'Electronics',
    description: 'Learn Boolean algebra, logic gates, combinational & sequential circuits, registers, RAM, and CPU architecture.',
    faculty_id: 'faculty_3',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
];

const initialMaterials = [
  // 1. Mathematics: Calculus & Linear Algebra
  { id: 'm_m1_v1', course_id: 'course_math_1', title: 'Lecture 1: Essence of Calculus (Derivatives & Integrals)', type: 'video', url: 'https://www.youtube.com/watch?v=WUvTyaaNkzM', created_at: new Date().toISOString() },
  { id: 'm_m1_v2', course_id: 'course_math_1', title: 'Lecture 2: Essence of Linear Algebra (Vectors & Matrices)', type: 'video', url: 'https://www.youtube.com/watch?v=fNk_zzaMoSs', created_at: new Date().toISOString() },
  { id: 'm_m1_n1', course_id: 'course_math_1', title: 'Calculus_and_Linear_Algebra_Notes.pdf', type: 'pdf', url: '/course-notes/Calculus_and_Linear_Algebra_Notes.pdf', created_at: new Date().toISOString() },

  // 2. Mathematics: Probability & Statistics
  { id: 'm_m2_v1', course_id: 'course_math_2', title: 'Lecture 1: What Is Statistics & Data Literacy', type: 'video', url: 'https://www.youtube.com/watch?v=wvGYmmoAo04', created_at: new Date().toISOString() },
  { id: 'm_m2_v2', course_id: 'course_math_2', title: 'Lecture 2: Mean, Median, Mode & Central Tendency', type: 'video', url: 'https://www.youtube.com/watch?v=kn83BA7cRNM', created_at: new Date().toISOString() },
  { id: 'm_m2_n1', course_id: 'course_math_2', title: 'Probability_and_Statistics_Notes.pdf', type: 'pdf', url: '/course-notes/Probability_and_Statistics_Notes.pdf', created_at: new Date().toISOString() },

  // 3. Physics: Classical Mechanics & Electromagnetism
  { id: 'm_p1_v1', course_id: 'course_phys_1', title: 'Lecture 1: Motion in a Straight Line & Kinematics', type: 'video', url: 'https://www.youtube.com/watch?v=ZM8ECpBuQYE', created_at: new Date().toISOString() },
  { id: 'm_p1_v2', course_id: 'course_phys_1', title: 'Lecture 2: Magnetism & Electromagnetic Fields', type: 'video', url: 'https://www.youtube.com/watch?v=hFAOXdXZ5TM', created_at: new Date().toISOString() },
  { id: 'm_p1_v3', course_id: 'course_phys_1', title: 'Lecture 3: Ampère’s Law & Maxwell’s Equations', type: 'video', url: 'https://www.youtube.com/watch?v=WzEuaWkGk-4', created_at: new Date().toISOString() },
  { id: 'm_p1_n1', course_id: 'course_phys_1', title: 'Classical_Mechanics_and_Electromagnetism_Notes.pdf', type: 'pdf', url: '/course-notes/Classical_Mechanics_and_Electromagnetism_Notes.pdf', created_at: new Date().toISOString() },

  // 4. Physics: Quantum Physics & Optics
  { id: 'm_p2_v1', course_id: 'course_phys_2', title: 'Lecture 1: Quantum Mechanics Fundamentals (Part 1)', type: 'video', url: 'https://www.youtube.com/watch?v=7kb1VT0J3DE', created_at: new Date().toISOString() },
  { id: 'm_p2_v2', course_id: 'course_phys_2', title: 'Lecture 2: Quantum Mechanics (Part 2)', type: 'video', url: 'https://www.youtube.com/watch?v=qO_W70VegbQ', created_at: new Date().toISOString() },
  { id: 'm_p2_v3', course_id: 'course_phys_2', title: 'Lecture 3: Geometric Optics & Spectra Interference', type: 'video', url: 'https://www.youtube.com/watch?v=wzpa-gNuq7U', created_at: new Date().toISOString() },
  { id: 'm_p2_n1', course_id: 'course_phys_2', title: 'Quantum_Physics_and_Modern_Optics_Notes.pdf', type: 'pdf', url: '/course-notes/Quantum_Physics_and_Modern_Optics_Notes.pdf', created_at: new Date().toISOString() },

  // 5. Chemistry
  { id: 'm_ch_v1', course_id: 'course_chem_1', title: 'Lecture 1: The Nucleus & Atomic Structure', type: 'video', url: 'https://www.youtube.com/watch?v=FSyAehMdpyI', created_at: new Date().toISOString() },
  { id: 'm_ch_v2', course_id: 'course_chem_1', title: 'Lecture 2: The Periodic Table & Trends', type: 'video', url: 'https://www.youtube.com/watch?v=fUsjZktg-qc', created_at: new Date().toISOString() },
  { id: 'm_ch_v3', course_id: 'course_chem_1', title: 'Lecture 3: Types of Chemical Bonds & Stoichiometry', type: 'video', url: 'https://www.youtube.com/watch?v=QXT4OVM4vXI', created_at: new Date().toISOString() },
  { id: 'm_ch_n1', course_id: 'course_chem_1', title: 'General_and_Physical_Chemistry_Notes.pdf', type: 'pdf', url: '/course-notes/General_and_Physical_Chemistry_Notes.pdf', created_at: new Date().toISOString() },

  // 6. Biology
  { id: 'm_bio_v1', course_id: 'course_bio_1', title: 'Lecture 1: Introduction to Biology & Cellular Life', type: 'video', url: 'https://www.youtube.com/watch?v=cCLgqyubLsM', created_at: new Date().toISOString() },
  { id: 'm_bio_v2', course_id: 'course_bio_1', title: 'Lecture 2: Biological Molecules (Proteins, Lipids, DNA)', type: 'video', url: 'https://www.youtube.com/watch?v=H8WJ2KENlK0', created_at: new Date().toISOString() },
  { id: 'm_bio_v3', course_id: 'course_bio_1', title: 'Lecture 3: DNA Structure & Replication', type: 'video', url: 'https://www.youtube.com/watch?v=qoIBahGBxfw', created_at: new Date().toISOString() },
  { id: 'm_bio_n1', course_id: 'course_bio_1', title: 'Molecular_Biology_and_Genetics_Notes.pdf', type: 'pdf', url: '/course-notes/Molecular_Biology_and_Genetics_Notes.pdf', created_at: new Date().toISOString() },

  // 7. Economics
  { id: 'm_ec_v1', course_id: 'course_econ_1', title: 'Lecture 1: Introduction to Economics & Scarcity', type: 'video', url: 'https://www.youtube.com/watch?v=3ez10ADR_gM', created_at: new Date().toISOString() },
  { id: 'm_ec_v2', course_id: 'course_econ_1', title: 'Lecture 2: Supply and Demand Market Equilibrium', type: 'video', url: 'https://www.youtube.com/watch?v=g9aDizJpd_s', created_at: new Date().toISOString() },
  { id: 'm_ec_v3', course_id: 'course_econ_1', title: 'Lecture 3: Macroeconomics & GDP Analysis', type: 'video', url: 'https://www.youtube.com/watch?v=d8uTB5XorBw', created_at: new Date().toISOString() },
  { id: 'm_ec_n1', course_id: 'course_econ_1', title: 'Microeconomics_and_Macroeconomics_Notes.pdf', type: 'pdf', url: '/course-notes/Microeconomics_and_Macroeconomics_Notes.pdf', created_at: new Date().toISOString() },

  // 8. Business & Finance
  { id: 'm_fn_v1', course_id: 'course_fin_1', title: 'Lecture 1: The Balance Sheet Explained', type: 'video', url: 'https://www.youtube.com/watch?v=hGzZqe7Xw20', created_at: new Date().toISOString() },
  { id: 'm_fn_v2', course_id: 'course_fin_1', title: 'Lecture 2: The Income Statement (Profit & Loss)', type: 'video', url: 'https://www.youtube.com/watch?v=0--AvwZabIQ', created_at: new Date().toISOString() },
  { id: 'm_fn_v3', course_id: 'course_fin_1', title: 'Lecture 3: The Cash Flow Statement & Debits/Credits', type: 'video', url: 'https://www.youtube.com/watch?v=DiVPAjgmnj0', created_at: new Date().toISOString() },
  { id: 'm_fn_n1', course_id: 'course_fin_1', title: 'Financial_Accounting_and_Statements_Notes.pdf', type: 'pdf', url: '/course-notes/Financial_Accounting_and_Statements_Notes.pdf', created_at: new Date().toISOString() },

  // 9. English Literature
  { id: 'm_lt_v1', course_id: 'course_lit_1', title: 'Lecture 1: How and Why We Read Literature', type: 'video', url: 'https://www.youtube.com/watch?v=mszUvxIPu8w', created_at: new Date().toISOString() },
  { id: 'm_lt_v2', course_id: 'course_lit_1', title: 'Lecture 2: Shakespeare - Romeo & Juliet Analysis', type: 'video', url: 'https://www.youtube.com/watch?v=ZZBa4hXio4Y', created_at: new Date().toISOString() },
  { id: 'm_lt_v3', course_id: 'course_lit_1', title: 'Lecture 3: The Great Gatsby Symbolism & Context', type: 'video', url: 'https://www.youtube.com/watch?v=simhcwLWXjk', created_at: new Date().toISOString() },
  { id: 'm_lt_n1', course_id: 'course_lit_1', title: 'English_Literature_and_Critical_Reading_Notes.pdf', type: 'pdf', url: '/course-notes/English_Literature_and_Critical_Reading_Notes.pdf', created_at: new Date().toISOString() },

  // 10. History
  { id: 'm_hs_v1', course_id: 'course_hist_1', title: 'Lecture 1: The Agricultural Revolution & Early Civilizations', type: 'video', url: 'https://www.youtube.com/watch?v=Yocja_N5s1I', created_at: new Date().toISOString() },
  { id: 'm_hs_v2', course_id: 'course_hist_1', title: 'Lecture 2: Indus Valley Civilization & Mesopotamia', type: 'video', url: 'https://www.youtube.com/watch?v=n7ndRwqJYDM', created_at: new Date().toISOString() },
  { id: 'm_hs_v3', course_id: 'course_hist_1', title: 'Lecture 3: The Renaissance & Modern Transformation', type: 'video', url: 'https://www.youtube.com/watch?v=Vufba_ZcoR0', created_at: new Date().toISOString() },
  { id: 'm_hs_n1', course_id: 'course_hist_1', title: 'World_History_and_Civilizations_Notes.pdf', type: 'pdf', url: '/course-notes/World_History_and_Civilizations_Notes.pdf', created_at: new Date().toISOString() },

  // 11. Cloud Computing
  { id: 'mat_1_1', course_id: 'course_1', title: 'Lecture 1: AWS Cloud Practitioner & Cloud Architecture Full Course', type: 'video', url: 'https://www.youtube.com/watch?v=7HKot-brXFE', created_at: new Date().toISOString() },
  { id: 'mat_1_4', course_id: 'course_1', title: 'AWS_Cloud_Architecture_and_Security_Notes.pdf', type: 'pdf', url: '/course-notes/AWS_Cloud_Architecture_and_Security_Notes.pdf', created_at: new Date().toISOString() },

  // 12. AI & Neural Networks
  { id: 'mat_2_1', course_id: 'course_2', title: 'Lecture 1: How Deep Neural Networks Work (CNNs & RNNs)', type: 'video', url: 'https://www.youtube.com/watch?v=wjI1WNcIntg', created_at: new Date().toISOString() },
  { id: 'mat_2_2', course_id: 'course_2', title: 'Lecture 2: Understanding AI & Neural Networks from Scratch', type: 'video', url: 'https://www.youtube.com/watch?v=bfM8JHkqvvE', created_at: new Date().toISOString() },
  { id: 'mat_2_3', course_id: 'course_2', title: 'Artificial_Intelligence_and_Neural_Networks_Notes.pdf', type: 'pdf', url: '/course-notes/Artificial_Intelligence_and_Neural_Networks_Notes.pdf', created_at: new Date().toISOString() },

  // 13. Full Stack Web Development
  { id: 'mat_3_1', course_id: 'course_3', title: 'Lecture 1: Learn React JS - Complete Components & Hooks Tutorial', type: 'video', url: 'https://www.youtube.com/watch?v=b9eMGE7QtYs', created_at: new Date().toISOString() },
  { id: 'mat_3_3', course_id: 'course_3', title: 'Full_Stack_React_and_Tailwind_Notes.pdf', type: 'pdf', url: '/course-notes/Full_Stack_React_and_Tailwind_Notes.pdf', created_at: new Date().toISOString() },

  // 14. Cybersecurity
  { id: 'mat_4_1', course_id: 'course_4', title: 'Lecture 1: Ethical Hacking & Network Defense Full Course', type: 'video', url: 'https://www.youtube.com/watch?v=3Kq328W5Xw8', created_at: new Date().toISOString() },
  { id: 'mat_4_3', course_id: 'course_4', title: 'Cybersecurity_and_Ethical_Hacking_Notes.pdf', type: 'pdf', url: '/course-notes/Cybersecurity_and_Ethical_Hacking_Notes.pdf', created_at: new Date().toISOString() },

  // 15. Data Structures & Algorithms
  { id: 'mat_5_1', course_id: 'course_5', title: 'Lecture 1: Data Structures and Algorithms Visually Explained', type: 'video', url: 'https://www.youtube.com/watch?v=8hly31xKli0', created_at: new Date().toISOString() },
  { id: 'mat_5_2', course_id: 'course_5', title: 'Lecture 2: Data Structures in JavaScript (Trees, Graphs & Heaps)', type: 'video', url: 'https://www.youtube.com/watch?v=t2CEgPswS3U', created_at: new Date().toISOString() },
  { id: 'mat_5_3', course_id: 'course_5', title: 'Data_Structures_and_Algorithms_Notes.pdf', type: 'pdf', url: '/course-notes/Data_Structures_and_Algorithms_Notes.pdf', created_at: new Date().toISOString() },

  // 16. DevOps
  { id: 'mat_6_1', course_id: 'course_6', title: 'Lecture 1: Docker & Containers Complete DevOps Course', type: 'video', url: 'https://www.youtube.com/watch?v=3c-iBxWYvRE', created_at: new Date().toISOString() },
  { id: 'mat_6_2', course_id: 'course_6', title: 'Lecture 2: Full-Stack Docker & CI/CD Pipelines', type: 'video', url: 'https://www.youtube.com/watch?v=9zpc7nZC_WI', created_at: new Date().toISOString() },
  { id: 'mat_6_3', course_id: 'course_6', title: 'DevOps_Docker_and_Kubernetes_Notes.pdf', type: 'pdf', url: '/course-notes/DevOps_Docker_and_Kubernetes_Notes.pdf', created_at: new Date().toISOString() },

  // 17. DBMS
  { id: 'mat_db_1', course_id: 'course_dbms_1', title: 'Lecture 1: SQL & Relational Database Management Full Course', type: 'video', url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY', created_at: new Date().toISOString() },
  { id: 'mat_db_2', course_id: 'course_dbms_1', title: 'Lecture 2: SQL Analytics & Window Functions', type: 'video', url: 'https://www.youtube.com/watch?v=X0PvX0hBiZ0', created_at: new Date().toISOString() },
  { id: 'mat_db_3', course_id: 'course_dbms_1', title: 'Database_Management_Systems_SQL_Notes.pdf', type: 'pdf', url: '/course-notes/Database_Management_Systems_SQL_Notes.pdf', created_at: new Date().toISOString() },

  // 18. Electronics
  { id: 'mat_el_1', course_id: 'course_elec_1', title: 'Lecture 1: Boolean Logic & Digital Logic Gates', type: 'video', url: 'https://www.youtube.com/watch?v=gI-qXk7XojA', created_at: new Date().toISOString() },
  { id: 'mat_el_2', course_id: 'course_elec_1', title: 'Lecture 2: Registers, RAM & CPU Architecture', type: 'video', url: 'https://www.youtube.com/watch?v=fpnE6UAfbtU', created_at: new Date().toISOString() },
  { id: 'mat_el_3', course_id: 'course_elec_1', title: 'Digital_Electronics_and_Logic_Design_Notes.pdf', type: 'pdf', url: '/course-notes/Digital_Electronics_and_Logic_Design_Notes.pdf', created_at: new Date().toISOString() },
];

const initialQuizzes = [
  { id: 'quiz_math_1', course_id: 'course_math_1', title: 'Assessment 1: Derivatives, Integrals & Matrices', created_at: new Date().toISOString() },
  { id: 'quiz_phys_1', course_id: 'course_phys_1', title: 'Assessment 1: Kinematics & Electromagnetism', created_at: new Date().toISOString() },
  { id: 'quiz_chem_1', course_id: 'course_chem_1', title: 'Assessment 1: Atomic Structure & Bonding', created_at: new Date().toISOString() },
  { id: 'quiz_bio_1', course_id: 'course_bio_1', title: 'Assessment 1: Biomolecules & DNA Replication', created_at: new Date().toISOString() },
  { id: 'quiz_econ_1', course_id: 'course_econ_1', title: 'Assessment 1: Supply, Demand & GDP', created_at: new Date().toISOString() },
  { id: 'quiz_1', course_id: 'course_1', title: 'Assessment 1: Cloud Service Models & S3 Security', created_at: new Date().toISOString() },
  { id: 'quiz_2', course_id: 'course_2', title: 'Assessment 1: Artificial Neural Networks & Weights', created_at: new Date().toISOString() },
  { id: 'quiz_3', course_id: 'course_3', title: 'Assessment 1: React State, Hooks & API Calls', created_at: new Date().toISOString() },
  { id: 'quiz_4', course_id: 'course_4', title: 'Assessment 1: Network Protocols & OWASP Top 10', created_at: new Date().toISOString() },
  { id: 'quiz_elec_1', course_id: 'course_elec_1', title: 'Assessment 1: Boolean Logic Gates & Registers', created_at: new Date().toISOString() },
];

const initialQuestions = [
  // Math
  {
    id: 'qm_1', quiz_id: 'quiz_math_1',
    question: 'What does the derivative f\'(x) of a function represent geometrically?',
    option_a: 'The total area under the curve',
    option_b: 'The instantaneous slope (rate of change) at point x',
    option_c: 'The y-intercept of the function',
    option_d: 'The determinant of a matrix',
    correct_option: 'B',
  },
  {
    id: 'qm_2', quiz_id: 'quiz_math_1',
    question: 'If a square matrix has a determinant of 0, what does that indicate?',
    option_a: 'The matrix is an identity matrix',
    option_b: 'The matrix is singular and not invertible',
    option_c: 'All eigenvalues are positive',
    option_d: 'The matrix is orthogonal',
    correct_option: 'B',
  },
  // Physics
  {
    id: 'qp_1', quiz_id: 'quiz_phys_1',
    question: 'Which law relates the magnetic field around a closed loop to the electric current passing through it?',
    option_a: 'Ohm’s Law',
    option_b: 'Ampère’s Law',
    option_c: 'Snell’s Law',
    option_d: 'Boyle’s Law',
    correct_option: 'B',
  },
  // Chemistry
  {
    id: 'qch_1', quiz_id: 'quiz_chem_1',
    question: 'Which subatomic particle determines the atomic number and chemical identity of an element?',
    option_a: 'Neutron',
    option_b: 'Proton',
    option_c: 'Valence electron',
    option_d: 'Positron',
    correct_option: 'B',
  },
  // Biology
  {
    id: 'qbi_1', quiz_id: 'quiz_bio_1',
    question: 'In DNA base pairing, Adenine (A) always pairs with which nitrogenous base?',
    option_a: 'Guanine (G)',
    option_b: 'Cytosine (C)',
    option_c: 'Thymine (T)',
    option_d: 'Uracil (U)',
    correct_option: 'C',
  },
  // Economics
  {
    id: 'qec_1', quiz_id: 'quiz_econ_1',
    question: 'In standard market equilibrium, what happens when a price ceiling is set strictly below the equilibrium price?',
    option_a: 'A persistent market shortage occurs',
    option_b: 'A market surplus occurs',
    option_c: 'Supply drops to zero',
    option_d: 'GDP doubles automatically',
    correct_option: 'A',
  },
  // Cloud
  {
    id: 'q_1_1', quiz_id: 'quiz_1',
    question: 'What does BaaS stand for in modern cloud architecture?',
    option_a: 'Binary as a Service',
    option_b: 'Backend as a Service',
    option_c: 'Browser as a Service',
    option_d: 'Broadband as a Service',
    correct_option: 'B',
  },
  {
    id: 'q_1_2', quiz_id: 'quiz_1',
    question: 'Where should video files and PDF notes be stored in a cloud system?',
    option_a: 'Inside database table rows',
    option_b: 'In AWS S3 Object Storage buckets',
    option_c: 'Inside client cookies',
    option_d: 'Inside the Git commit history',
    correct_option: 'B',
  },
  // AI
  {
    id: 'q_2_1', quiz_id: 'quiz_2',
    question: 'What is the role of an activation function in a neural network?',
    option_a: 'To introduce non-linearity into the network output',
    option_b: 'To turn off the computer',
    option_c: 'To format text into PDF',
    option_d: 'To reduce network bandwidth',
    correct_option: 'A',
  },
  // Web Dev
  {
    id: 'q_3_1', quiz_id: 'quiz_3',
    question: 'Which React hook is used to execute side effects like fetching data?',
    option_a: 'useState',
    option_b: 'useEffect',
    option_c: 'useHistory',
    option_d: 'useReducer',
    correct_option: 'B',
  },
  // Cybersecurity
  {
    id: 'q_4_1', quiz_id: 'quiz_4',
    question: 'Which protocol provides end-to-end encrypted web communication?',
    option_a: 'HTTP',
    option_b: 'HTTPS / TLS',
    option_c: 'FTP',
    option_d: 'Telnet',
    correct_option: 'B',
  },
  // Electronics
  {
    id: 'qel_1', quiz_id: 'quiz_elec_1',
    question: 'Which logic gates are known as universal gates because any Boolean function can be built from them alone?',
    option_a: 'AND and OR',
    option_b: 'NAND and NOR',
    option_c: 'XOR and XNOR',
    option_d: 'NOT and Buffer',
    correct_option: 'B',
  },
];

const initialReviews = [
  {
    id: 'rev_1',
    course_id: 'course_1',
    student_id: 'student_1',
    rating: 5,
    review_text: 'The cloud architecture breakdown and downloadable PDF notes made AWS concepts crystal clear. 5/5 stars!',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    profiles: { full_name: 'Harshith Vignesh' },
  },
  {
    id: 'rev_m1',
    course_id: 'course_math_1',
    student_id: 'student_2',
    rating: 5,
    review_text: 'Visual explanations of derivatives and vectors helped me ace my mathematics exam!',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    profiles: { full_name: 'Pooja Sundaram' },
  },
  {
    id: 'rev_p1',
    course_id: 'course_phys_1',
    student_id: 'student_3',
    rating: 5,
    review_text: 'Very clear physics lectures covering kinematics and Maxwell equations step by step.',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    profiles: { full_name: 'Karthik Raja' },
  },
];

// Helper to get/set mock storage tables
function getTable(name, defaultData = []) {
  const raw = localStorage.getItem(STORAGE_PREFIX + name);
  if (!raw) {
    localStorage.setItem(STORAGE_PREFIX + name, JSON.stringify(defaultData));
    return defaultData;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return defaultData;
  }
}

function setTable(name, data) {
  localStorage.setItem(STORAGE_PREFIX + name, JSON.stringify(data));
}

// Function to clear all mock data and reset accounts
export function clearAllLocalAccounts() {
  const keys = Object.keys(localStorage);
  keys.forEach((k) => {
    if (k.startsWith('cloudedu_mock') || k.includes('supabase') || k.includes('auth')) {
      localStorage.removeItem(k);
    }
  });
  window.location.reload();
}

// Ensure initial seed data exists in mock mode
if (!isConfigured) {
  getTable('profiles', initialProfiles);
  getTable('courses', initialCourses);
  getTable('course_materials', initialMaterials);
  getTable('quizzes', initialQuizzes);
  getTable('quiz_questions', initialQuestions);
  getTable('reviews', initialReviews);
  getTable('enrollments', [
    { id: 'enr_seed_1', course_id: 'course_1', student_id: 'student_1', enrolled_at: new Date().toISOString() },
    { id: 'enr_seed_2', course_id: 'course_math_1', student_id: 'student_1', enrolled_at: new Date().toISOString() },
  ]);
  getTable('quiz_results', []);
}

// ==============================================================================
// MOCK CLIENT IMPLEMENTATION
// ==============================================================================
const authListeners = new Set();

const mockAuth = {
  async getSession() {
    const rawUser = localStorage.getItem(STORAGE_PREFIX + 'current_user');
    const user = rawUser ? JSON.parse(rawUser) : null;
    return { data: { session: user ? { user, access_token: 'mock-token' } : null } };
  },

  onAuthStateChange(callback) {
    authListeners.add(callback);
    return {
      data: {
        subscription: {
          unsubscribe: () => authListeners.delete(callback),
        },
      },
    };
  },

  async signUp({ email, password, options }) {
    const profiles = getTable('profiles', initialProfiles);
    const existing = profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());

    const userId = existing ? existing.id : 'user_' + Date.now();
    const fullName = options?.data?.full_name || email.split('@')[0];
    const role = options?.data?.role || 'student';

    const newUser = {
      id: userId,
      email: email.toLowerCase(),
      user_metadata: { full_name: fullName, role },
    };

    if (!existing) {
      profiles.push({
        id: userId,
        email: email.toLowerCase(),
        full_name: fullName,
        role: role,
        is_active: true,
        created_at: new Date().toISOString(),
      });
      setTable('profiles', profiles);
    }

    localStorage.setItem(STORAGE_PREFIX + 'current_user', JSON.stringify(newUser));
    authListeners.forEach((cb) => cb('SIGNED_IN', { user: newUser }));

    return { data: { user: newUser, session: { user: newUser } }, error: null };
  },

  async signInWithPassword({ email, password, expectedRole }) {
    const profiles = getTable('profiles', initialProfiles);
    const userProfile = profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());

    if (!userProfile) {
      const newUserId = 'user_' + Date.now();
      const defaultRole = email.includes('admin')
        ? 'admin'
        : expectedRole || (email.includes('faculty') || email.includes('prof') ? 'faculty' : 'student');

      const created = {
        id: newUserId,
        email: email.toLowerCase(),
        full_name: email.split('@')[0],
        role: defaultRole,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      profiles.push(created);
      setTable('profiles', profiles);

      const newUser = {
        id: newUserId,
        email: email.toLowerCase(),
        user_metadata: { full_name: created.full_name, role: defaultRole },
      };
      localStorage.setItem(STORAGE_PREFIX + 'current_user', JSON.stringify(newUser));
      authListeners.forEach((cb) => cb('SIGNED_IN', { user: newUser }));
      return { data: { user: newUser, session: { user: newUser } }, error: null };
    }

    if (userProfile.is_active === false) {
      throw new Error('This account has been deactivated by the platform administrator.');
    }

    if (expectedRole && userProfile.role !== 'admin' && userProfile.role !== expectedRole) {
      const portalName = userProfile.role === 'faculty' ? 'Teacher Login' : 'Student Login';
      throw new Error(`This account is registered as ${userProfile.role === 'faculty' ? 'a Teacher' : 'a Student'}. Please switch to "${portalName}" above.`);
    }

    const user = {
      id: userProfile.id,
      email: userProfile.email,
      user_metadata: { full_name: userProfile.full_name, role: userProfile.role },
    };

    localStorage.setItem(STORAGE_PREFIX + 'current_user', JSON.stringify(user));
    authListeners.forEach((cb) => cb('SIGNED_IN', { user }));

    return { data: { user, session: { user } }, error: null };
  },

  async signOut() {
    localStorage.removeItem(STORAGE_PREFIX + 'current_user');
    authListeners.forEach((cb) => cb('SIGNED_OUT', null));
    return { error: null };
  },
};

// Generic Mock Table Query Builder
function createMockQuery(tableName) {
  let filters = [];
  let sortField = null;
  let sortAscending = true;
  let isCountOnly = false;
  let isSingle = false;
  let isMaybeSingle = false;

  const builder = {
    select(fields, options) {
      if (options?.head && options?.count === 'exact') {
        isCountOnly = true;
      }
      return builder;
    },
    eq(field, value) {
      filters.push((item) => item[field] === value);
      return builder;
    },
    in(field, values) {
      filters.push((item) => values.includes(item[field]));
      return builder;
    },
    order(field, { ascending = true } = {}) {
      sortField = field;
      sortAscending = ascending;
      return builder;
    },
    single() {
      isSingle = true;
      return builder;
    },
    maybeSingle() {
      isMaybeSingle = true;
      return builder;
    },
    async insert(records) {
      const rows = Array.isArray(records) ? records : [records];
      const table = getTable(tableName);
      const inserted = rows.map((r) => ({
        id: r.id || `${tableName}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        created_at: new Date().toISOString(),
        ...r,
      }));

      table.push(...inserted);
      setTable(tableName, table);

      return {
        data: isSingle ? inserted[0] : inserted,
        error: null,
        select: () => ({
          single: async () => ({ data: inserted[0], error: null }),
        }),
      };
    },
    async upsert(records) {
      const rows = Array.isArray(records) ? records : [records];
      const table = getTable(tableName);

      rows.forEach((r) => {
        const idx = table.findIndex((item) => item.id === r.id);
        if (idx >= 0) {
          table[idx] = { ...table[idx], ...r };
        } else {
          table.push({
            id: r.id || `${tableName}_${Date.now()}`,
            created_at: new Date().toISOString(),
            ...r,
          });
        }
      });

      setTable(tableName, table);
      return { data: rows, error: null };
    },
    async update(updates) {
      const table = getTable(tableName);
      let updatedCount = 0;
      table.forEach((item, idx) => {
        if (filters.every((fn) => fn(item))) {
          table[idx] = { ...item, ...updates };
          updatedCount++;
        }
      });
      setTable(tableName, table);
      return { data: updatedCount, error: null };
    },
    async delete() {
      const table = getTable(tableName);
      const filtered = table.filter((item) => !filters.every((fn) => fn(item)));
      setTable(tableName, filtered);
      return { error: null };
    },
    then(resolve, reject) {
      try {
        let data = getTable(tableName);

        if (filters.length > 0) {
          data = data.filter((item) => filters.every((fn) => fn(item)));
        }

        if (sortField) {
          data.sort((a, b) => {
            const valA = a[sortField];
            const valB = b[sortField];
            if (valA < valB) return sortAscending ? -1 : 1;
            if (valA > valB) return sortAscending ? 1 : -1;
            return 0;
          });
        }

        if (tableName === 'courses') {
          const profiles = getTable('profiles');
          const enrollments = getTable('enrollments');
          const quizzes = getTable('quizzes');
          data = data.map((c) => ({
            ...c,
            profiles: profiles.find((p) => p.id === c.faculty_id) || c.profiles || { full_name: 'Dr. Ramesh Sharma' },
            enrollments: enrollments.filter((e) => e.course_id === c.id),
            quizzes: quizzes.filter((q) => q.course_id === c.id),
          }));
        }

        if (tableName === 'quizzes') {
          const questions = getTable('quiz_questions');
          const courses = getTable('courses');
          data = data.map((q) => ({
            ...q,
            quiz_questions: questions.filter((quest) => quest.quiz_id === q.id),
            courses: courses.find((c) => c.id === q.course_id) || { id: q.course_id, title: 'Course' },
          }));
        }

        if (tableName === 'enrollments') {
          const profiles = getTable('profiles');
          data = data.map((e) => ({
            ...e,
            profiles: profiles.find((p) => p.id === e.student_id) || { full_name: 'Student', email: 'student@test.com' },
          }));
        }

        if (tableName === 'reviews') {
          const profiles = getTable('profiles');
          data = data.map((r) => ({
            ...r,
            profiles: profiles.find((p) => p.id === r.student_id) || { full_name: 'Student' },
          }));
        }

        if (tableName === 'quiz_results') {
          const profiles = getTable('profiles');
          const quizzes = getTable('quizzes');
          data = data.map((r) => ({
            ...r,
            profiles: profiles.find((p) => p.id === r.student_id) || { full_name: 'Student', email: 'student@test.com' },
            quizzes: quizzes.find((q) => q.id === r.quiz_id) || { title: 'Quiz' },
          }));
        }

        if (isCountOnly) {
          resolve({ count: data.length, error: null });
          return;
        }

        if (isSingle) {
          resolve({ data: data[0] || null, error: data[0] ? null : new Error('Not found') });
          return;
        }

        if (isMaybeSingle) {
          resolve({ data: data[0] || null, error: null });
          return;
        }

        resolve({ data, error: null });
      } catch (err) {
        reject(err);
      }
    },
  };

  return builder;
}

// Store uploaded file URLs in memory / Data URLs so teacher uploads actually persist & play/download
const uploadedFileRegistry = new Map();

const mockStorage = {
  from(bucketName) {
    return {
      async upload(filePath, file) {
        if (!file) {
          return { data: null, error: new Error('No file selected') };
        }

        let resolvedUrl = '';
        // For PDFs under 2MB, convert to persistent base64 Data URL so download/preview works across reloads
        if (file.type === 'application/pdf' && file.size <= 2 * 1024 * 1024) {
          resolvedUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve(URL.createObjectURL(file));
            reader.readAsDataURL(file);
          });
        } else {
          resolvedUrl = URL.createObjectURL(file);
        }

        uploadedFileRegistry.set(`${bucketName}/${filePath}`, resolvedUrl);
        return { data: { path: filePath, url: resolvedUrl }, error: null };
      },
      getPublicUrl(filePath) {
        const storedUrl = uploadedFileRegistry.get(`${bucketName}/${filePath}`);
        return { data: { publicUrl: storedUrl || '' } };
      },
    };
  },
};

export const supabase = isConfigured
  ? realClient
  : {
      auth: mockAuth,
      from: createMockQuery,
      storage: mockStorage,
    };
