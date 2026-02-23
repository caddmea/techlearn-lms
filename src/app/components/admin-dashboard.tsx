import { useState } from "react";
import { useNavigate } from "react-router";
import {
  LayoutDashboard, Users, UserCheck, BookOpen, BarChart3,
  Settings, GraduationCap, Plus, UserPlus, Layers, Activity, Code, Check,
  Trash2, AlertTriangle, Shield, Database, HardDrive, UserCog
} from "lucide-react";
import { SidebarNav, type NavItem } from "./sidebar-nav";
import { HeaderBar } from "./header-bar";
import { StatsCard } from "./stats-card";
import { CourseCard } from "./course-card";
import { PendingUsersPanel } from "./pending-users-panel";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "./ui/dialog";
import { SystemHealth } from "./system-health";
import { BackendSetupGuide } from "./backend-setup-guide";
import { SupabaseSetupGuide } from "./supabase-setup-guide";
import { R2StorageGuide } from "./r2-storage-guide";
import { useAuth } from "../context/auth-context";
import { useData } from "../context/data-context";

const adminNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Pending Approvals", icon: UserCog, path: "/dashboard/pending" },
  { label: "Manage Trainers", icon: UserCheck, path: "/dashboard/trainers" },
  { label: "Manage Students", icon: Users, path: "/dashboard/students" },
  { label: "Courses", icon: BookOpen, path: "/dashboard/courses" },
  { label: "Analytics", icon: BarChart3, path: "/dashboard/analytics" },
  { label: "System Health", icon: Activity, path: "/dashboard/health" },
  { label: "R2 Storage", icon: HardDrive, path: "/dashboard/r2-storage" },
  { label: "Supabase Setup", icon: Database, path: "/dashboard/supabase" },
  { label: "Backend Setup", icon: Code, path: "/dashboard/setup" },
  { label: "Settings", icon: Settings, path: "/dashboard/settings" },
];

const moderatorNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Pending Approvals", icon: UserCog, path: "/dashboard/pending" },
  { label: "Manage Trainers", icon: UserCheck, path: "/dashboard/trainers" },
  { label: "Manage Students", icon: Users, path: "/dashboard/students" },
  { label: "Courses", icon: BookOpen, path: "/dashboard/courses" },
  { label: "Analytics", icon: BarChart3, path: "/dashboard/analytics" },
  { label: "Settings", icon: Settings, path: "/dashboard/settings" },
];

type AdminTab = "overview" | "pending" | "trainers" | "students" | "health" | "setup" | "supabase" | "r2-storage";

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const {
    courses,
    createCourse,
    assignTrainer,
    deleteCourse,
    enrollStudent,
    enrollments,
    activities,
    users,
  } = useData();

  const isAdmin = user?.role === "admin";
  const isModerator = user?.role === "moderator";

  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [showAssignTrainer, setShowAssignTrainer] = useState(false);
  const [showEnrollStudents, setShowEnrollStudents] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingCourseId, setDeletingCourseId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  // ── Success notifications ──
  const [successMsg, setSuccessMsg] = useState("");
  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // ── Course form state ──
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseCategory, setNewCourseCategory] = useState("");
  const [newCourseDuration, setNewCourseDuration] = useState("");
  const [newCourseDescription, setNewCourseDescription] = useState("");

  // ── Assign trainer form state ──
  const [assignCourseId, setAssignCourseId] = useState("");
  const [assignTrainerId, setAssignTrainerId] = useState("");

  // ── Enroll students form state ──
  const [enrollCourseId, setEnrollCourseId] = useState("");
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const resetCourseForm = () => {
    setNewCourseTitle("");
    setNewCourseCategory("");
    setNewCourseDuration("");
    setNewCourseDescription("");
  };

  const handleCreateCourse = () => {
    if (!newCourseTitle.trim()) return;
    createCourse({
      title: newCourseTitle.trim(),
      description: newCourseDescription.trim(),
      category: newCourseCategory.trim(),
      duration: newCourseDuration.trim(),
    });
    resetCourseForm();
    setShowCreateCourse(false);
    showSuccess(`Course "${newCourseTitle.trim()}" created successfully!`);
  };

  const handleAssignTrainer = () => {
    if (!assignCourseId || !assignTrainerId) return;
    assignTrainer(assignCourseId, assignTrainerId);
    const courseName = courses.find((c) => c.id === assignCourseId)?.title;
    const trainerName = users.find((u) => u.id === assignTrainerId)?.name;
    setAssignCourseId("");
    setAssignTrainerId("");
    setShowAssignTrainer(false);
    showSuccess(`${trainerName} assigned to "${courseName}"`);
  };

  const handleEnrollStudents = () => {
    if (!enrollCourseId || selectedStudents.size === 0) return;
    selectedStudents.forEach((studentId) => {
      enrollStudent(studentId, enrollCourseId);
    });
    const courseName = courses.find((c) => c.id === enrollCourseId)?.title;
    const count = selectedStudents.size;
    setEnrollCourseId("");
    setSelectedStudents(new Set());
    setShowEnrollStudents(false);
    showSuccess(`${count} student${count > 1 ? "s" : ""} enrolled in "${courseName}"`);
  };

  const handleDeleteCourse = () => {
    if (!deletingCourseId || !isAdmin) return;
    const courseName = courses.find((c) => c.id === deletingCourseId)?.title;
    deleteCourse(deletingCourseId);
    setDeletingCourseId(null);
    setShowDeleteConfirm(false);
    showSuccess(`Course "${courseName}" deleted successfully.`);
  };

  const openDeleteConfirm = (courseId: string) => {
    setDeletingCourseId(courseId);
    setShowDeleteConfirm(true);
  };

  const toggleStudent = (studentId: string) => {
    setSelectedStudents((prev) => {
      const next = new Set(prev);
      if (next.has(studentId)) next.delete(studentId);
      else next.add(studentId);
      return next;
    });
  };

  const trainers = users.filter((u) => u.role === "trainer");
  const students = users.filter((u) => u.role === "student");
  const activeCourses = courses.filter((c) => c.status === "active").length;

  const deletingCourse = courses.find((c) => c.id === deletingCourseId);

  // Tabs available to each role
  const availableTabs: AdminTab[] = isAdmin
    ? ["overview", "pending", "trainers", "students", "health", "r2-storage", "supabase", "setup"]
    : ["overview", "pending", "trainers", "students"];

  const tabLabels: Record<AdminTab, string> = {
    overview: "Overview",
    pending: "Pending Approvals",
    trainers: "Trainers",
    students: "Students",
    health: "System Health",
    "r2-storage": "R2 Storage",
    supabase: "Supabase Setup",
    setup: "Backend Setup",
  };

  const dashboardTitle = isAdmin ? "Admin Dashboard" : "Moderator Dashboard";
  const dashboardSubtitle = isAdmin
    ? "Welcome back, manage your institute"
    : `Welcome back, ${user?.name}`;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <SidebarNav items={isAdmin ? adminNav : moderatorNav} onLogout={handleLogout} />

      <div className="flex-1 flex flex-col">
        <HeaderBar title={dashboardTitle} subtitle={dashboardSubtitle} />

        {/* Success Toast */}
        {successMsg && (
          <div className="fixed top-6 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-top-2">
            <Check className="w-4 h-4" />
            <span className="text-[13px]" style={{ fontWeight: 500 }}>{successMsg}</span>
          </div>
        )}

        <main className="flex-1 p-8 overflow-y-auto">
          {/* Role Badge */}
          {isModerator && (
            <div className="flex items-center gap-2 mb-5 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 w-fit">
              <Shield className="w-4 h-4 text-amber-600" />
              <span className="text-[12px] text-amber-700" style={{ fontWeight: 500 }}>
                Moderator access — You can create courses, assign trainers, and enroll students. Course deletion requires admin privileges.
              </span>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-4 gap-5 mb-8">
            <StatsCard title="Total Students" value={students.length} icon={GraduationCap} trend="12%" trendUp />
            <StatsCard title="Total Trainers" value={trainers.length} icon={UserCheck} trend="2" trendUp />
            <StatsCard title="Active Courses" value={activeCourses} icon={BookOpen} trend="3" trendUp />
            <StatsCard title="Total Enrollments" value={enrollments.length} icon={Layers} trend="1" trendUp />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 mb-6">
            <Button
              className="bg-primary hover:bg-primary/90 text-white rounded-lg gap-2"
              onClick={() => setShowCreateCourse(true)}
            >
              <Plus className="w-4 h-4" /> Create Course
            </Button>
            <Button
              variant="outline"
              className="rounded-lg gap-2"
              onClick={() => setShowAssignTrainer(true)}
            >
              <UserPlus className="w-4 h-4" /> Assign Trainer
            </Button>
            <Button
              variant="outline"
              className="rounded-lg gap-2"
              onClick={() => setShowEnrollStudents(true)}
            >
              <Users className="w-4 h-4" /> Enroll Students
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-secondary rounded-lg p-1 w-fit">
            {availableTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-[13px] transition-colors ${
                  activeTab === tab
                    ? "bg-white text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                style={{ fontWeight: activeTab === tab ? 500 : 400 }}
              >
                {tabLabels[tab]}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <>
              {/* Recent Activity */}
              <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border mb-8">
                <div className="px-6 py-4 border-b border-border">
                  <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>Recent Activity</h3>
                </div>
                <div className="divide-y divide-border">
                  {activities.slice(0, 8).map((activity) => (
                    <div key={activity.id} className="px-6 py-3.5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] text-white ${
                            activity.type === "enrollment"
                              ? "bg-blue-500"
                              : activity.type === "completion"
                              ? "bg-emerald-500"
                              : activity.type === "upload"
                              ? "bg-violet-500"
                              : activity.type === "deletion"
                              ? "bg-red-500"
                              : "bg-amber-500"
                          }`}
                          style={{ fontWeight: 600 }}
                        >
                          {activity.user[0]}
                        </span>
                        <div>
                          <p className="text-[13px] text-foreground">
                            <span style={{ fontWeight: 500 }}>{activity.user}</span>{" "}
                            <span className="text-muted-foreground">{activity.action}</span>{" "}
                            <span style={{ fontWeight: 500 }}>{activity.target}</span>
                          </p>
                        </div>
                      </div>
                      <span className="text-muted-foreground text-[12px] whitespace-nowrap">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Course Overview */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>
                    All Courses ({courses.length})
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-5">
                  {courses.map((course) => (
                    <div key={course.id} className="relative group">
                      <CourseCard
                        title={course.title}
                        description={course.description}
                        thumbnail={course.thumbnail}
                        trainer={course.trainer}
                        students={course.students}
                        duration={course.duration}
                        status={course.status}
                        category={course.category}
                      />
                      {/* Delete button — Admin only */}
                      {isAdmin && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openDeleteConfirm(course.id);
                          }}
                          className="absolute top-3 right-14 z-10 w-7 h-7 rounded-full bg-red-500/90 hover:bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                          title="Delete course"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === "pending" && (
            <PendingUsersPanel />
          )}

          {activeTab === "trainers" && (
            <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>All Trainers</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="text-left text-muted-foreground text-[12px] border-b border-border" style={{ fontWeight: 500 }}>
                    <th className="px-6 py-3">Trainer</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Courses</th>
                    <th className="px-6 py-3">Students</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {trainers.map((trainer) => {
                    const trainerCourses = courses.filter((c) => c.trainerId === trainer.id);
                    const trainerStudents = trainerCourses.reduce((acc, c) => acc + c.students, 0);
                    return (
                      <tr key={trainer.id} className="hover:bg-secondary/30 transition-colors">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[12px]" style={{ fontWeight: 600 }}>
                              {trainer.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                            </div>
                            <span className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>{trainer.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-[13px] text-muted-foreground">{trainer.email}</td>
                        <td className="px-6 py-3.5 text-[13px] text-foreground">{trainerCourses.length}</td>
                        <td className="px-6 py-3.5 text-[13px] text-foreground">{trainerStudents}</td>
                        <td className="px-6 py-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-100 text-emerald-700" style={{ fontWeight: 500 }}>Active</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "students" && (
            <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,0.06)] border border-border">
              <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                <h3 className="text-foreground text-[15px]" style={{ fontWeight: 600 }}>All Students</h3>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="text-left text-muted-foreground text-[12px] border-b border-border" style={{ fontWeight: 500 }}>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Enrolled Courses</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {students.map((student) => {
                    const studentEnrollments = enrollments.filter((e) => e.studentId === student.id);
                    return (
                      <tr key={student.id} className="hover:bg-secondary/30 transition-colors">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[12px]" style={{ fontWeight: 600 }}>
                              {student.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                            </div>
                            <span className="text-[13px] text-foreground" style={{ fontWeight: 500 }}>{student.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5 text-[13px] text-muted-foreground">{student.email}</td>
                        <td className="px-6 py-3.5 text-[13px] text-foreground">
                          {studentEnrollments.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {studentEnrollments.map((e) => {
                                const c = courses.find((cc) => cc.id === e.courseId);
                                return (
                                  <span key={e.courseId} className="px-2 py-0.5 rounded-full text-[11px] bg-blue-50 text-blue-600" style={{ fontWeight: 500 }}>
                                    {c?.title || e.courseId}
                                  </span>
                                );
                              })}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-[12px]">Not enrolled</span>
                          )}
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-100 text-emerald-700" style={{ fontWeight: 500 }}>Active</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "health" && isAdmin && (
            <SystemHealth />
          )}

          {activeTab === "setup" && isAdmin && (
            <BackendSetupGuide />
          )}

          {activeTab === "supabase" && isAdmin && (
            <SupabaseSetupGuide />
          )}

          {activeTab === "r2-storage" && isAdmin && (
            <R2StorageGuide />
          )}
        </main>
      </div>

      {/* ═══ Create Course Modal ═══ */}
      <Dialog open={showCreateCourse} onOpenChange={setShowCreateCourse}>
        <DialogContent className="sm:max-w-[520px] rounded-[16px]">
          <DialogHeader>
            <DialogTitle>Create New Course</DialogTitle>
            <DialogDescription>Fill in the details to create a new course.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Course Title</label>
              <Input
                placeholder="e.g. Advanced Python Programming"
                className="rounded-lg"
                value={newCourseTitle}
                onChange={(e) => setNewCourseTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Category</label>
              <Input
                placeholder="e.g. Computer Science"
                className="rounded-lg"
                value={newCourseCategory}
                onChange={(e) => setNewCourseCategory(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Duration</label>
              <Input
                placeholder="e.g. 40 hours"
                className="rounded-lg"
                value={newCourseDuration}
                onChange={(e) => setNewCourseDuration(e.target.value)}
              />
            </div>
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Description</label>
              <textarea
                placeholder="Course description..."
                className="w-full h-24 px-3 py-2 rounded-lg bg-input-background border border-input text-[14px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                value={newCourseDescription}
                onChange={(e) => setNewCourseDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-lg" onClick={() => setShowCreateCourse(false)}>
              Cancel
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-lg" onClick={handleCreateCourse}>
              Create Course
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══ Assign Trainer Modal ═══ */}
      <Dialog open={showAssignTrainer} onOpenChange={setShowAssignTrainer}>
        <DialogContent className="sm:max-w-[480px] rounded-[16px]">
          <DialogHeader>
            <DialogTitle>Assign Trainer</DialogTitle>
            <DialogDescription>Select a course and assign a trainer to it. The course status will be set to Active.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Select Course</label>
              <select
                value={assignCourseId}
                onChange={(e) => setAssignCourseId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-input-background border border-input text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Choose a course...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} {c.trainer !== "Unassigned" ? `(${c.trainer})` : "(No trainer)"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Select Trainer</label>
              <select
                value={assignTrainerId}
                onChange={(e) => setAssignTrainerId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-input-background border border-input text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Choose a trainer...</option>
                {trainers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-lg" onClick={() => setShowAssignTrainer(false)}>
              Cancel
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90 text-white rounded-lg"
              onClick={handleAssignTrainer}
              disabled={!assignCourseId || !assignTrainerId}
            >
              Assign Trainer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══ Enroll Students Modal ═══ */}
      <Dialog open={showEnrollStudents} onOpenChange={setShowEnrollStudents}>
        <DialogContent className="sm:max-w-[480px] rounded-[16px]">
          <DialogHeader>
            <DialogTitle>Enroll Students</DialogTitle>
            <DialogDescription>Select a course and choose students to enroll.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>Select Course</label>
              <select
                value={enrollCourseId}
                onChange={(e) => setEnrollCourseId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-input-background border border-input text-[14px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Choose a course...</option>
                {courses
                  .filter((c) => c.status === "active" || c.trainerId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>{c.title} ({c.trainer})</option>
                  ))}
              </select>
            </div>
            <div>
              <label className="text-[13px] text-foreground mb-1.5 block" style={{ fontWeight: 500 }}>
                Select Students {selectedStudents.size > 0 && <span className="text-primary">({selectedStudents.size} selected)</span>}
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {students.map((s) => {
                  const alreadyEnrolled = enrollCourseId
                    ? enrollments.some((e) => e.studentId === s.id && e.courseId === enrollCourseId)
                    : false;
                  return (
                    <label
                      key={s.id}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                        alreadyEnrolled
                          ? "bg-emerald-50 opacity-60 cursor-not-allowed"
                          : selectedStudents.has(s.id)
                          ? "bg-primary/5 border border-primary/20"
                          : "bg-secondary/40 hover:bg-secondary"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary/20"
                        checked={selectedStudents.has(s.id) || alreadyEnrolled}
                        disabled={alreadyEnrolled}
                        onChange={() => !alreadyEnrolled && toggleStudent(s.id)}
                      />
                      <div className="flex-1">
                        <span className="text-[13px] text-foreground block" style={{ fontWeight: 500 }}>{s.name}</span>
                        <span className="text-[11px] text-muted-foreground">{s.email}</span>
                      </div>
                      {alreadyEnrolled && (
                        <span className="text-[10px] text-emerald-600 px-2 py-0.5 rounded-full bg-emerald-100" style={{ fontWeight: 500 }}>
                          Already enrolled
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-lg" onClick={() => { setShowEnrollStudents(false); setSelectedStudents(new Set()); }}>
              Cancel
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90 text-white rounded-lg"
              onClick={handleEnrollStudents}
              disabled={!enrollCourseId || selectedStudents.size === 0}
            >
              Enroll {selectedStudents.size > 0 ? `${selectedStudents.size} Student${selectedStudents.size > 1 ? "s" : ""}` : "Students"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ═══ Delete Course Confirmation Modal (Admin Only) ═══ */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="sm:max-w-[440px] rounded-[16px]">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <DialogTitle className="text-red-700">Delete Course</DialogTitle>
                <DialogDescription className="mt-0.5">This action cannot be undone.</DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="py-2">
            <p className="text-[13px] text-foreground" style={{ lineHeight: 1.6 }}>
              Are you sure you want to permanently delete{" "}
              <span style={{ fontWeight: 600 }}>"{deletingCourse?.title}"</span>?
              This will remove all modules, lessons, and enrolled student data for this course.
            </p>
            {deletingCourse && deletingCourse.students > 0 && (
              <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span className="text-[12px] text-amber-700" style={{ fontWeight: 500 }}>
                  {deletingCourse.students} student{deletingCourse.students > 1 ? "s are" : " is"} currently enrolled in this course.
                </span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-lg" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white rounded-lg gap-2"
              onClick={handleDeleteCourse}
            >
              <Trash2 className="w-4 h-4" /> Delete Course
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}