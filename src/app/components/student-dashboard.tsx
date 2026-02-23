import { useState } from "react";
import { useNavigate } from "react-router";
import {
  LayoutDashboard, BookOpen, TrendingUp, UserCircle,
  Play, FileText, ChevronRight, ChevronDown, Check,
  Clock, ArrowRight
} from "lucide-react";
import { SidebarNav, type NavItem } from "./sidebar-nav";
import { HeaderBar } from "./header-bar";
import { CourseCard } from "./course-card";
import { StatsCard } from "./stats-card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { VideoPlayer } from "./video-player";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { useAuth } from "../context/auth-context";
import { useData } from "../context/data-context";

const studentNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "My Courses", icon: BookOpen, path: "/dashboard/my-courses" },
  { label: "Progress", icon: TrendingUp, path: "/dashboard/progress" },
  { label: "Profile", icon: UserCircle, path: "/dashboard/profile" },
];

export function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const {
    getStudentCourses,
    completedLessons: allCompletedLessons,
    markLessonComplete,
    getCourseProgress,
  } = useData();

  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<string | null>(null);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Get courses this student is enrolled in
  const studentCourses = user ? getStudentCourses(user.id) : [];
  const course = studentCourses.find((c) => c.id === selectedCourse);

  // Completed lessons for this student
  const completedLessons = user ? (allCompletedLessons[user.id] || new Set<string>()) : new Set<string>();

  // Find current lesson
  const currentLesson = course?.modules
    .flatMap((m) => m.lessons)
    .find((l) => l.id === selectedLesson);

  // Find the first incomplete lesson for resume
  const getResumeLesson = (courseId: string) => {
    const c = studentCourses.find((cc) => cc.id === courseId);
    if (!c) return null;
    for (const mod of c.modules) {
      for (const lesson of mod.lessons) {
        if (!completedLessons.has(lesson.id)) {
          return { moduleId: mod.id, lesson };
        }
      }
    }
    return null;
  };

  const handleMarkComplete = (lessonId: string) => {
    if (!user) return;
    markLessonComplete(user.id, lessonId);
  };

  // Calc progress using shared context
  const getProgress = (courseId: string) => {
    if (!user) return 0;
    return getCourseProgress(user.id, courseId);
  };

  const totalCompleted = completedLessons.size;
  const totalLessons = studentCourses.reduce(
    (acc, c) => acc + c.modules.reduce((a, m) => a + m.lessons.length, 0),
    0
  );

  // Find the first course that has an incomplete lesson for resume banner
  const resumeBannerCourse = studentCourses.find((c) => getResumeLesson(c.id) !== null);
  const resumeBannerData = resumeBannerCourse ? getResumeLesson(resumeBannerCourse.id) : null;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <SidebarNav items={studentNav} onLogout={handleLogout} />

      <div className="flex-1 flex flex-col">
        <HeaderBar
          title={course && !selectedLesson ? course.title : course && selectedLesson ? currentLesson?.title || "Lesson" : "Student Dashboard"}
          subtitle={
            course && !selectedLesson
              ? `${course.category} - ${course.trainer}`
              : course && selectedLesson
              ? course.title
              : `Welcome back, ${user?.name}`
          }
        />

        <main className="flex-1 p-8 overflow-y-auto">
          {/* Main Dashboard */}
          {!selectedCourse && (
            <>
              {/* Stats */}
              <div className="grid grid-cols-4 gap-5 mb-8">
                <StatsCard title="Enrolled Courses" value={studentCourses.length} icon={BookOpen} />
                <StatsCard title="Lessons Completed" value={totalCompleted} icon={Check} />
                <StatsCard title="Hours Learned" value={totalLessons > 0 ? `${Math.round(totalCompleted * 0.5 * 10) / 10}` : "0"} icon={Clock} />
                <StatsCard title="Overall Progress" value={totalLessons > 0 ? `${Math.round((totalCompleted / totalLessons) * 100)}%` : "0%"} icon={TrendingUp} />
              </div>

              {/* Resume Last Watched */}
              {resumeBannerCourse && resumeBannerData && (
                <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-5 mb-8">
                  <div className="flex items-center gap-5">
                    <div className="w-44 h-24 rounded-lg overflow-hidden flex-shrink-0 relative">
                      <ImageWithFallback
                        src={resumeBannerCourse.thumbnail}
                        alt={resumeBannerCourse.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
                          <Play className="w-5 h-5 text-primary ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-[11px] text-primary mb-1" style={{ fontWeight: 600, letterSpacing: "0.04em" }}>
                        RESUME LEARNING
                      </p>
                      <h3 className="text-foreground text-[15px] mb-1" style={{ fontWeight: 600 }}>
                        {resumeBannerData.lesson.title}
                      </h3>
                      <p className="text-muted-foreground text-[13px] mb-2">
                        {resumeBannerCourse.title} - {resumeBannerData.lesson.duration}
                      </p>
                      <div className="flex items-center gap-3">
                        <Progress value={getProgress(resumeBannerCourse.id)} className="h-1.5 bg-primary/10 flex-1 max-w-xs" />
                        <span className="text-[12px] text-muted-foreground">{getProgress(resumeBannerCourse.id)}% complete</span>
                      </div>
                    </div>
                    <Button
                      className="bg-primary hover:bg-primary/90 text-white rounded-lg gap-2"
                      onClick={() => {
                        setSelectedCourse(resumeBannerCourse.id);
                        setSelectedLesson(resumeBannerData.lesson.id);
                        setExpandedModule(resumeBannerData.moduleId);
                      }}
                    >
                      Continue <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* My Courses Grid */}
              {studentCourses.length === 0 ? (
                <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-foreground text-[16px] mb-2" style={{ fontWeight: 600 }}>No Courses Yet</h3>
                  <p className="text-muted-foreground text-[13px]">
                    You haven't been enrolled in any courses yet. Contact your admin to get started.
                  </p>
                </div>
              ) : (
                <>
                  <h3 className="text-foreground text-[16px] mb-4" style={{ fontWeight: 600 }}>My Courses</h3>
                  <div className="grid grid-cols-3 gap-5">
                    {studentCourses.map((c) => (
                      <CourseCard
                        key={c.id}
                        title={c.title}
                        thumbnail={c.thumbnail}
                        trainer={c.trainer}
                        duration={c.duration}
                        category={c.category}
                        progress={getProgress(c.id)}
                        showProgress
                        onContinue={() => {
                          const resume = getResumeLesson(c.id);
                          setSelectedCourse(c.id);
                          if (resume) {
                            setSelectedLesson(resume.lesson.id);
                            setExpandedModule(resume.moduleId);
                          }
                        }}
                        onClick={() => setSelectedCourse(c.id)}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {/* Course Detail */}
          {selectedCourse && course && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <button
                  onClick={() => {
                    setSelectedCourse(null);
                    setSelectedLesson(null);
                  }}
                  className="text-muted-foreground hover:text-foreground text-[13px] transition-colors"
                >
                  My Courses
                </button>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                <button
                  onClick={() => setSelectedLesson(null)}
                  className={`text-[13px] transition-colors ${
                    selectedLesson ? "text-muted-foreground hover:text-foreground" : "text-foreground"
                  }`}
                  style={{ fontWeight: selectedLesson ? 400 : 500 }}
                >
                  {course.title}
                </button>
                {selectedLesson && currentLesson && (
                  <>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground text-[13px]" style={{ fontWeight: 500 }}>{currentLesson.title}</span>
                  </>
                )}
              </div>

              {/* Progress Bar */}
              <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-4 mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>Course Progress</span>
                  <span className="text-[13px] text-primary" style={{ fontWeight: 600 }}>{getProgress(course.id)}%</span>
                </div>
                <Progress value={getProgress(course.id)} className="h-2 bg-primary/10" />
              </div>

              <div className="grid grid-cols-3 gap-6">
                {/* Left: Video Player */}
                <div className="col-span-2">
                  {selectedLesson && currentLesson ? (
                    <div className="space-y-5">
                      {/* Video Player Component - Cloudflare CDN Streaming */}
                      <VideoPlayer
                        title={currentLesson.title}
                        duration={currentLesson.duration}
                        lessonId={currentLesson.id}
                        isCompleted={completedLessons.has(currentLesson.id)}
                      />

                      {/* Lesson Info */}
                      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-5">
                        <h3 className="text-foreground text-[16px] mb-2" style={{ fontWeight: 600 }}>{currentLesson.title}</h3>
                        <p className="text-muted-foreground text-[13px] mb-4" style={{ lineHeight: 1.6 }}>
                          In this lesson, you will learn the core concepts and practical applications.
                          We'll cover both theoretical foundations and hands-on examples to ensure
                          a thorough understanding of the topic. Follow along with the code examples
                          and complete the exercises at the end.
                        </p>
                        <div className="flex items-center gap-3">
                          {completedLessons.has(currentLesson.id) ? (
                            <div className="flex items-center gap-2 text-emerald-600 text-[13px]" style={{ fontWeight: 500 }}>
                              <Check className="w-4 h-4" /> Completed
                            </div>
                          ) : (
                            <Button
                              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg gap-2"
                              onClick={() => handleMarkComplete(currentLesson.id)}
                            >
                              <Check className="w-4 h-4" /> Mark as Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-10 text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Play className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="text-foreground text-[16px] mb-2" style={{ fontWeight: 600 }}>Select a Lesson</h3>
                      <p className="text-muted-foreground text-[13px]">
                        Choose a lesson from the module list on the left to start learning.
                      </p>
                    </div>
                  )}
                </div>

                {/* Right: Module & Lesson list */}
                <div className="col-span-1 space-y-3">
                  {course.modules.length === 0 ? (
                    <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6 text-center">
                      <p className="text-muted-foreground text-[13px]">No lessons available yet. Check back soon!</p>
                    </div>
                  ) : (
                    course.modules.map((mod) => (
                      <div key={mod.id} className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border overflow-hidden">
                        <button
                          onClick={() => setExpandedModule(expandedModule === mod.id ? null : mod.id)}
                          className="w-full flex items-center justify-between px-4 py-3 hover:bg-secondary/30 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            {expandedModule === mod.id ? (
                              <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            )}
                            <span className="text-[13px] text-foreground text-left" style={{ fontWeight: 500 }}>{mod.title}</span>
                          </div>
                        </button>
                        {expandedModule === mod.id && (
                          <div className="border-t border-border">
                            {mod.lessons.map((lesson) => {
                              const isCompleted = completedLessons.has(lesson.id);
                              const isActive = selectedLesson === lesson.id;
                              return (
                                <button
                                  key={lesson.id}
                                  onClick={() => setSelectedLesson(lesson.id)}
                                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors border-b border-border last:border-b-0 ${
                                    isActive ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-secondary/30"
                                  }`}
                                >
                                  {isCompleted ? (
                                    <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                                      <Check className="w-3 h-3 text-white" />
                                    </div>
                                  ) : lesson.type === "video" ? (
                                    <Play className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                  ) : (
                                    <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-[12px] truncate ${isActive ? "text-primary" : "text-foreground"}`} style={{ fontWeight: isActive ? 500 : 400 }}>
                                      {lesson.title}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground">{lesson.duration}</p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}