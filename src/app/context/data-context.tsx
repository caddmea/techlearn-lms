import React, { createContext, useContext, useState, useCallback } from "react";
import {
  mockCourses,
  mockActivities,
  mockUsers,
  mockEnrollments,
  COURSE_IMAGES,
  type Course,
  type Module,
  type Lesson,
  type Activity,
  type Enrollment,
  type User,
} from "../data/mock-data";

interface DataContextType {
  // ── Courses ────────────────────────────────────────────────
  courses: Course[];
  createCourse: (data: {
    title: string;
    description: string;
    category: string;
    duration: string;
    thumbnail?: string;
  }) => Course;
  assignTrainer: (courseId: string, trainerId: string) => void;
  updateCourseStatus: (courseId: string, status: Course["status"]) => void;
  deleteCourse: (courseId: string) => void;

  // ── Modules & Lessons ──────────────────────────────────────
  addModule: (courseId: string, title: string) => Module;
  addLesson: (courseId: string, moduleId: string, lesson: Omit<Lesson, "id">) => void;

  // ── Enrollments ────────────────────────────────────────────
  enrollments: Enrollment[];
  enrollStudent: (studentId: string, courseId: string) => void;
  getStudentCourses: (studentId: string) => Course[];

  // ── Progress ───────────────────────────────────────────────
  completedLessons: Record<string, Set<string>>; // studentId -> Set<lessonId>
  markLessonComplete: (studentId: string, lessonId: string) => void;
  getCourseProgress: (studentId: string, courseId: string) => number;

  // ── Activities ─────────────────────────────────────────────
  activities: Activity[];
  addActivity: (activity: Omit<Activity, "id">) => void;

  // ── Users (read-only helpers) ──────────────────────────────
  users: User[];
  getUserById: (id: string) => User | undefined;
}

const noopCourse: Course = {
  id: "",
  title: "",
  description: "",
  thumbnail: "",
  trainer: "",
  trainerId: "",
  students: 0,
  status: "draft",
  category: "",
  duration: "0 hours",
  modules: [],
};

const defaultContextValue: DataContextType = {
  courses: mockCourses,
  createCourse: () => noopCourse,
  assignTrainer: () => {},
  updateCourseStatus: () => {},
  deleteCourse: () => {},
  addModule: () => ({ id: "", title: "", lessons: [] }),
  addLesson: () => {},
  enrollments: mockEnrollments,
  enrollStudent: () => {},
  getStudentCourses: () => [],
  completedLessons: {},
  markLessonComplete: () => {},
  getCourseProgress: () => 0,
  activities: mockActivities,
  addActivity: () => {},
  users: mockUsers,
  getUserById: (id: string) => mockUsers.find((u) => u.id === id),
};

const DataContext = createContext<DataContextType>(defaultContextValue);

export function DataProvider({ children }: { children: React.ReactNode }) {
  // ── State ──────────────────────────────────────────────────
  const [courses, setCourses] = useState<Course[]>(mockCourses);
  const [activities, setActivities] = useState<Activity[]>(mockActivities);
  const [enrollments, setEnrollments] = useState<Enrollment[]>(mockEnrollments);
  const [completedLessons, setCompletedLessons] = useState<Record<string, Set<string>>>({
    // Seed Amit's progress
    "4": new Set(["l1", "l2", "l3", "l4", "l5"]),
    // Seed Priya's progress
    "5": new Set(["l19", "l20"]),
  });

  // ── Helpers ────────────────────────────────────────────────
  const users = mockUsers;
  const getUserById = useCallback((id: string) => users.find((u) => u.id === id), []);

  // ── Course Management ──────────────────────────────────────
  const createCourse = useCallback(
    (data: { title: string; description: string; category: string; duration: string; thumbnail?: string }) => {
      const id = `c${Date.now()}`;
      const newCourse: Course = {
        id,
        title: data.title,
        description: data.description || `Learn ${data.title} with hands-on projects and expert instruction.`,
        thumbnail: data.thumbnail || COURSE_IMAGES.programming,
        trainer: "Unassigned",
        trainerId: "",
        students: 0,
        status: "draft",
        category: data.category || "General",
        duration: data.duration || "0 hours",
        modules: [],
      };
      setCourses((prev) => [newCourse, ...prev]);
      addActivity({
        user: "Admin User",
        action: "created course",
        target: data.title,
        time: "Just now",
        type: "creation",
      });
      return newCourse;
    },
    []
  );

  const assignTrainer = useCallback(
    (courseId: string, trainerId: string) => {
      const trainer = users.find((u) => u.id === trainerId);
      if (!trainer) return;
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId
            ? { ...c, trainer: trainer.name, trainerId: trainerId, status: c.status === "draft" ? "active" : c.status }
            : c
        )
      );
      const course = courses.find((c) => c.id === courseId);
      addActivity({
        user: "Admin User",
        action: "assigned trainer to",
        target: course?.title || "a course",
        time: "Just now",
        type: "creation",
      });
    },
    [courses]
  );

  const updateCourseStatus = useCallback((courseId: string, status: Course["status"]) => {
    setCourses((prev) => prev.map((c) => (c.id === courseId ? { ...c, status } : c)));
  }, []);

  const deleteCourse = useCallback((courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    addActivity({
      user: "Admin User",
      action: "deleted course",
      target: courses.find((c) => c.id === courseId)?.title || "a course",
      time: "Just now",
      type: "deletion",
    });
  }, [courses]);

  // ── Module & Lesson Management ─────────────────────────────
  const addModule = useCallback((courseId: string, title: string): Module => {
    const newModule: Module = {
      id: `mod${Date.now()}`,
      title,
      lessons: [],
    };
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, modules: [...c.modules, newModule] } : c
      )
    );
    return newModule;
  }, []);

  const addLesson = useCallback(
    (courseId: string, moduleId: string, lesson: Omit<Lesson, "id">) => {
      const newLesson: Lesson = {
        ...lesson,
        id: `les${Date.now()}`,
      };
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId
            ? {
                ...c,
                modules: c.modules.map((m) =>
                  m.id === moduleId ? { ...m, lessons: [...m.lessons, newLesson] } : m
                ),
              }
            : c
        )
      );
      const course = courses.find((c) => c.id === courseId);
      addActivity({
        user: course?.trainer || "Trainer",
        action: "uploaded lecture to",
        target: course?.title || "a course",
        time: "Just now",
        type: "upload",
      });
    },
    [courses]
  );

  // ── Enrollment Management ──────────────────────────────────
  const enrollStudent = useCallback(
    (studentId: string, courseId: string) => {
      setEnrollments((prev) => {
        if (prev.some((e) => e.studentId === studentId && e.courseId === courseId)) return prev;
        return [...prev, { studentId, courseId, enrolledAt: new Date().toISOString() }];
      });
      // Update the student count on the course
      setCourses((prev) =>
        prev.map((c) => (c.id === courseId ? { ...c, students: c.students + 1 } : c))
      );
      const student = users.find((u) => u.id === studentId);
      const course = courses.find((c) => c.id === courseId);
      addActivity({
        user: student?.name || "Student",
        action: "enrolled in",
        target: course?.title || "a course",
        time: "Just now",
        type: "enrollment",
      });
    },
    [courses]
  );

  const getStudentCourses = useCallback(
    (studentId: string): Course[] => {
      const enrolledIds = enrollments
        .filter((e) => e.studentId === studentId)
        .map((e) => e.courseId);
      return courses.filter((c) => enrolledIds.includes(c.id));
    },
    [enrollments, courses]
  );

  // ── Progress Tracking ──────────────────────────────────────
  const markLessonComplete = useCallback((studentId: string, lessonId: string) => {
    setCompletedLessons((prev) => {
      const current = prev[studentId] ? new Set(prev[studentId]) : new Set<string>();
      current.add(lessonId);
      return { ...prev, [studentId]: current };
    });
  }, []);

  const getCourseProgress = useCallback(
    (studentId: string, courseId: string): number => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return 0;
      const allLessons = course.modules.flatMap((m) => m.lessons);
      if (allLessons.length === 0) return 0;
      const studentCompleted = completedLessons[studentId] || new Set();
      const completed = allLessons.filter((l) => studentCompleted.has(l.id)).length;
      return Math.round((completed / allLessons.length) * 100);
    },
    [courses, completedLessons]
  );

  // ── Activity Log ───────────────────────────────────────────
  const addActivity = useCallback((activity: Omit<Activity, "id">) => {
    setActivities((prev) => [
      { ...activity, id: `act${Date.now()}` },
      ...prev,
    ]);
  }, []);

  return (
    <DataContext.Provider
      value={{
        courses,
        createCourse,
        assignTrainer,
        updateCourseStatus,
        deleteCourse,
        addModule,
        addLesson,
        enrollments,
        enrollStudent,
        getStudentCourses,
        completedLessons,
        markLessonComplete,
        getCourseProgress,
        activities,
        addActivity,
        users,
        getUserById,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}