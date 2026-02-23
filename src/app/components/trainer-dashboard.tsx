import { useState } from "react";
import { useNavigate } from "react-router";
import {
  LayoutDashboard, BookOpen, Upload, Users, UserCircle,
  Plus, Play, FileText, ChevronRight, ChevronDown, Check,
  HardDrive, X
} from "lucide-react";
import { SidebarNav, type NavItem } from "./sidebar-nav";
import { HeaderBar } from "./header-bar";
import { CourseCard } from "./course-card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { R2Upload } from "./r2-upload";
import { useAuth } from "../context/auth-context";
import { useData } from "../context/data-context";

const trainerNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "My Courses", icon: BookOpen, path: "/dashboard/my-courses" },
  { label: "Upload Lecture", icon: Upload, path: "/dashboard/upload" },
  { label: "Students", icon: Users, path: "/dashboard/students" },
  { label: "Profile", icon: UserCircle, path: "/dashboard/profile" },
];

export function TrainerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { courses, addModule, addLesson } = useData();

  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  // ── Add Module form ──
  const [showAddModule, setShowAddModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");

  // ── Upload / Lesson form ──
  const [lectureTitle, setLectureTitle] = useState("");
  const [uploadCourseId, setUploadCourseId] = useState("");
  const [uploadModuleId, setUploadModuleId] = useState("");
  const [lectureDuration, setLectureDuration] = useState("");

  // ── Success notification ──
  const [successMsg, setSuccessMsg] = useState("");
  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const trainerCourses = courses.filter((c) => c.trainerId === user?.id);
  const course = trainerCourses.find((c) => c.id === selectedCourse);

  const handleAddModule = () => {
    if (!selectedCourse || !newModuleTitle.trim()) return;
    addModule(selectedCourse, newModuleTitle.trim());
    setNewModuleTitle("");
    setShowAddModule(false);
    showSuccess(`Module "${newModuleTitle.trim()}" added!`);
  };

  const handlePublishLecture = () => {
    if (!lectureTitle.trim()) return;
    const targetCourseId = uploadCourseId || selectedCourse;
    if (!targetCourseId || !uploadModuleId) return;

    addLesson(targetCourseId, uploadModuleId, {
      title: lectureTitle.trim(),
      duration: lectureDuration.trim() || "30 min",
      type: "video",
      videoKey: uploadedFile || `lectures/${Date.now()}-${lectureTitle.replace(/\s+/g, "-").toLowerCase()}.mp4`,
    });

    const courseName = courses.find((c) => c.id === targetCourseId)?.title;
    showSuccess(`Lecture "${lectureTitle.trim()}" published to ${courseName}!`);
    setLectureTitle("");
    setLectureDuration("");
    setUploadedFile(null);
    setUploadCourseId("");
    setUploadModuleId("");
    setShowUpload(false);
  };

  // When navigating to upload, pre-select current course
  const openUpload = () => {
    if (selectedCourse) setUploadCourseId(selectedCourse);
    setShowUpload(true);
  };

  const currentUploadCourse = courses.find((c) => c.id === (uploadCourseId || selectedCourse));

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <SidebarNav items={trainerNav} onLogout={handleLogout} />

      <div className="flex-1 flex flex-col">
        <HeaderBar
          title={course ? course.title : "Trainer Dashboard"}
          subtitle={course ? `${course.category} - ${course.duration}` : `Welcome back, ${user?.name}`}
        />

        {/* Success Toast */}
        {successMsg && (
          <div className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-top-2">
            <Check className="w-4 h-4" />
            <span className="text-[13px]" style={{ fontWeight: 500 }}>{successMsg}</span>
          </div>
        )}

        <main className="flex-1 p-8 overflow-y-auto">
          {!selectedCourse && !showUpload && (
            <>
              {/* Course Cards */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-foreground text-[16px]" style={{ fontWeight: 600 }}>
                  My Courses ({trainerCourses.length})
                </h3>
              </div>

              {trainerCourses.length === 0 ? (
                <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-foreground text-[16px] mb-2" style={{ fontWeight: 600 }}>No Courses Assigned</h3>
                  <p className="text-muted-foreground text-[13px]">
                    Courses will appear here once the admin assigns you as a trainer.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-5 mb-8">
                  {trainerCourses.map((c) => (
                    <CourseCard
                      key={c.id}
                      title={c.title}
                      description={c.description}
                      thumbnail={c.thumbnail}
                      students={c.students}
                      duration={c.duration}
                      status={c.status}
                      category={c.category}
                      onClick={() => setSelectedCourse(c.id)}
                    />
                  ))}
                </div>
              )}

              {/* Quick Actions */}
              <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6">
                <h3 className="text-foreground text-[15px] mb-4" style={{ fontWeight: 600 }}>Quick Actions</h3>
                <div className="grid grid-cols-3 gap-4">
                  <button
                    onClick={() => setShowUpload(true)}
                    className="flex items-center gap-3 p-4 rounded-[12px] bg-secondary/60 hover:bg-secondary transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Upload className="w-5 h-5 text-primary" />
                    </div>
                    <div className="text-left">
                      <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>Upload Lecture</p>
                      <p className="text-[11px] text-muted-foreground">Add video content</p>
                    </div>
                  </button>
                  <button className="flex items-center gap-3 p-4 rounded-[12px] bg-secondary/60 hover:bg-secondary transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                      <Users className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div className="text-left">
                      <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>View Students</p>
                      <p className="text-[11px] text-muted-foreground">Manage enrollments</p>
                    </div>
                  </button>
                  <button className="flex items-center gap-3 p-4 rounded-[12px] bg-secondary/60 hover:bg-secondary transition-colors">
                    <div className="w-10 h-10 rounded-lg bg-violet-50 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-violet-600" />
                    </div>
                    <div className="text-left">
                      <p className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>Create Assignment</p>
                      <p className="text-[11px] text-muted-foreground">Add assessments</p>
                    </div>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Course Detail */}
          {selectedCourse && course && !showUpload && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="text-muted-foreground hover:text-foreground text-[13px] transition-colors"
                >
                  My Courses
                </button>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-foreground text-[13px]" style={{ fontWeight: 500 }}>{course.title}</span>
              </div>

              <div className="grid grid-cols-3 gap-6">
                {/* Left: Modules & Lessons */}
                <div className="col-span-2 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>
                      Modules & Lessons
                    </h3>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg gap-1.5"
                        onClick={() => setShowAddModule(true)}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Module
                      </Button>
                      <Button
                        size="sm"
                        className="bg-primary hover:bg-primary/90 text-white rounded-lg gap-1.5"
                        onClick={openUpload}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Lecture
                      </Button>
                    </div>
                  </div>

                  {/* Add Module Inline Form */}
                  {showAddModule && (
                    <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-primary/20 p-4">
                      <div className="flex items-center gap-3">
                        <Input
                          placeholder="Module title, e.g. Module 3: Advanced Topics"
                          className="rounded-lg flex-1"
                          value={newModuleTitle}
                          onChange={(e) => setNewModuleTitle(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAddModule()}
                          autoFocus
                        />
                        <Button size="sm" className="bg-primary hover:bg-primary/90 text-white rounded-lg" onClick={handleAddModule}>
                          Add
                        </Button>
                        <Button size="sm" variant="ghost" className="rounded-lg" onClick={() => setShowAddModule(false)}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {course.modules.length === 0 ? (
                    <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-dashed border-border p-8 text-center">
                      <p className="text-muted-foreground text-[13px] mb-3">No modules yet. Add your first module to start building course content.</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg gap-1.5"
                        onClick={() => setShowAddModule(true)}
                      >
                        <Plus className="w-3.5 h-3.5" /> Add First Module
                      </Button>
                    </div>
                  ) : (
                    course.modules.map((mod) => (
                      <div key={mod.id} className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border overflow-hidden">
                        <button
                          onClick={() => setExpandedModule(expandedModule === mod.id ? null : mod.id)}
                          className="w-full flex items-center justify-between px-5 py-4 hover:bg-secondary/30 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            {expandedModule === mod.id ? (
                              <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            )}
                            <span className="text-[14px] text-foreground" style={{ fontWeight: 500 }}>{mod.title}</span>
                          </div>
                          <span className="text-[12px] text-muted-foreground">{mod.lessons.length} lessons</span>
                        </button>
                        {expandedModule === mod.id && (
                          <div className="border-t border-border">
                            {mod.lessons.length === 0 ? (
                              <div className="px-5 py-4 text-center">
                                <p className="text-muted-foreground text-[12px] mb-2">No lessons in this module yet.</p>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="rounded-lg gap-1.5 text-[12px]"
                                  onClick={() => {
                                    setUploadModuleId(mod.id);
                                    openUpload();
                                  }}
                                >
                                  <Plus className="w-3 h-3" /> Upload Lecture
                                </Button>
                              </div>
                            ) : (
                              mod.lessons.map((lesson) => (
                                <div
                                  key={lesson.id}
                                  className="flex items-center justify-between px-5 py-3 hover:bg-secondary/20 transition-colors border-b border-border last:border-b-0"
                                >
                                  <div className="flex items-center gap-3">
                                    {lesson.type === "video" ? (
                                      <Play className="w-4 h-4 text-primary" />
                                    ) : lesson.type === "quiz" ? (
                                      <FileText className="w-4 h-4 text-amber-500" />
                                    ) : (
                                      <FileText className="w-4 h-4 text-violet-500" />
                                    )}
                                    <div>
                                      <span className="text-[13px] text-foreground">{lesson.title}</span>
                                      {lesson.videoKey && (
                                        <span className="text-[10px] text-orange-500 ml-2 px-1.5 py-0.5 rounded bg-orange-50" style={{ fontWeight: 500 }}>
                                          R2
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="text-[12px] text-muted-foreground">{lesson.duration}</span>
                                    <span className={`text-[11px] px-2 py-0.5 rounded-full ${
                                      lesson.type === "video" ? "bg-blue-50 text-blue-600" :
                                      lesson.type === "quiz" ? "bg-amber-50 text-amber-600" :
                                      "bg-violet-50 text-violet-600"
                                    }`} style={{ fontWeight: 500 }}>
                                      {lesson.type}
                                    </span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Right: Course Info */}
                <div className="space-y-5">
                  <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-5">
                    <h4 className="text-foreground text-[14px] mb-3" style={{ fontWeight: 600 }}>Course Info</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between text-[13px]">
                        <span className="text-muted-foreground">Status</span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] ${
                          course.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                        }`} style={{ fontWeight: 500 }}>
                          {course.status.charAt(0).toUpperCase() + course.status.slice(1)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[13px]">
                        <span className="text-muted-foreground">Students</span>
                        <span className="text-foreground" style={{ fontWeight: 500 }}>{course.students}</span>
                      </div>
                      <div className="flex justify-between text-[13px]">
                        <span className="text-muted-foreground">Duration</span>
                        <span className="text-foreground" style={{ fontWeight: 500 }}>{course.duration}</span>
                      </div>
                      <div className="flex justify-between text-[13px]">
                        <span className="text-muted-foreground">Modules</span>
                        <span className="text-foreground" style={{ fontWeight: 500 }}>{course.modules.length}</span>
                      </div>
                      <div className="flex justify-between text-[13px]">
                        <span className="text-muted-foreground">Lessons</span>
                        <span className="text-foreground" style={{ fontWeight: 500 }}>
                          {course.modules.reduce((acc, m) => acc + m.lessons.length, 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Upload Interface */}
          {showUpload && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <button
                  onClick={() => {
                    setShowUpload(false);
                    setUploadedFile(null);
                    setLectureTitle("");
                    setLectureDuration("");
                  }}
                  className="text-muted-foreground hover:text-foreground text-[13px] transition-colors"
                >
                  {course ? course.title : "Dashboard"}
                </button>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                <span className="text-foreground text-[13px]" style={{ fontWeight: 500 }}>Upload Lecture</span>
              </div>

              <div className="max-w-2xl">
                {/* R2 Upload Component */}
                <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6 mb-5">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>Upload Video to Cloudflare R2</h3>
                      <p className="text-muted-foreground text-[12px] mt-0.5">Files are uploaded to a private R2 bucket and served via Cloudflare CDN</p>
                    </div>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 text-orange-600 text-[11px]" style={{ fontWeight: 500 }}>
                      <HardDrive className="w-3 h-3" />
                      R2 Storage
                    </div>
                  </div>
                  <R2Upload
                    courseTitle={currentUploadCourse?.title}
                    onUploadComplete={(fileKey) => {
                      setUploadedFile(fileKey);
                    }}
                  />
                </div>

                {/* Lecture Details */}
                <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border p-6 mb-5">
                  <h3 className="text-foreground text-[15px] mb-4" style={{ fontWeight: 600 }}>Lecture Details</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Lecture Title *</label>
                      <Input
                        placeholder="e.g. Introduction to Neural Networks"
                        className="rounded-lg"
                        value={lectureTitle}
                        onChange={(e) => setLectureTitle(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Duration</label>
                      <Input
                        placeholder="e.g. 45 min"
                        className="rounded-lg"
                        value={lectureDuration}
                        onChange={(e) => setLectureDuration(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Select Course *</label>
                      <select
                        value={uploadCourseId || selectedCourse || ""}
                        onChange={(e) => {
                          setUploadCourseId(e.target.value);
                          setUploadModuleId("");
                        }}
                        className="w-full h-10 px-3 rounded-lg bg-input-background border border-input text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Choose a course...</option>
                        {trainerCourses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Select Module *</label>
                      <select
                        value={uploadModuleId}
                        onChange={(e) => setUploadModuleId(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg bg-input-background border border-input text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Choose a module...</option>
                        {currentUploadCourse?.modules.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.title}
                          </option>
                        ))}
                      </select>
                      {currentUploadCourse && currentUploadCourse.modules.length === 0 && (
                        <p className="text-[11px] text-amber-600 mt-1">
                          This course has no modules yet. Go to the course detail to add one first.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    className="bg-primary hover:bg-primary/90 text-white rounded-lg px-6"
                    onClick={handlePublishLecture}
                    disabled={!lectureTitle.trim() || !uploadModuleId}
                  >
                    Publish Lecture
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-lg"
                    onClick={() => {
                      setShowUpload(false);
                      setUploadedFile(null);
                      setLectureTitle("");
                      setLectureDuration("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
