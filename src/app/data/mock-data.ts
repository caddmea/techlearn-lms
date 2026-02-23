export type UserRole = "admin" | "moderator" | "trainer" | "student";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  trainer: string;
  trainerId: string;
  students: number;
  modules: Module[];
  progress?: number;
  status: "active" | "draft" | "archived";
  category: string;
  duration: string;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  completed?: boolean;
  type: "video" | "quiz" | "assignment";
  videoKey?: string;       // Cloudflare R2 object key (set after upload)
}

export interface Enrollment {
  studentId: string;
  courseId: string;
  enrolledAt: string;
}

export interface Activity {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
  type: "enrollment" | "completion" | "upload" | "creation" | "deletion";
}

export const COURSE_IMAGES = {
  programming: "https://images.unsplash.com/photo-1672385245363-f4e7ed05a63c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbmdpbmVlcmluZyUyMHByb2dyYW1taW5nJTIwY29kaW5nJTIwbGFwdG9wfGVufDF8fHx8MTc3MTU5NjE3NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  electronics: "https://images.unsplash.com/photo-1631375937044-6dd5beac01d2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXJjdWl0JTIwYm9hcmQlMjBlbGVjdHJvbmljcyUyMGVuZ2luZWVyaW5nfGVufDF8fHx8MTc3MTU4MDUxNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  dataScience: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXRhJTIwc2NpZW5jZSUyMGFuYWx5dGljcyUyMGRhc2hib2FyZHxlbnwxfHx8fDE3NzE1NTI2NjR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  mechanical: "https://images.unsplash.com/photo-1769152683420-f4eff91cb30b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZWNoYW5pY2FsJTIwZW5naW5lZXJpbmclMjBDQUQlMjBkZXNpZ258ZW58MXx8fHwxNzcxNTgyOTk2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  robotics: "https://images.unsplash.com/photo-1761195696590-3490ea770aa1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb2JvdGljcyUyMGF1dG9tYXRpb24lMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc3MTU4MTQ2MXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  cloud: "https://images.unsplash.com/photo-1506399558188-acca6f8cbf41?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG91ZCUyMGNvbXB1dGluZyUyMHNlcnZlciUyMGluZnJhc3RydWN0dXJlfGVufDF8fHx8MTc3MTU1OTQwMXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
};

export const mockUsers: User[] = [
  { id: "1", name: "Admin User", email: "admin@techlearn.edu", role: "admin" },
  { id: "6", name: "Neha Gupta", email: "neha@techlearn.edu", role: "moderator" },
  { id: "2", name: "Dr. Rajesh Kumar", email: "rajesh@techlearn.edu", role: "trainer" },
  { id: "3", name: "Prof. Sarah Chen", email: "sarah@techlearn.edu", role: "trainer" },
  { id: "4", name: "Amit Sharma", email: "amit@techlearn.edu", role: "student" },
  { id: "5", name: "Priya Patel", email: "priya@techlearn.edu", role: "student" },
];

export const mockCourses: Course[] = [
  {
    id: "c1",
    title: "Advanced Python Programming",
    description: "Master Python with advanced concepts including OOP, decorators, generators, and data structures for engineering applications.",
    thumbnail: COURSE_IMAGES.programming,
    trainer: "Dr. Rajesh Kumar",
    trainerId: "2",
    students: 45,
    status: "active",
    category: "Computer Science",
    duration: "40 hours",
    progress: 68,
    modules: [
      {
        id: "m1",
        title: "Module 1: Python Fundamentals Review",
        lessons: [
          { id: "l1", title: "Variables & Data Types", duration: "25 min", completed: true, type: "video" },
          { id: "l2", title: "Control Flow & Loops", duration: "30 min", completed: true, type: "video" },
          { id: "l3", title: "Functions & Scope", duration: "35 min", completed: true, type: "video" },
          { id: "l4", title: "Module 1 Quiz", duration: "15 min", completed: true, type: "quiz" },
        ],
      },
      {
        id: "m2",
        title: "Module 2: Object-Oriented Programming",
        lessons: [
          { id: "l5", title: "Classes & Objects", duration: "40 min", completed: true, type: "video" },
          { id: "l6", title: "Inheritance & Polymorphism", duration: "45 min", completed: false, type: "video" },
          { id: "l7", title: "Design Patterns", duration: "50 min", completed: false, type: "video" },
          { id: "l8", title: "OOP Assignment", duration: "60 min", completed: false, type: "assignment" },
        ],
      },
      {
        id: "m3",
        title: "Module 3: Advanced Concepts",
        lessons: [
          { id: "l9", title: "Decorators & Generators", duration: "45 min", completed: false, type: "video" },
          { id: "l10", title: "Context Managers", duration: "30 min", completed: false, type: "video" },
          { id: "l11", title: "Metaclasses", duration: "40 min", completed: false, type: "video" },
        ],
      },
    ],
  },
  {
    id: "c2",
    title: "Embedded Systems & IoT",
    description: "Learn embedded systems design with microcontrollers, sensors, and IoT protocols for real-world engineering projects.",
    thumbnail: COURSE_IMAGES.electronics,
    trainer: "Prof. Sarah Chen",
    trainerId: "3",
    students: 32,
    status: "active",
    category: "Electronics",
    duration: "36 hours",
    progress: 45,
    modules: [
      {
        id: "m4",
        title: "Module 1: Microcontroller Basics",
        lessons: [
          { id: "l12", title: "Introduction to Arduino", duration: "30 min", completed: true, type: "video" },
          { id: "l13", title: "Digital I/O", duration: "25 min", completed: true, type: "video" },
          { id: "l14", title: "Analog Sensors", duration: "35 min", completed: false, type: "video" },
        ],
      },
      {
        id: "m5",
        title: "Module 2: Communication Protocols",
        lessons: [
          { id: "l15", title: "UART & SPI", duration: "40 min", completed: false, type: "video" },
          { id: "l16", title: "I2C Protocol", duration: "35 min", completed: false, type: "video" },
        ],
      },
    ],
  },
  {
    id: "c3",
    title: "Data Science for Engineers",
    description: "Apply data science techniques to engineering problems using Python, NumPy, Pandas, and machine learning fundamentals.",
    thumbnail: COURSE_IMAGES.dataScience,
    trainer: "Dr. Rajesh Kumar",
    trainerId: "2",
    students: 58,
    status: "active",
    category: "Data Science",
    duration: "48 hours",
    progress: 22,
    modules: [
      {
        id: "m6",
        title: "Module 1: Data Analysis Foundations",
        lessons: [
          { id: "l17", title: "NumPy Essentials", duration: "35 min", completed: true, type: "video" },
          { id: "l18", title: "Pandas DataFrames", duration: "40 min", completed: false, type: "video" },
        ],
      },
    ],
  },
  {
    id: "c4",
    title: "CAD & 3D Modeling",
    description: "Professional CAD skills using industry-standard tools for mechanical design, prototyping, and manufacturing.",
    thumbnail: COURSE_IMAGES.mechanical,
    trainer: "Prof. Sarah Chen",
    trainerId: "3",
    students: 27,
    status: "active",
    category: "Mechanical",
    duration: "28 hours",
    progress: 85,
    modules: [
      {
        id: "m7",
        title: "Module 1: 2D Drafting",
        lessons: [
          { id: "l19", title: "Interface & Tools", duration: "30 min", completed: true, type: "video" },
          { id: "l20", title: "Dimensioning", duration: "25 min", completed: true, type: "video" },
        ],
      },
    ],
  },
  {
    id: "c5",
    title: "Robotics & Automation",
    description: "Introduction to robotics systems, kinematics, control systems, and automation for industrial applications.",
    thumbnail: COURSE_IMAGES.robotics,
    trainer: "Dr. Rajesh Kumar",
    trainerId: "2",
    students: 38,
    status: "draft",
    category: "Robotics",
    duration: "56 hours",
    modules: [
      {
        id: "m8",
        title: "Module 1: Robot Kinematics",
        lessons: [
          { id: "l21", title: "Forward Kinematics", duration: "45 min", completed: false, type: "video" },
          { id: "l22", title: "Inverse Kinematics", duration: "50 min", completed: false, type: "video" },
        ],
      },
    ],
  },
  {
    id: "c6",
    title: "Cloud Infrastructure & DevOps",
    description: "Master cloud computing, containerization, CI/CD pipelines, and infrastructure as code for modern engineering teams.",
    thumbnail: COURSE_IMAGES.cloud,
    trainer: "Prof. Sarah Chen",
    trainerId: "3",
    students: 41,
    status: "active",
    category: "Cloud Computing",
    duration: "36 hours",
    progress: 55,
    modules: [
      {
        id: "m9",
        title: "Module 1: Cloud Fundamentals",
        lessons: [
          { id: "l23", title: "Cloud Architecture", duration: "35 min", completed: true, type: "video" },
          { id: "l24", title: "Virtual Machines", duration: "30 min", completed: true, type: "video" },
        ],
      },
    ],
  },
];

export const mockEnrollments: Enrollment[] = [
  { studentId: "4", courseId: "c1", enrolledAt: "2023-10-01T10:00:00Z" },
  { studentId: "5", courseId: "c4", enrolledAt: "2023-10-02T14:30:00Z" },
];

export const mockActivities: Activity[] = [
  { id: "a1", user: "Amit Sharma", action: "enrolled in", target: "Advanced Python Programming", time: "2 hours ago", type: "enrollment" },
  { id: "a2", user: "Dr. Rajesh Kumar", action: "uploaded lecture to", target: "Data Science for Engineers", time: "3 hours ago", type: "upload" },
  { id: "a3", user: "Priya Patel", action: "completed", target: "Module 1: Python Fundamentals", time: "5 hours ago", type: "completion" },
  { id: "a4", user: "Prof. Sarah Chen", action: "created course", target: "Cloud Infrastructure & DevOps", time: "1 day ago", type: "creation" },
  { id: "a5", user: "Amit Sharma", action: "completed", target: "Variables & Data Types", time: "1 day ago", type: "completion" },
  { id: "a6", user: "Admin User", action: "assigned trainer to", target: "Robotics & Automation", time: "2 days ago", type: "creation" },
  { id: "a7", user: "Priya Patel", action: "enrolled in", target: "CAD & 3D Modeling", time: "3 days ago", type: "enrollment" },
];

export const demoCredentials = [
  { role: "Admin", email: "admin@techlearn.edu", password: "admin123" },
  { role: "Moderator", email: "neha@techlearn.edu", password: "mod123" },
  { role: "Trainer", email: "rajesh@techlearn.edu", password: "trainer123" },
  { role: "Student", email: "amit@techlearn.edu", password: "student123" },
];