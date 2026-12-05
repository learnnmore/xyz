import React, { useState, useEffect, useRef } from "react";
import { downloadPayslipPdf } from "../utils/generatePayslipPdf";
import NotificationBell from "./NotificationBell";
import {
  STORAGE_KEYS,
  getDefaultAdminUsers,
  DEFAULT_HR_EMPLOYEES,
  DEFAULT_HR_TICKETS,
  DEFAULT_ADMIN_TICKETS,
  readStoredJson,
  writeStoredJson,
  usePersistedState,
  generateNextId,
  syncTicketToQueue,
  resolveTicketAcrossQueues,
  useTimeGreeting,
  useReadNotifications,
} from "../utils/storage";
import {
  Home,
  Users,
  UserPlus,
  Building2,
  GitBranch,
  CalendarCheck,
  Plane,
  Wallet,
  BarChart2,
  Award,
  Settings,
  HelpCircle,
  Trophy,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  Clock,
  Zap,
  Check,
  TrendingUp,
  Menu,
  X as CloseIcon,
  Download,
  CheckCircle2,
  Calendar,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  Plus,
  Star,
  FileText,
  Briefcase
} from "lucide-react";

export default function HRDashboard({
  currentUser,
  dashboardTab,
  setDashboardTab,
  leaveRequestsList,
  setLeaveRequestsList,
  onboardingSteps,
  toggleOnboardingStep,
  payslipDownloaded,
  setPayslipDownloaded,
  setViewMode,
  handleLogout,
  toastMessage,
  setToastMessage
}) {
  const timeGreeting = useTimeGreeting();
  const { isRead, markAsRead, markAllRead, getUnreadCount } = useReadNotifications("bgt_read_notifs_hr");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [chartPeriod, setChartPeriod] = useState("Last 6 Months");
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(5); // Default Nov (520)
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLearnMoreModal, setShowLearnMoreModal] = useState(false);

  // Interactive Employees list (persisted in localStorage across refreshes)
  const [employees, setEmployees] = usePersistedState(
    STORAGE_KEYS.HR_EMPLOYEES,
    () => DEFAULT_HR_EMPLOYEES
  );

  // Add Employee form state
  const [newEmpName, setNewEmpName] = useState("");
  const [newEmpEmail, setNewEmpEmail] = useState("");
  const [newEmpRole, setNewEmpRole] = useState("");
  const [newEmpDept, setNewEmpDept] = useState("Engineering");
  const [newEmpSalary, setNewEmpSalary] = useState("₹75,000");

  // Pending approvals widget state
  const [approvals, setApprovals] = usePersistedState(STORAGE_KEYS.HR_APPROVALS, [
    { id: 1, initials: "PS", color: "bg-blue-100 text-blue-700", name: "Priya Sharma", action: "requested Casual Leave", time: "2 min ago", type: "leave", status: "Pending" },
    { id: 2, initials: "RK", color: "bg-purple-100 text-purple-700", name: "Rahul Mehta", action: "updated profile", time: "25 min ago", type: "review", status: "Pending" },
    { id: 3, initials: "DG", color: "bg-pink-100 text-pink-700", name: "Dinesh Gupta", action: "submitted salary claim", time: "1 hour ago", type: "review", status: "Pending" }
  ]);

  const [attendanceFilter, setAttendanceFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [hrSettings, setHrSettings] = usePersistedState(STORAGE_KEYS.HR_SETTINGS, {
    companyName: "BGT People Technologies",
    shiftTiming: "09:00 AM - 06:00 PM",
    casualQuota: 12,
    sickQuota: 12,
    autoMarkAbsent: true,
    emailAlerts: true,
    twoFactorRequired: true
  });
  const [hrTickets, setHrTickets] = usePersistedState(
    STORAGE_KEYS.HR_TICKETS,
    DEFAULT_HR_TICKETS
  );
  const [hrTicketSubject, setHrTicketSubject] = useState("");

  const searchInputRef = useRef(null);
  const activeTab = dashboardTab || "overview";

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navSections = [
    {
      title: "PEOPLE MANAGEMENT",
      items: [
        { id: "employees", label: "Employee Management", icon: Users },
        { id: "recruitment", label: "Recruitment & Onboarding", icon: UserPlus },
        { id: "departments", label: "Departments & Teams", icon: Building2 },
        { id: "org", label: "Organization Structure", icon: GitBranch }
      ]
    },
    {
      title: "OPERATIONS",
      items: [
        { id: "attendance", label: "Attendance Management", icon: CalendarCheck },
        { id: "leaves", label: "Leave Management", icon: Plane },
        { id: "payroll", label: "Payroll & Salary", icon: Wallet }
      ]
    },
    {
      title: "INSIGHTS",
      items: [
        { id: "reports", label: "Reports & Analytics", icon: BarChart2 },
        { id: "performance", label: "Performance Management", icon: Award }
      ]
    },
    {
      title: "ADMIN TOOLS",
      items: [
        { id: "settings", label: "Settings", icon: Settings },
        { id: "help", label: "Help & Support", icon: HelpCircle }
      ]
    }
  ];

  // Chart data (Jun - Nov)
  const workforceData = chartPeriod === "Last 6 Months"
    ? [
        { month: "Jun", count: 270 },
        { month: "Jul", count: 375 },
        { month: "Aug", count: 445 },
        { month: "Sep", count: 410 },
        { month: "Oct", count: 438 },
        { month: "Nov", count: 520 }
      ]
    : [
        { month: "Jan", count: 210 },
        { month: "Mar", count: 295 },
        { month: "May", count: 360 },
        { month: "Jul", count: 415 },
        { month: "Sep", count: 470 },
        { month: "Nov", count: 520 }
      ];

  const chartW = 350;
  const chartH = 120;
  const padL = 14;
  const padR = 14;
  const padT = 22;
  const padB = 10;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const points = workforceData.map((d, i) => {
    const x = padL + (i / (workforceData.length - 1)) * plotW;
    const clamped = Math.max(0, Math.min(600, d.count));
    const y = padT + ((600 - clamped) / 600) * plotH;
    return { x, y, ...d };
  });

  const buildSmoothPath = (pts) => {
    if (!pts.length) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cp1x = p0.x + (p1.x - p0.x) * 0.45;
      const cp2x = p0.x + (p1.x - p0.x) * 0.55;
      d += ` C ${cp1x} ${p0.y}, ${cp2x} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const linePath = buildSmoothPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${chartH} L ${points[0].x} ${chartH} Z`;
  const activePt = points[hoveredMonthIdx] || points[5];

  const latestLeave = leaveRequestsList[0];

  const recentActivities = [
    { id: 1, text: "Attendance processed for 482 employees", time: "2 min ago", type: "check", targetTab: "attendance" },
    { id: 2, text: "New employee joined: Anjali Verma", time: "15 min ago", type: "user", targetTab: "employees" },
    {
      id: 3,
      text: latestLeave
        ? `Leave ${latestLeave.status.toLowerCase()} for ${latestLeave.employeeName || "Employee"} (${latestLeave.type})`
        : "No recent leave requests",
      time: latestLeave ? (latestLeave.submittedAt || latestLeave.dates) : "Today",
      type: "plane",
      targetTab: "leaves",
    }
  ];

  const hrNotifications = [
    ...hrTickets
      .filter((t) => t.status !== "Resolved")
      .slice(0, 3)
      .map((t) => ({
        id: `hr-tkt-${t.id}-${t.status}`,
        text: `Helpdesk (${t.id}): ${t.subject} — ${t.emp}`,
        time: `${t.dept} • ${t.date}`,
        targetTab: "help",
      })),
    ...leaveRequestsList
      .slice(0, 3)
      .map((l) => ({
        id: `hr-leave-${l.id}-${l.status}`,
        text: `Leave ${l.status}: ${l.employeeName || "Employee"} (${l.type})`,
        time: l.submittedAt || l.dates,
        targetTab: "leaves",
      })),
    ...recentActivities.slice(0, 2),
  ];
  const hrUnreadCount = getUnreadCount(hrNotifications);

  const handleApprovalAction = (id, statusLabel) => {
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: statusLabel } : a));
    setToastMessage(`Request ${statusLabel.toLowerCase()} successfully!`);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const handleAddEmployee = (e) => {
    e.preventDefault();
    if (!newEmpName.trim() || !newEmpEmail.trim()) return;
    const existingAdminUsers = readStoredJson(STORAGE_KEYS.ADMIN_USERS, getDefaultAdminUsers());
    const nextId = generateNextId([...employees, ...existingAdminUsers], "EMP");
    const created = {
      id: nextId,
      name: newEmpName.trim(),
      role: newEmpRole.trim() || "Associate",
      dept: newEmpDept,
      email: newEmpEmail.trim(),
      phone: "+91 98765 00000",
      status: "Present",
      joined: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      salary: newEmpSalary || "₹75,000"
    };
    const nextEmployees = [created, ...employees];
    setEmployees(nextEmployees);
    writeStoredJson(STORAGE_KEYS.HR_EMPLOYEES, nextEmployees);

    // Sync newly onboarded employee into Admin User Management
    const alreadyExists = existingAdminUsers.some(
      u => u.id === created.id || u.email?.toLowerCase() === created.email.toLowerCase()
    );
    if (!alreadyExists) {
      const syncedUser = {
        id: created.id,
        name: created.name,
        role: "Employee",
        dept: created.dept,
        email: created.email,
        status: "Active",
        lastLogin: "Invited just now"
      };
      writeStoredJson(STORAGE_KEYS.ADMIN_USERS, [syncedUser, ...existingAdminUsers]);
    }

    setNewEmpName("");
    setNewEmpEmail("");
    setNewEmpRole("");
    setToastMessage(`Employee ${created.name} (${created.id}) onboarded!`);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const filteredEmployees = employees.filter(e =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.dept.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingApprovalsCount = approvals.filter(a => a.status === "Pending").length;
  const totalDisplayedEmployees = 514 + employees.length; // 520 initially matching mockup, increments when adding employee

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#f6f3ff] text-slate-800 font-sans">
      {/* LEFT DARK ROYAL-PURPLE SIDEBAR */}
      <aside
        className={`w-full lg:w-[274px] flex-shrink-0 text-white flex flex-col justify-between relative overflow-hidden z-40 transition-all ${
          sidebarOpen ? "fixed inset-y-0 left-0 max-w-[285px] shadow-2xl" : "hidden lg:flex"
        }`}
        style={{
          background: "linear-gradient(180deg, #160738 0%, #120630 58%, #22085c 100%)"
        }}
      >
        {/* Bottom purple/magenta glowing waves */}
        <svg
          viewBox="0 0 280 200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 w-full h-48 opacity-75"
        >
          <defs>
            <linearGradient id="hrSidebarWave" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#d946ef" stopOpacity="0.28" />
            </linearGradient>
          </defs>
          <path d="M0,120 C75,65 170,155 280,85 L280,200 L0,200 Z" fill="url(#hrSidebarWave)" />
          <path d="M0,155 C95,120 185,175 280,125 L280,200 L0,200 Z" fill="#7c3aed" fillOpacity="0.35" />
        </svg>

        <div className="relative z-10 flex flex-col flex-1 overflow-y-auto">
          {/* Brand Logo */}
          <div className="px-5 pt-5 pb-3 flex items-center justify-between">
            <div
              onClick={() => setDashboardTab("overview")}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center p-1 shadow-inner">
                <div className="flex items-center -space-x-1">
                  <div className="w-4 h-4 rounded-full bg-[#8b5cf6] ring-1 ring-[#160738]"></div>
                  <div className="w-4 h-4 rounded-full bg-[#ec4899] ring-1 ring-[#160738]"></div>
                  <div className="w-4 h-4 rounded-full bg-[#f97316] ring-1 ring-[#160738]"></div>
                </div>
              </div>
              <div>
                <div className="text-xl font-extrabold tracking-tight leading-none flex items-center">
                  <span className="text-white">BGT</span>
                  <span className="text-[#c084fc] ml-0.5">People</span>
                </div>
                <span className="text-xs text-purple-200/80 font-medium block mt-0.5 truncate max-w-[175px]">
                  {currentUser?.designation && currentUser.designation !== currentUser?.role
                    ? `${currentUser?.role || "HR"} • ${currentUser.designation}`
                    : `${currentUser?.role || "HR"} Portal`}
                </span>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-purple-200 hover:text-white p-1"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Dashboard Primary Active Pill */}
          <div className="px-3.5 pt-1 pb-2">
            <button
              onClick={() => {
                setDashboardTab("overview");
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-[15px] font-semibold transition-all ${
                activeTab === "overview"
                  ? "text-white border border-purple-300/25 shadow-[0_6px_20px_rgba(139,92,246,0.5)]"
                  : "text-purple-100/85 hover:text-white hover:bg-white/10"
              }`}
              style={
                activeTab === "overview"
                  ? { background: "linear-gradient(90deg, #5b21b6 0%, #8b5cf6 100%)" }
                  : undefined
              }
            >
              <Home className="w-5 h-5 flex-shrink-0" />
              <span>Dashboard</span>
            </button>
          </div>

          {/* Categorized Navigation Groups */}
          <nav className="px-3.5 py-1 space-y-3.5">
            {navSections.map((group) => (
              <div key={group.title}>
                <p className="px-3 mb-1 text-[11px] font-bold tracking-wider text-purple-300/60 uppercase">
                  {group.title}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const IconComp = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setDashboardTab(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[14px] font-medium transition-all ${
                          isActive
                            ? "text-white font-semibold border border-purple-300/25 shadow-[0_4px_16px_rgba(139,92,246,0.45)]"
                            : "text-purple-100/85 hover:text-white hover:bg-white/10"
                        }`}
                        style={
                          isActive
                            ? { background: "linear-gradient(90deg, #5b21b6 0%, #8b5cf6 100%)" }
                            : undefined
                        }
                      >
                        <IconComp className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-purple-300/85"}`} />
                        <span className="flex-1 text-left truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Bottom Sidebar Promo Card: Build a People-First Workplace */}
          <div className="px-4 mt-4 mb-3">
            <div
              className="rounded-2xl p-4 border border-purple-300/20 relative overflow-hidden shadow-xl"
              style={{
                background: "linear-gradient(135deg, #251052 0%, #4c1d95 55%, #b45309 100%)"
              }}
            >
              <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-amber-400/30 blur-xl"></div>
              <div className="flex items-center gap-3 mb-3 relative z-10">
                <div className="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300/35 flex items-center justify-center flex-shrink-0 shadow-inner">
                  <Trophy className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">
                    Build a<br />People-First<br />Workplace
                  </h4>
                </div>
              </div>
              <button
                onClick={() => setShowLearnMoreModal(true)}
                className="relative z-10 w-full py-2 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:from-[#6d28d9] hover:to-[#9333ea] text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-1"
              >
                <span>Learn More</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Sign Out */}
        <div className="relative z-10 px-4 py-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-[15px] font-medium text-purple-100/90 hover:text-white hover:bg-white/10 transition"
          >
            <LogOut className="w-5 h-5 text-purple-300" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      {/* RIGHT MAIN WORKSPACE (FULL WIDTH & HEIGHT) */}
      <div
        className="flex-1 flex flex-col min-h-screen min-w-0 relative overflow-x-hidden"
        style={{
          background: "linear-gradient(135deg, #f9f7ff 0%, #f4f0ff 55%, #efeaff 100%)"
        }}
      >
        {/* Top-Right Lavender Wave Backdrop */}
        <div className="pointer-events-none absolute top-0 right-0 w-full h-56 overflow-hidden z-0">
          <svg viewBox="0 0 1440 260" preserveAspectRatio="none" className="w-full h-full">
            <defs>
              <linearGradient id="hrTopWave" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ede9fe" stopOpacity="0.2" />
                <stop offset="60%" stopColor="#ddd6fe" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <path d="M680,0 C840,105 1020,25 1440,115 L1440,0 Z" fill="url(#hrTopWave)" />
          </svg>
        </div>

        {/* TOP HEADER BAR */}
        <header className="relative z-20 px-4 sm:px-7 lg:px-8 pt-4 pb-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl bg-white border border-purple-100 flex items-center justify-center text-slate-700 shadow-sm"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#160738] tracking-tight leading-tight">
                {timeGreeting}, {currentUser.name}! <span className="inline-block">👋</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Manage your people, process and progress.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative ml-auto">
            {/* Search Employees Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setDashboardTab("employees");
              }}
              className="hidden sm:block w-64 md:w-72"
            >
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search employees..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white/90 border border-purple-100 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
                />
              </div>
            </form>

            {/* Notifications Bell */}
            <NotificationBell
              title="HR Notifications"
              notifications={hrNotifications}
              isOpen={showNotifications}
              onToggle={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              onClose={() => setShowNotifications(false)}
              isRead={isRead}
              markAsRead={markAsRead}
              markAllRead={markAllRead}
              unreadCount={hrUnreadCount}
              onNavigate={setDashboardTab}
            />

            {/* User Avatar Dropdown */}
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-white/90 hover:bg-white border border-purple-100 shadow-sm transition"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                <img
                  src="/assets/hr_hero_woman_clean.png"
                  alt={currentUser.name}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-xl border border-purple-100 py-2 z-50 text-xs">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="font-bold text-[#160738] truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{currentUser.email} • {currentUser.role}</p>
                </div>
                <button
                  onClick={() => { setDashboardTab("settings"); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-purple-50 text-slate-700 font-medium flex items-center gap-2"
                >
                  <Settings className="w-3.5 h-3.5 text-[#7c3aed]" />
                  <span>HR Settings</span>
                </button>
                <button
                  onClick={() => { setViewMode("website"); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-purple-50 text-slate-700 font-medium flex items-center gap-2"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#7c3aed]" />
                  <span>View Landing Page</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 hover:bg-rose-50 text-rose-600 font-semibold flex items-center gap-2 border-t border-slate-100 mt-1 pt-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* MAIN CONTENT AREA (FULL WIDTH & HEIGHT) */}
        <main className="relative z-10 flex-1 flex flex-col px-4 sm:px-7 lg:px-8 pb-6 pt-2 w-full space-y-4">
          {/* =============================================================== */}
          {/* TAB 1: HR OVERVIEW DASHBOARD (EXACT MATCH TO MOCKUP IMAGE)      */}
          {/* =============================================================== */}
          {activeTab === "overview" && (
            <div className="flex-1 flex flex-col justify-between gap-4">
              {/* HERO BANNER CARD */}
              <div
                className="rounded-3xl px-6 py-6 sm:px-8 sm:py-7 relative overflow-hidden shadow-md border border-purple-200/70 flex items-center justify-between min-h-[196px]"
                style={{
                  background: "linear-gradient(108deg, #9d6ef8 0%, #bf87fb 28%, #f3b8ee 56%, #efe5ff 82%, #e6ecff 100%)"
                }}
              >
                {/* Rich multi-layered silk wave overlays */}
                <svg viewBox="0 0 1200 240" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 w-full h-full">
                  <defs>
                    <linearGradient id="hrBannerWaveBottom" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.34" />
                      <stop offset="55%" stopColor="#a855f7" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#ec4899" stopOpacity="0.12" />
                    </linearGradient>
                    <linearGradient id="hrBannerWaveTop" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
                    </linearGradient>
                  </defs>
                  <path d="M0,210 C210,120 420,235 670,130 C860,55 1030,170 1200,95 L1200,240 L0,240 Z" fill="url(#hrBannerWaveBottom)" />
                  <path d="M360,0 C540,125 760,30 1200,150 L1200,0 Z" fill="url(#hrBannerWaveTop)" />
                  <circle cx="520" cy="60" r="90" fill="#fdf2f8" fillOpacity="0.18" />
                </svg>

                {/* Left Hero Text & CTA */}
                <div className="relative z-20 max-w-lg">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#4c1d95] text-white text-[11px] font-bold mb-3 shadow-sm">
                    <Users className="w-3.5 h-3.5" />
                    <span>HR Portal</span>
                  </span>
                  <h2 className="text-2xl sm:text-[30px] font-extrabold text-[#160738] leading-[1.18] tracking-tight">
                    Empowering People.
                    <br />
                    Building a Better Tomorrow.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#2e1065]/85 mt-2 font-medium">
                    Streamline HR operations and help your team grow.
                  </p>
                  <button
                    onClick={() => setDashboardTab("employees")}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-purple-50 text-[#160738] text-xs font-extrabold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                  >
                    <span>Explore HR Tools</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Center-Right Seamless Transparent HR Leader + Quote + Plant */}
                <div className="hidden md:flex items-end justify-end gap-8 lg:gap-12 relative z-10 pr-2 lg:pr-8 self-stretch">
                  {/* Soft ambient glow behind portrait */}
                  <div className="relative flex items-end justify-center -mb-6 sm:-mb-7 h-52 lg:h-[220px] flex-shrink-0">
                    <div className="pointer-events-none absolute bottom-4 w-44 h-44 rounded-full bg-white/40 blur-2xl"></div>
                    <img
                      src="/assets/hr_hero_woman_clean.png"
                      alt="HR Leader"
                      className="relative z-10 h-full w-auto object-contain object-bottom drop-shadow-[0_12px_20px_rgba(76,29,149,0.2)] select-none"
                      onError={(e) => {
                        e.currentTarget.src = "/assets/hero_clean.png";
                      }}
                    />
                  </div>

                  {/* Script Quote + Potted Plant */}
                  <div className="hidden lg:flex items-center gap-4 self-center">
                    <div className="flex flex-col items-center justify-center text-center">
                      <p className="font-script text-[30px] xl:text-[34px] leading-[1.08] text-[#3b0764] transform -rotate-6 drop-shadow-2xs">
                        People
                        <br />
                        Progress
                        <br />
                        Together
                      </p>
                      <svg viewBox="0 0 130 16" className="w-28 h-3.5 -mt-0.5 text-[#7c3aed]">
                        <path d="M6,11 Q65,2 124,9" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                      </svg>
                    </div>

                    {/* Clean Minimalist Potted Plant SVG on Far Right */}
                    <svg viewBox="0 0 90 120" className="w-16 xl:w-20 h-24 xl:h-28 -mb-14 flex-shrink-0 drop-shadow-md">
                      <ellipse cx="45" cy="112" rx="22" ry="4" fill="#6d28d9" fillOpacity="0.18" />
                      {/* Leaves */}
                      <path d="M45,74 C30,54 16,42 18,22 C34,30 43,48 45,74 Z" fill="#16a34a" />
                      <path d="M45,74 C60,54 74,42 72,22 C56,30 47,48 45,74 Z" fill="#22c55e" />
                      <path d="M45,74 C36,48 38,24 45,8 C52,24 54,48 45,74 Z" fill="#15803d" />
                      <path d="M45,74 C24,62 12,56 8,42 C24,44 36,56 45,74 Z" fill="#4ade80" />
                      <path d="M45,74 C66,62 78,56 82,42 C66,44 54,56 45,74 Z" fill="#16a34a" />
                      {/* Ceramic Pot */}
                      <path d="M25,74 L65,74 L59,110 C58,113 32,113 31,110 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                      <rect x="22" y="70" width="46" height="7" rx="3.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* ROW 1: 5 PASTEL KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {/* 1. Total Employees */}
                <div
                  onClick={() => setDashboardTab("employees")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f1edff 60%, #f8f6ff 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Total Employees</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">{totalDisplayedEmployees}</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a]">↑ 5% vs last month</p>
                    </div>
                  </div>
                  <div className="flex items-end gap-0.5 h-9 opacity-50">
                    <span className="w-1.5 h-3 bg-purple-400 rounded-t-sm"></span>
                    <span className="w-1.5 h-5 bg-purple-400 rounded-t-sm"></span>
                    <span className="w-1.5 h-7 bg-purple-500 rounded-t-sm"></span>
                    <span className="w-1.5 h-9 bg-purple-600 rounded-t-sm"></span>
                  </div>
                </div>

                {/* 2. Present Today */}
                <div
                  onClick={() => setDashboardTab("attendance")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #e4fcf0 60%, #f3fef9 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Present Today</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">482</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a]">92.7% attendance</p>
                    </div>
                  </div>
                  <svg viewBox="0 0 46 24" className="w-10 h-6 text-emerald-500 flex-shrink-0">
                    <path d="M2,20 Q12,10 20,14 T34,6 T44,10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>

                {/* 3. On Leave */}
                <div
                  onClick={() => setDashboardTab("leaves")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff1e1 60%, #fff9f2 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Plane className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">On Leave</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">38</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a]">↑ 2% vs last month</p>
                    </div>
                  </div>
                  <div className="flex items-end gap-0.5 h-9 opacity-45">
                    <span className="w-1.5 h-3 bg-orange-400 rounded-t-sm"></span>
                    <span className="w-1.5 h-5 bg-orange-400 rounded-t-sm"></span>
                    <span className="w-1.5 h-7 bg-orange-400 rounded-t-sm"></span>
                    <span className="w-1.5 h-9 bg-orange-500 rounded-t-sm"></span>
                  </div>
                </div>

                {/* 4. Pending Requests */}
                <div
                  onClick={() => setDashboardTab("leaves")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#ffc9de]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #ffd8e8 0%, #ffecf3 60%, #fff6fa 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#ec4899] to-[#db2777] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Pending Requests</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">{21 + pendingApprovalsCount}</h3>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#7c3aed] self-end hover:underline whitespace-nowrap">
                    View All →
                  </span>
                </div>

                {/* 5. Departments */}
                <div
                  onClick={() => setDashboardTab("departments")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#c7dcff]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #dceafe 0%, #ebf3ff 60%, #f5f9ff 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Departments</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">8</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a]">+1 new</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ROW 2: WORKFORCE OVERVIEW + DEPARTMENT DISTRIBUTION + QUICK ACTIONS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* 1. Workforce Overview Area Chart */}
                <div className="lg:col-span-5 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <BarChart2 className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Workforce Overview</h3>
                    </div>
                    <select
                      value={chartPeriod}
                      onChange={(e) => setChartPeriod(e.target.value)}
                      className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-full px-3 py-1 focus:outline-none focus:ring-2 focus:ring-purple-300 cursor-pointer"
                    >
                      <option>Last 6 Months</option>
                      <option>This Year</option>
                    </select>
                  </div>

                  <div className="flex items-stretch">
                    <div className="flex flex-col justify-between text-[10px] font-medium text-slate-400 pr-2.5 py-3 select-none">
                      <span>600</span>
                      <span>400</span>
                      <span>200</span>
                    </div>

                    <div className="flex-1">
                      <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-36 overflow-visible">
                        <defs>
                          <linearGradient id="hrWorkforceGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>

                        {[0, 0.5, 1].map((f, idx) => (
                          <line
                            key={idx}
                            x1={padL}
                            y1={padT + f * plotH}
                            x2={chartW - padR}
                            y2={padT + f * plotH}
                            stroke="#f1f5f9"
                            strokeWidth="1"
                          />
                        ))}

                        <line
                          x1={activePt.x}
                          y1={activePt.y}
                          x2={activePt.x}
                          y2={chartH}
                          stroke="#a78bfa"
                          strokeDasharray="3 3"
                          strokeWidth="1.2"
                        />

                        <path d={areaPath} fill="url(#hrWorkforceGrad)" />
                        <path d={linePath} fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" />

                        <g transform={`translate(${Math.min(Math.max(activePt.x, 28), chartW - 28)}, ${Math.max(activePt.y - 24, 2)})`}>
                          <rect x="-22" y="-10" width="44" height="20" rx="8" fill="#160738" />
                          <text x="0" y="3" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">
                            {activePt.count}
                          </text>
                        </g>

                        {points.map((pt, idx) => (
                          <g key={pt.month} onMouseEnter={() => setHoveredMonthIdx(idx)} className="cursor-pointer">
                            <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={hoveredMonthIdx === idx ? "4.5" : "3.5"}
                              fill="#ffffff"
                              stroke="#7c3aed"
                              strokeWidth={hoveredMonthIdx === idx ? "2.8" : "2"}
                            />
                          </g>
                        ))}
                      </svg>

                      <div className="flex justify-between px-2 text-[11px] font-medium text-slate-500 mt-1">
                        {workforceData.map((d, idx) => (
                          <span
                            key={d.month}
                            onMouseEnter={() => setHoveredMonthIdx(idx)}
                            className={`cursor-pointer ${hoveredMonthIdx === idx ? "text-[#7c3aed] font-bold" : ""}`}
                          >
                            {d.month}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Department Distribution Donut */}
                <div className="lg:col-span-4 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Plane className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Department Distribution</h3>
                    </div>
                    <button
                      onClick={() => setDashboardTab("departments")}
                      className="text-xs font-bold text-[#7c3aed] hover:underline"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="flex items-center justify-around gap-3 my-auto py-1">
                    <div className="relative w-32 h-32 flex items-center justify-center flex-shrink-0">
                      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#f1f5f9" strokeWidth="14" />
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#7c3aed" strokeWidth="14" strokeDasharray="92 289" strokeDashoffset="0" strokeLinecap="round" />
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#3b82f6" strokeWidth="14" strokeDasharray="81 289" strokeDashoffset="-98" strokeLinecap="round" />
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#10b981" strokeWidth="14" strokeDasharray="68 289" strokeDashoffset="-185" strokeLinecap="round" />
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#f59e0b" strokeWidth="14" strokeDasharray="46 289" strokeDashoffset="-258" strokeLinecap="round" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-black text-[#160738] leading-none">{totalDisplayedEmployees}</span>
                        <span className="text-[11px] font-medium text-slate-400 mt-0.5">Total</span>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs flex-1 max-w-[155px]">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-slate-600 font-medium">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#7c3aed]"></span>Engineering
                        </span>
                        <span className="font-bold text-[#160738]">32%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-slate-600 font-medium">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]"></span>Product
                        </span>
                        <span className="font-bold text-[#160738]">28%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-slate-600 font-medium">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]"></span>Sales
                        </span>
                        <span className="font-bold text-[#160738]">24%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-slate-600 font-medium">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span>Marketing
                        </span>
                        <span className="font-bold text-[#160738]">16%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Quick Actions (3x2 Pastel Grid) */}
                <div className="lg:col-span-3 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-[#7c3aed] fill-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Quick Actions</h3>
                    </div>
                    <button
                      onClick={() => setDashboardTab("employees")}
                      className="text-xs font-bold text-[#7c3aed] hover:underline"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 my-auto">
                    <button
                      onClick={() => setDashboardTab("recruitment")}
                      className="rounded-xl p-2.5 bg-[#f3efff] hover:bg-[#ebe4ff] border border-purple-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]"
                    >
                      <UserPlus className="w-5 h-5 text-[#7c3aed]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Add Employee</span>
                    </button>

                    <button
                      onClick={() => setDashboardTab("leaves")}
                      className="rounded-xl p-2.5 bg-[#e6fbf0] hover:bg-[#d4f7e6] border border-emerald-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]"
                    >
                      <CalendarCheck className="w-5 h-5 text-[#059669]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Approve Leave</span>
                    </button>

                    <button
                      onClick={() => setDashboardTab("payroll")}
                      className="rounded-xl p-2.5 bg-[#fff1e6] hover:bg-[#ffe5d1] border border-orange-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]"
                    >
                      <Wallet className="w-5 h-5 text-[#ea580c]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Process Payroll</span>
                    </button>

                    <button
                      onClick={() => setDashboardTab("reports")}
                      className="rounded-xl p-2.5 bg-[#e8f1ff] hover:bg-[#d8e7ff] border border-blue-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]"
                    >
                      <BarChart2 className="w-5 h-5 text-[#2563eb]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">View Reports</span>
                    </button>

                    <button
                      onClick={() => setDashboardTab("departments")}
                      className="rounded-xl p-2.5 bg-[#fef6e4] hover:bg-[#fdeccb] border border-amber-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]"
                    >
                      <Users className="w-5 h-5 text-[#d97706]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Manage Teams</span>
                    </button>

                    <button
                      onClick={() => setDashboardTab("settings")}
                      className="rounded-xl p-2.5 bg-[#f5edff] hover:bg-[#eadbff] border border-purple-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]"
                    >
                      <Settings className="w-5 h-5 text-[#7c3aed]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Settings</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ROW 3: PENDING APPROVALS + RECENT ACTIVITIES + HR INSIGHTS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
                {/* 1. Pending Approvals */}
                <div className="lg:col-span-4 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Pending Approvals</h3>
                      <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {pendingApprovalsCount}
                      </span>
                    </div>
                    <button
                      onClick={() => setDashboardTab("leaves")}
                      className="text-xs font-bold text-[#7c3aed] hover:underline"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="space-y-3 my-auto">
                    {approvals.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 py-1 border-b border-slate-100/70 last:border-b-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center flex-shrink-0 ${item.color}`}>
                            {item.initials}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-slate-700 truncate">
                              <strong className="text-[#160738]">{item.name}</strong> {item.action}
                            </p>
                            <span className="text-[10px] text-slate-400">{item.time}</span>
                          </div>
                        </div>

                        {item.status === "Pending" ? (
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {item.type === "leave" ? (
                              <>
                                <button
                                  onClick={() => handleApprovalAction(item.id, "Approved")}
                                  className="px-2.5 py-1 rounded-full bg-[#dcfce7] hover:bg-emerald-200 text-[#15803d] text-[10px] font-bold transition"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleApprovalAction(item.id, "Rejected")}
                                  className="px-2.5 py-1 rounded-full bg-[#ffe4e6] hover:bg-rose-200 text-[#be123c] text-[10px] font-bold transition"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => handleApprovalAction(item.id, "Reviewed")}
                                className="px-3 py-1 rounded-full bg-[#ede9fe] hover:bg-purple-200 text-[#6d28d9] text-[10px] font-bold transition"
                              >
                                Review
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">
                            {item.status}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Recent Activities */}
                <div className="lg:col-span-4 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Recent Activities</h3>
                    </div>
                    <button
                      onClick={() => setDashboardTab("reports")}
                      className="text-xs font-bold text-[#7c3aed] hover:underline"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="space-y-2.5 my-auto">
                    {recentActivities.map((act) => (
                      <button
                        type="button"
                        key={act.id}
                        onClick={() => {
                          markAsRead(act.id);
                          setDashboardTab(act.targetTab || "overview");
                        }}
                        className="w-full text-left flex items-center justify-between gap-2 py-1.5 px-2 -mx-2 rounded-xl hover:bg-purple-50/70 border-b border-slate-100/70 last:border-b-0 transition cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {act.type === "check" && (
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                              <Check className="w-4 h-4 stroke-[2.5]" />
                            </div>
                          )}
                          {act.type === "user" && (
                            <div className="w-8 h-8 rounded-full bg-purple-100 text-[#7c3aed] flex items-center justify-center flex-shrink-0">
                              <Users className="w-4 h-4" />
                            </div>
                          )}
                          {act.type === "plane" && (
                            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                              <Plane className="w-4 h-4" />
                            </div>
                          )}
                          <p className="text-xs font-semibold text-slate-700 truncate">{act.text}</p>
                        </div>
                        <span className="text-[11px] text-slate-400 flex-shrink-0 whitespace-nowrap">{act.time}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. HR Insights Vibrant Card with Target Bullseye */}
                <div
                  className="lg:col-span-4 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden flex items-center justify-between min-h-[175px]"
                  style={{
                    background: "linear-gradient(135deg, #2b0f66 0%, #5b21b6 50%, #7c3aed 100%)"
                  }}
                >
                  {/* Decorative ascending translucent bars in background */}
                  <div className="pointer-events-none absolute bottom-0 right-16 flex items-end gap-2 opacity-20">
                    <span className="w-4 h-10 bg-purple-300 rounded-t-md"></span>
                    <span className="w-4 h-16 bg-purple-300 rounded-t-md"></span>
                    <span className="w-4 h-24 bg-purple-200 rounded-t-md"></span>
                    <span className="w-4 h-32 bg-purple-200 rounded-t-md"></span>
                  </div>

                  <div className="relative z-10 flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center gap-2 text-purple-200 text-xs font-bold mb-2">
                        <TrendingUp className="w-4 h-4 text-purple-200" />
                        <span>HR Insights</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-3xl sm:text-4xl font-black tracking-tight">92.7%</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[11px] font-bold border border-emerald-400/30">
                          ↑ 2.4%
                        </span>
                      </div>
                      <p className="text-xs text-purple-200 mt-1 font-medium">Overall Attendance</p>
                    </div>

                    <button
                      onClick={() => setDashboardTab("reports")}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-purple-50 text-[#160738] text-xs font-extrabold shadow-md w-fit transition"
                    >
                      <span>View Detailed Report</span>
                      <span>→</span>
                    </button>
                  </div>

                  {/* Crisp 3D-style Bullseye Target & Arrow SVG */}
                  <svg viewBox="0 0 110 110" className="w-24 h-24 sm:w-28 sm:h-28 relative z-10 flex-shrink-0 drop-shadow-xl">
                    <circle cx="55" cy="58" r="38" fill="#ffffff" stroke="#a855f7" strokeWidth="7" />
                    <circle cx="55" cy="58" r="24" fill="#ffffff" stroke="#ec4899" strokeWidth="7" />
                    <circle cx="55" cy="58" r="10" fill="#7c3aed" />
                    <line x1="88" y1="22" x2="57" y2="56" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                    <polygon points="88,22 96,12 99,20 91,25" fill="#7c3aed" />
                    <polygon points="88,22 83,13 91,15" fill="#a855f7" />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 2: EMPLOYEE MANAGEMENT                                      */}
          {/* =============================================================== */}
          {activeTab === "employees" && (
            <div className="space-y-5">
              {/* Top Pastel KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f1edff 60%, #f8f6ff 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md"><Users className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Total Employees</p><h3 className="text-2xl font-extrabold text-[#160738]">{totalDisplayedEmployees}</h3><p className="text-[11px] font-semibold text-[#16a34a]">↑ 5% vs last month</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #e4fcf0 60%, #f3fef9 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md"><Check className="w-5 h-5 stroke-[3]" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Active Full-Time</p><h3 className="text-2xl font-extrabold text-[#160738]">492</h3><p className="text-[11px] font-semibold text-[#16a34a]">94.6% retention</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#c7dcff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #dceafe 0%, #ebf3ff 60%, #f5f9ff 100%)" }}>
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white flex items-center justify-center shadow-md"><Briefcase className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Hybrid / Remote</p><h3 className="text-2xl font-extrabold text-[#160738]">128</h3><p className="text-[11px] font-semibold text-blue-700">Across 8 departments</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff1e1 60%, #fff9f2 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white flex items-center justify-center shadow-md"><UserPlus className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">New Hires (Q4)</p><h3 className="text-2xl font-extrabold text-[#160738]">+14</h3><p className="text-[11px] font-semibold text-[#16a34a]">Onboarded this quarter</p></div>
                </div>
              </div>

              <div className="bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-extrabold text-[#160738]">Employee Directory ({filteredEmployees.filter(e => deptFilter === "All" || e.dept === deptFilter).length} Profiles)</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Search, filter by department, and manage active staff records.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="px-3 py-2 rounded-full border border-purple-100 bg-purple-50/50 text-xs font-semibold text-[#160738] focus:outline-none focus:ring-2 focus:ring-purple-400"
                  >
                    <option value="All">All Departments</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Product">Product</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Human Resources">Human Resources</option>
                  </select>
                  <div className="relative flex-1 sm:w-56">
                    <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter name or ID..."
                      className="w-full pl-9 pr-4 py-2 rounded-full border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                  <button
                    onClick={() => setDashboardTab("recruitment")}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white text-xs font-bold shadow flex items-center gap-1.5 flex-shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Employee</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredEmployees.filter(e => deptFilter === "All" || e.dept === deptFilter).map((emp) => (
                  <div key={emp.id} className="bg-white/95 p-5 rounded-2xl border border-purple-100/90 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#ede9fe] text-[#7c3aed] font-bold">{emp.id}</span>
                        <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                          emp.status === "Present" ? "bg-[#dcfce7] text-[#15803d]" : "bg-[#ffedd5] text-[#c2410c]"
                        }`}>{emp.status}</span>
                      </div>
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#7c3aed] to-[#ec4899] text-white font-bold text-lg flex items-center justify-center shadow">
                          {emp.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-[#160738]">{emp.name}</h4>
                          <p className="text-xs text-[#7c3aed] font-semibold">{emp.role}</p>
                          <p className="text-[11px] text-slate-400">{emp.dept}</p>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-500">
                        <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-purple-400" /><span>{emp.email}</span></div>
                        <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-purple-400" /><span>{emp.phone}</span></div>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400">Joined: {emp.joined}</span>
                      <span className="font-extrabold text-[#160738]">{emp.salary}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 3: RECRUITMENT & ONBOARDING                                 */}
          {/* =============================================================== */}
          {activeTab === "recruitment" && (
            <div className="space-y-5">
              {/* Top Pastel KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f1edff 60%, #f8f6ff 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md"><Briefcase className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Open Positions</p><h3 className="text-2xl font-extrabold text-[#160738]">12</h3><p className="text-[11px] font-semibold text-[#7c3aed]">4 Urgent Roles</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#c7dcff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #dceafe 0%, #ebf3ff 60%, #f5f9ff 100%)" }}>
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white flex items-center justify-center shadow-md"><Users className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Active Candidates</p><h3 className="text-2xl font-extrabold text-[#160738]">64</h3><p className="text-[11px] font-semibold text-[#16a34a]">↑ 18% pipeline</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff1e1 60%, #fff9f2 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white flex items-center justify-center shadow-md"><Calendar className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Interviews Today</p><h3 className="text-2xl font-extrabold text-[#160738]">7</h3><p className="text-[11px] font-semibold text-orange-700">3 Technical, 4 HR</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #e4fcf0 60%, #f3fef9 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md"><CheckCircle2 className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Onboarding Active</p><h3 className="text-2xl font-extrabold text-[#160738]">9</h3><p className="text-[11px] font-semibold text-[#16a34a]">82% avg completion</p></div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm">
                  <h3 className="font-bold text-base text-[#160738] mb-4 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-[#7c3aed]" />
                    <span>Onboard New Employee</span>
                  </h3>
                  <form onSubmit={handleAddEmployee} className="space-y-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                      <input type="text" required value={newEmpName} onChange={(e) => setNewEmpName(e.target.value)} placeholder="e.g. Rohan Kulkarni" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Work Email</label>
                      <input type="email" required pattern="^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$" title="Enter a valid work email in user@company.domain format" value={newEmpEmail} onChange={(e) => setNewEmpEmail(e.target.value)} placeholder="rohan@bgtpeople.com" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Department</label>
                        <select value={newEmpDept} onChange={(e) => setNewEmpDept(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400">
                          <option>Engineering</option>
                          <option>Product</option>
                          <option>Sales</option>
                          <option>Marketing</option>
                          <option>Human Resources</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Monthly Salary</label>
                        <input type="text" value={newEmpSalary} onChange={(e) => setNewEmpSalary(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Designation</label>
                      <input type="text" value={newEmpRole} onChange={(e) => setNewEmpRole(e.target.value)} placeholder="e.g. Product Engineer" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                    </div>
                    <button type="submit" className="w-full py-3 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white font-bold shadow-md hover:opacity-95 transition">
                      Add & Start Onboarding
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 space-y-5">
                  <div className="bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base text-[#160738]">Active Onboarding Checklist</h3>
                      <span className="px-3 py-1 rounded-full bg-[#ede9fe] text-[#7c3aed] text-xs font-bold">
                        {onboardingSteps.filter(s => s.done).length} / {onboardingSteps.length} Completed
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {onboardingSteps.map((step) => (
                        <div
                          key={step.id}
                          onClick={() => toggleOnboardingStep(step.id)}
                          className={`p-3.5 rounded-xl border cursor-pointer flex items-center gap-3 transition ${
                            step.done ? "bg-[#ecfdf5] border-emerald-200" : "bg-purple-50/40 border-purple-100 hover:bg-purple-50"
                          }`}
                        >
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                            step.done ? "bg-emerald-600 text-white" : "border-2 border-purple-300 text-transparent"
                          }`}>✓</div>
                          <span className={`text-xs sm:text-sm font-semibold ${step.done ? "text-emerald-900 line-through opacity-80" : "text-[#160738]"}`}>
                            {step.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 4: DEPARTMENTS & TEAMS                                      */}
          {/* =============================================================== */}
          {activeTab === "departments" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-4 border border-[#c7dcff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #dceafe 0%, #ebf3ff 60%, #f5f9ff 100%)" }}>
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white flex items-center justify-center shadow-md"><Building2 className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Total Departments</p><h3 className="text-2xl font-extrabold text-[#160738]">8</h3><p className="text-[11px] font-semibold text-[#16a34a]">+1 new this quarter</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f1edff 60%, #f8f6ff 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md"><Users className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Tech & Product</p><h3 className="text-2xl font-extrabold text-[#160738]">60%</h3><p className="text-[11px] font-semibold text-[#7c3aed]">312 Specialists</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #e4fcf0 60%, #f3fef9 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md"><TrendingUp className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Sales & Growth</p><h3 className="text-2xl font-extrabold text-[#160738]">40%</h3><p className="text-[11px] font-semibold text-[#16a34a]">208 Members</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff1e1 60%, #fff9f2 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white flex items-center justify-center shadow-md"><Award className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Avg Team Size</p><h3 className="text-2xl font-extrabold text-[#160738]">65</h3><p className="text-[11px] font-semibold text-orange-700">Optimal span</p></div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: "Engineering", lead: "Arjun Menon", count: 166, share: "32%", budget: 88, badge: "bg-[#ede9fe] text-[#7c3aed]", bar: "from-[#7c3aed] to-[#a855f7]" },
                  { name: "Product & Design", lead: "Meera Kapoor", count: 146, share: "28%", budget: 82, badge: "bg-[#dbeafe] text-[#2563eb]", bar: "from-[#3b82f6] to-[#60a5fa]" },
                  { name: "Enterprise Sales", lead: "Vikram Malhotra", count: 125, share: "24%", budget: 94, badge: "bg-[#dcfce7] text-[#15803d]", bar: "from-[#10b981] to-[#34d399]" },
                  { name: "Marketing & Brand", lead: "Anjali Verma", count: 48, share: "9%", budget: 76, badge: "bg-[#ffedd5] text-[#c2410c]", bar: "from-[#f59e0b] to-[#fbbf24]" },
                  { name: "Human Resources", lead: currentUser.name, count: 12, share: "2.3%", budget: 90, badge: "bg-[#ffe4e6] text-[#be123c]", bar: "from-[#ec4899] to-[#f472b6]" },
                  { name: "Finance & Payroll", lead: "Suresh Iyer", count: 9, share: "1.7%", budget: 85, badge: "bg-[#ede9fe] text-[#7c3aed]", bar: "from-[#6366f1] to-[#818cf8]" },
                  { name: "Customer Success", lead: "Neha Gupta", count: 8, share: "1.5%", budget: 79, badge: "bg-[#dcfce7] text-[#15803d]", bar: "from-[#14b8a6] to-[#2dd4bf]" },
                  { name: "IT & Security", lead: "Karthik Rao", count: 6, share: "1.5%", budget: 92, badge: "bg-[#dbeafe] text-[#2563eb]", bar: "from-[#0ea5e9] to-[#38bdf8]" }
                ].map((dept, i) => (
                  <div key={i} className="bg-white/95 p-5 rounded-2xl border border-purple-100/90 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${dept.badge}`}>{dept.share}</span>
                        <span className="text-xs font-extrabold text-[#160738]">{dept.count} Staff</span>
                      </div>
                      <h4 className="font-extrabold text-base text-[#160738] mt-3">{dept.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Lead: <strong>{dept.lead}</strong></p>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold text-slate-500 mb-1">
                        <span>Headcount Capacity</span>
                        <span>{dept.budget}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full bg-gradient-to-r ${dept.bar}`} style={{ width: `${dept.budget}%` }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 5: ORGANIZATION STRUCTURE                                   */}
          {/* =============================================================== */}
          {activeTab === "org" && (
            <div className="space-y-5">
              <div className="bg-white/95 p-6 sm:p-8 rounded-2xl border border-purple-100/90 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#160738]">Organization Hierarchy & Reporting Structure</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Visual reporting tree across leadership, department heads, and teams (520 total).</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#ede9fe] text-[#7c3aed] text-xs font-bold">4 Reporting Tiers</span>
                </div>

                {/* Tier 1: Executive */}
                <div className="flex flex-col items-center">
                  <div className="px-6 py-4 rounded-2xl border border-purple-200 shadow-md text-center w-64" style={{ background: "linear-gradient(135deg, #2e0f69 0%, #5b21b6 100%)" }}>
                    <span className="text-[10px] uppercase tracking-widest text-purple-200 font-bold">Chief Executive</span>
                    <h4 className="text-base font-extrabold text-white mt-0.5">Raghavendra Rao</h4>
                    <p className="text-xs text-purple-200">CEO • BGT People Technologies</p>
                  </div>
                  <div className="w-0.5 h-7 bg-purple-300"></div>
                  <div className="w-3/4 h-0.5 bg-purple-300 hidden md:block"></div>
                </div>

                {/* Tier 2: Department Heads */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { title: "HR & People Ops", head: currentUser.name, count: "12 Direct • All Staff", bg: "linear-gradient(135deg, #e2dbff 0%, #f5f2ff 100%)", border: "border-purple-200", accent: "text-[#7c3aed]", teams: ["Talent Acquisition", "Payroll & Compliance"] },
                    { title: "Engineering", head: "Arjun Menon", count: "166 Engineers", bg: "linear-gradient(135deg, #dceafe 0%, #f5f9ff 100%)", border: "border-blue-200", accent: "text-blue-700", teams: ["Frontend & Mobile", "Backend & Cloud", "QA Automation"] },
                    { title: "Product & Design", head: "Meera Kapoor", count: "146 Specialists", bg: "linear-gradient(135deg, #cbf8e1 0%, #f3fef9 100%)", border: "border-emerald-200", accent: "text-emerald-700", teams: ["Core Product", "UI/UX Research"] },
                    { title: "Sales & Marketing", head: "Vikram Malhotra", count: "208 Members", bg: "linear-gradient(135deg, #ffe2c2 0%, #fff9f2 100%)", border: "border-orange-200", accent: "text-orange-700", teams: ["Enterprise Sales", "Growth Marketing"] }
                  ].map((branch, idx) => (
                    <div key={idx} className={`p-5 rounded-2xl border ${branch.border} shadow-sm flex flex-col justify-between space-y-3`} style={{ background: branch.bg }}>
                      <div>
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${branch.accent}`}>{branch.title}</span>
                        <h4 className="text-base font-extrabold text-[#160738] mt-1">{branch.head}</h4>
                        <p className="text-xs text-slate-600">{branch.count}</p>
                      </div>
                      <div className="pt-3 border-t border-black/5 space-y-1.5">
                        {branch.teams.map((t, i) => (
                          <div key={i} className="px-3 py-1.5 rounded-xl bg-white/85 text-xs font-semibold text-[#160738] shadow-2xs flex items-center justify-between">
                            <span>{t}</span>
                            <span className="w-2 h-2 rounded-full bg-[#7c3aed]"></span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 6: ATTENDANCE MANAGEMENT                                    */}
          {/* =============================================================== */}
          {activeTab === "attendance" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #e4fcf0 60%, #f3fef9 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md"><Check className="w-5 h-5 stroke-[3]" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Present Today</p><h3 className="text-2xl font-extrabold text-[#160738]">482</h3><p className="text-[11px] font-semibold text-[#16a34a]">92.7% attendance</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f1edff 60%, #f8f6ff 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md"><Clock className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">On-Time Check-In</p><h3 className="text-2xl font-extrabold text-[#160738]">451</h3><p className="text-[11px] font-semibold text-[#7c3aed]">Before 09:30 AM</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff1e1 60%, #fff9f2 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white flex items-center justify-center shadow-md"><Clock className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Late Check-Ins</p><h3 className="text-2xl font-extrabold text-[#160738]">31</h3><p className="text-[11px] font-semibold text-orange-700">6.4% of present</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffc9de]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #ffd8e8 0%, #ffecf3 60%, #fff6fa 100%)" }}>
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#ec4899] to-[#db2777] text-white flex items-center justify-center shadow-md"><Plane className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">On Leave / Absent</p><h3 className="text-2xl font-extrabold text-[#160738]">38</h3><p className="text-[11px] font-semibold text-rose-700">Approved leaves</p></div>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl border border-purple-100/90 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-base text-[#160738]">Daily Company Attendance Log (Dec 02, 2026)</h3>
                    <p className="text-xs text-slate-500">Live biometric & geo-fenced shift check-in records</p>
                  </div>
                  <div className="flex gap-2">
                    {["All", "On Time", "Late Login", "On Leave"].map(status => (
                      <button
                        key={status}
                        onClick={() => setAttendanceFilter(status)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                          attendanceFilter === status ? "bg-[#7c3aed] text-white shadow" : "bg-purple-50 text-[#7c3aed] hover:bg-purple-100"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-purple-50/70 text-slate-500 border-b border-purple-100">
                      <tr>
                        <th className="py-3 px-5 font-semibold">Employee</th>
                        <th className="py-3 px-5 font-semibold">Department</th>
                        <th className="py-3 px-5 font-semibold">Check In</th>
                        <th className="py-3 px-5 font-semibold">Check Out</th>
                        <th className="py-3 px-5 font-semibold">Work Mode</th>
                        <th className="py-3 px-5 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { id: "EMP001", name: "Alex Sharma", dept: "Engineering", in: "09:08 AM", out: "Active", mode: "Bangalore HQ", tag: "On Time" },
                        { id: "EMP002", name: "Sneha Patel", dept: "Product", in: "09:14 AM", out: "Active", mode: "Bangalore HQ", tag: "On Time" },
                        { id: "EMP003", name: "Rahul Verma", dept: "Engineering", in: "09:42 AM", out: "Active", mode: "Remote", tag: "Late Login" },
                        { id: "EMP004", name: "Anjali Verma", dept: "Marketing", in: "09:05 AM", out: "Active", mode: "Bangalore HQ", tag: "On Time" },
                        { id: "EMP005", name: "Rohit Kumar", dept: "Sales", in: "--:--", out: "--:--", mode: "Approved Leave", tag: "On Leave" },
                        { id: "MGR001", name: currentUser.name, dept: "Human Resources", in: "08:55 AM", out: "Active", mode: "Bangalore HQ", tag: "On Time" }
                      ].filter(r => attendanceFilter === "All" || r.tag === attendanceFilter).map((row) => (
                        <tr key={row.id} className="hover:bg-purple-50/30">
                          <td className="py-3.5 px-5 font-bold text-[#160738]">{row.name} <span className="text-[11px] font-mono text-slate-400">({row.id})</span></td>
                          <td className="py-3.5 px-5 text-slate-600">{row.dept}</td>
                          <td className="py-3.5 px-5 font-mono text-slate-700">{row.in}</td>
                          <td className="py-3.5 px-5 font-mono text-slate-500">{row.out}</td>
                          <td className="py-3.5 px-5 text-slate-600">{row.mode}</td>
                          <td className="py-3.5 px-5">
                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              row.tag === "On Time" ? "bg-[#dcfce7] text-[#15803d]" : (row.tag === "Late Login" ? "bg-[#ffedd5] text-[#c2410c]" : "bg-[#ffe4e6] text-[#be123c]")
                            }`}>{row.tag}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 7: LEAVE MANAGEMENT                                         */}
          {/* =============================================================== */}
          {activeTab === "leaves" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-4 border border-[#ffc9de]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #ffd8e8 0%, #ffecf3 60%, #fff6fa 100%)" }}>
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#ec4899] to-[#db2777] text-white flex items-center justify-center shadow-md"><Bell className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Pending Approvals</p><h3 className="text-2xl font-extrabold text-[#160738]">{leaveRequestsList.filter(l => l.status === "Pending").length}</h3><p className="text-[11px] font-semibold text-rose-700">Action required</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff1e1 60%, #fff9f2 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white flex items-center justify-center shadow-md"><Plane className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">On Leave Today</p><h3 className="text-2xl font-extrabold text-[#160738]">38</h3><p className="text-[11px] font-semibold text-orange-700">7.3% of workforce</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #e4fcf0 60%, #f3fef9 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md"><Check className="w-5 h-5 stroke-[3]" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Approved (Month)</p><h3 className="text-2xl font-extrabold text-[#160738]">64</h3><p className="text-[11px] font-semibold text-[#16a34a]">Fast SLA</p></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f1edff 60%, #f8f6ff 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md"><Calendar className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Upcoming Holidays</p><h3 className="text-2xl font-extrabold text-[#160738]">2</h3><p className="text-[11px] font-semibold text-[#7c3aed]">Dec 25 • Jan 01</p></div>
                </div>
              </div>

              <div className="bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#160738]">Leave Requests & HR Approval Queue</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Approve or decline employee leave applications with instant balance sync.</p>
                  </div>
                  <button onClick={() => setDashboardTab("overview")} className="text-xs font-bold text-[#7c3aed] hover:underline">
                    ← Back to Overview
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-purple-50/70 text-slate-500 border-b border-purple-100">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Employee</th>
                        <th className="py-3 px-4 font-semibold">Leave Type</th>
                        <th className="py-3 px-4 font-semibold">Dates</th>
                        <th className="py-3 px-4 font-semibold">Duration</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leaveRequestsList.map((l) => (
                        <tr key={l.id} className="hover:bg-purple-50/30">
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-[#160738]">
                              {l.employeeName || "Employee"}{" "}
                              {l.employeeId && <span className="font-mono text-[10px] text-slate-400">({l.employeeId})</span>}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {l.department || "Engineering"}{l.submittedAt ? ` • Applied ${l.submittedAt}` : ""}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-[#160738]">{l.type}</p>
                            {l.reason && <p className="text-[11px] text-slate-500 truncate max-w-[200px]" title={l.reason}>{l.reason}</p>}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">{l.dates}</td>
                          <td className="py-3.5 px-4 font-medium">{l.days}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              l.status === "Approved" ? "bg-[#dcfce7] text-[#15803d]" : (l.status === "Rejected" ? "bg-[#ffe4e6] text-[#be123c]" : "bg-[#ffedd5] text-[#c2410c]")
                            }`}>{l.status}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            {l.status === "Pending" ? (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    setLeaveRequestsList(items => items.map(it => it.id === l.id ? { ...it, status: "Approved" } : it));
                                    setToastMessage("Leave approved!");
                                    setTimeout(() => setToastMessage(""), 3000);
                                  }}
                                  className="px-3 py-1 rounded-full bg-[#dcfce7] hover:bg-emerald-200 text-[#15803d] text-xs font-bold transition"
                                >Approve</button>
                                <button
                                  onClick={() => {
                                    setLeaveRequestsList(items => items.map(it => it.id === l.id ? { ...it, status: "Rejected" } : it));
                                    setToastMessage("Leave rejected.");
                                    setTimeout(() => setToastMessage(""), 3000);
                                  }}
                                  className="px-3 py-1 rounded-full bg-[#ffe4e6] hover:bg-rose-200 text-[#be123c] text-xs font-bold transition"
                                >Reject</button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">Processed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 8: PAYROLL & SALARY                                         */}
          {/* =============================================================== */}
          {activeTab === "payroll" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl p-5 border border-[#d8ccff]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f5f2ff 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Total Monthly Payout</span>
                  <div className="text-2xl sm:text-3xl font-black text-[#160738] mt-1">₹4,12,80,000</div>
                  <p className="text-xs text-[#16a34a] font-semibold mt-1">100% Disbursed on Nov 30</p>
                </div>
                <div className="rounded-2xl p-5 border border-[#ffc9de]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #ffd8e8 0%, #fff6fa 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Tax & PF Deductions</span>
                  <div className="text-2xl sm:text-3xl font-black text-rose-600 mt-1">₹26,40,000</div>
                  <p className="text-xs text-slate-500 mt-1">Compliance filings up to date</p>
                </div>
                <div className="rounded-2xl p-5 text-white shadow-lg flex items-center justify-between" style={{ background: "linear-gradient(135deg, #2e0f69 0%, #6d28d9 100%)" }}>
                  <div>
                    <span className="text-[11px] font-bold text-purple-200 uppercase">Your HR Payslip</span>
                    <div className="text-2xl font-black mt-1">{currentUser.salary || "₹95,000"}</div>
                    <p className="text-[11px] text-purple-200 mt-0.5">Nov 2026 • Processed</p>
                  </div>
                  <button
                    onClick={() => {
                      const filename = downloadPayslipPdf(currentUser);
                      setPayslipDownloaded(true);
                      setToastMessage(`Downloaded ${filename}`);
                      setTimeout(() => setPayslipDownloaded(false), 3000);
                      setTimeout(() => setToastMessage(""), 4000);
                    }}
                    className="px-4 py-2 rounded-full bg-white text-[#160738] text-xs font-extrabold shadow hover:bg-purple-50 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{payslipDownloaded ? "Downloaded" : "PDF Slip"}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl border border-purple-100/90 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-base text-[#160738]">Employee Payroll Register (November 2026)</h3>
                    <p className="text-xs text-slate-500">Click PDF to download any employee&apos;s monthly payslip</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-purple-50/70 text-slate-500 border-b border-purple-100">
                      <tr>
                        <th className="py-3 px-5 font-semibold">Employee</th>
                        <th className="py-3 px-5 font-semibold">Department</th>
                        <th className="py-3 px-5 font-semibold">Gross Pay</th>
                        <th className="py-3 px-5 font-semibold">Status</th>
                        <th className="py-3 px-5 font-semibold">Payslip</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {employees.map(emp => (
                        <tr key={emp.id} className="hover:bg-purple-50/30">
                          <td className="py-3.5 px-5 font-bold text-[#160738]">{emp.name} <span className="text-[11px] font-mono text-slate-400">({emp.id})</span></td>
                          <td className="py-3.5 px-5 text-slate-600">{emp.dept}</td>
                          <td className="py-3.5 px-5 font-extrabold text-[#160738]">{emp.salary}</td>
                          <td className="py-3.5 px-5"><span className="px-2.5 py-0.5 rounded-full bg-[#dcfce7] text-[#15803d] text-[11px] font-bold">Disbursed</span></td>
                          <td className="py-3.5 px-5">
                            <button
                              onClick={() => {
                                const fn = downloadPayslipPdf({ name: emp.name, id: emp.id, email: emp.email, dept: emp.dept, designation: emp.role, salary: emp.salary });
                                setToastMessage(`Downloaded ${fn}`);
                                setTimeout(() => setToastMessage(""), 3500);
                              }}
                              className="px-3 py-1 rounded-full bg-[#ede9fe] hover:bg-purple-200 text-[#7c3aed] text-xs font-bold inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" /> PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 9: REPORTS & ANALYTICS                                      */}
          {/* =============================================================== */}
          {activeTab === "reports" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f8f6ff 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Overall Attendance</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">92.7%</div>
                  <span className="text-[11px] font-semibold text-[#16a34a]">↑ 2.4% vs Q3</span>
                </div>
                <div className="rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #f3fef9 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Employee Retention</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">96.4%</div>
                  <span className="text-[11px] font-semibold text-[#16a34a]">Industry leading</span>
                </div>
                <div className="rounded-2xl p-4 border border-[#c7dcff]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #dceafe 0%, #f5f9ff 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Avg. Employee Tenure</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">2.8 yrs</div>
                  <span className="text-[11px] font-semibold text-blue-700">+0.4 yrs YoY</span>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff9f2 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Hiring Velocity</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">+18%</div>
                  <span className="text-[11px] font-semibold text-orange-700">19 days avg time-to-hire</span>
                </div>
              </div>

              <div className="bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-base text-[#160738]">Department Attendance & Productivity Metrics</h3>
                    <p className="text-xs text-slate-500">Generated from live monthly HR analytics</p>
                  </div>
                  <button
                    onClick={() => {
                      const csv = "Department,Headcount,Attendance,Retention,AvgRating\nEngineering,166,94.2%,97%,4.7\nProduct,146,93.5%,96%,4.8\nSales,125,90.8%,94%,4.5\nMarketing,83,92.1%,98%,4.6";
                      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "BGT_People_HR_Analytics_Nov2026.csv";
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                      setToastMessage("HR Analytics CSV downloaded!");
                      setTimeout(() => setToastMessage(""), 3000);
                    }}
                    className="px-5 py-2 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white text-xs font-bold shadow flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export HR Report CSV
                  </button>
                </div>

                <div className="space-y-3">
                  {[
                    { dept: "Engineering", att: 94.2, prod: 91 },
                    { dept: "Product & Design", att: 93.5, prod: 94 },
                    { dept: "Enterprise Sales", att: 90.8, prod: 89 },
                    { dept: "Marketing & Ops", att: 92.1, prod: 92 }
                  ].map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-purple-50/40 border border-purple-100/70 space-y-2">
                      <div className="flex justify-between text-xs font-bold text-[#160738]">
                        <span>{item.dept}</span>
                        <span>Attendance: {item.att}% • Goal Completion: {item.prod}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-white rounded-full overflow-hidden border border-purple-100">
                        <div className="h-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] rounded-full" style={{ width: `${item.att}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 10: PERFORMANCE MANAGEMENT                                  */}
          {/* =============================================================== */}
          {activeTab === "performance" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f8f6ff 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Q4 Reviews Completed</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">84%</div>
                  <span className="text-[11px] font-semibold text-[#7c3aed]">436 of 520 evaluated</span>
                </div>
                <div className="rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #f3fef9 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Avg. Company Rating</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">4.6 / 5.0</div>
                  <span className="text-[11px] font-semibold text-[#16a34a]">↑ 0.2 vs last cycle</span>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff9f2 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Top Performers</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">78</div>
                  <span className="text-[11px] font-semibold text-orange-700">15% Exceeding Goals</span>
                </div>
                <div className="rounded-2xl p-4 border border-[#c7dcff]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #dceafe 0%, #f5f9ff 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">OKRs On Track</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">91%</div>
                  <span className="text-[11px] font-semibold text-blue-700">Company Q4 targets</span>
                </div>
              </div>

              <div className="bg-white/95 rounded-2xl border border-purple-100/90 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                  <h3 className="font-extrabold text-base text-[#160738]">Q4 Employee Appraisal Tracker</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-purple-50/70 text-slate-500 border-b border-purple-100">
                      <tr>
                        <th className="py-3 px-5 font-semibold">Employee</th>
                        <th className="py-3 px-5 font-semibold">Role</th>
                        <th className="py-3 px-5 font-semibold">OKR Progress</th>
                        <th className="py-3 px-5 font-semibold">Rating</th>
                        <th className="py-3 px-5 font-semibold">Cycle Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { name: "Alex Sharma", role: "Senior Software Engineer", okr: 92, rating: "4.8 ★", status: "Completed" },
                        { name: "Sneha Patel", role: "Product Designer", okr: 95, rating: "4.9 ★", status: "Completed" },
                        { name: "Rahul Verma", role: "QA Engineer", okr: 86, rating: "4.5 ★", status: "Manager Review" },
                        { name: "Anjali Verma", role: "Growth Marketing Lead", okr: 88, rating: "4.6 ★", status: "Self Review Done" }
                      ].map((p, idx) => (
                        <tr key={idx} className="hover:bg-purple-50/30">
                          <td className="py-3.5 px-5 font-bold text-[#160738]">{p.name}</td>
                          <td className="py-3.5 px-5 text-slate-600">{p.role}</td>
                          <td className="py-3.5 px-5 w-44">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-purple-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#7c3aed] rounded-full" style={{ width: `${p.okr}%` }}></div>
                              </div>
                              <span className="text-xs font-bold">{p.okr}%</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 font-bold text-amber-600">{p.rating}</td>
                          <td className="py-3.5 px-5">
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              p.status === "Completed" ? "bg-[#dcfce7] text-[#15803d]" : "bg-[#ede9fe] text-[#7c3aed]"
                            }`}>{p.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 11: SETTINGS                                                */}
          {/* =============================================================== */}
          {activeTab === "settings" && (
            <div className="bg-white/95 p-6 sm:p-8 rounded-2xl border border-purple-100/90 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-[#160738]">HR Portal & Organization Settings</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Configure leave quotas, shift policies, and security preferences.</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#dcfce7] text-[#15803d] text-xs font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Security Verified
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Organization Name</label>
                  <input type="text" value={hrSettings.companyName} onChange={(e) => setHrSettings({ ...hrSettings, companyName: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Default Office Shift</label>
                  <input type="text" value={hrSettings.shiftTiming} onChange={(e) => setHrSettings({ ...hrSettings, shiftTiming: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Annual Casual Leave Quota (Days)</label>
                  <input type="number" value={hrSettings.casualQuota} onChange={(e) => setHrSettings({ ...hrSettings, casualQuota: Number(e.target.value) })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Annual Sick Leave Quota (Days)</label>
                  <input type="number" value={hrSettings.sickQuota} onChange={(e) => setHrSettings({ ...hrSettings, sickQuota: Number(e.target.value) })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {[
                  { key: "autoMarkAbsent", label: "Auto-Mark Absent After Shift Cutoff" },
                  { key: "emailAlerts", label: "Email Alerts for Leave Requests" },
                  { key: "twoFactorRequired", label: "Enforce 2FA for HR & Admin Logins" }
                ].map((toggle) => (
                  <label key={toggle.key} className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold text-[#160738] pr-2">{toggle.label}</span>
                    <input
                      type="checkbox"
                      checked={hrSettings[toggle.key]}
                      onChange={(e) => setHrSettings({ ...hrSettings, [toggle.key]: e.target.checked })}
                      className="w-4 h-4 accent-[#7c3aed]"
                    />
                  </label>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setToastMessage("HR Portal settings saved!");
                    setTimeout(() => setToastMessage(""), 3000);
                  }}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white text-xs font-bold shadow-md hover:opacity-95"
                >
                  Save Portal Settings
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 12: HELP & SUPPORT                                          */}
          {/* =============================================================== */}
          {activeTab === "help" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-4">
                <h3 className="font-extrabold text-base text-[#160738] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#7c3aed]" />
                  <span>Log Admin / IT Support Request</span>
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!hrTicketSubject.trim()) return;
                    const ticketId = `TKT-${Date.now().toString().slice(-4)}`;
                    const todayStr = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
                    const t = {
                      id: ticketId,
                      emp: currentUser.name,
                      subject: hrTicketSubject.trim(),
                      dept: "Human Resources",
                      priority: "High",
                      status: "Open",
                      date: todayStr
                    };
                    setHrTickets([t, ...hrTickets]);
                    syncTicketToQueue(STORAGE_KEYS.ADMIN_TICKETS, DEFAULT_ADMIN_TICKETS, {
                      id: ticketId,
                      reporter: `${currentUser.name} (HR)`,
                      subject: hrTicketSubject.trim(),
                      priority: "High",
                      status: "Open",
                      date: todayStr
                    });
                    setHrTicketSubject("");
                    setToastMessage(`Support Ticket ${t.id} logged and escalated to Admin!`);
                    setTimeout(() => setToastMessage(""), 3500);
                  }}
                  className="space-y-3.5 text-xs"
                >
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Issue Subject</label>
                    <input
                      type="text"
                      required
                      value={hrTicketSubject}
                      onChange={(e) => setHrTicketSubject(e.target.value)}
                      placeholder="e.g. Bulk payroll CSV import assistance"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white font-bold shadow-md">
                    Create Support Ticket
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-4">
                <h3 className="font-extrabold text-base text-[#160738]">Employee Helpdesk Escalation Queue</h3>
                <div className="space-y-3">
                  {hrTickets.map(t => (
                    <div key={t.id} className="p-4 rounded-xl bg-purple-50/40 border border-purple-100/80 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono font-bold text-[#7c3aed]">{t.id}</span>
                          <span className="text-xs font-bold text-[#160738]">{t.subject}</span>
                        </div>
                        {t.details && <p className="text-[11px] text-slate-600 mt-1">{t.details}</p>}
                        <p className="text-[11px] text-slate-500 mt-0.5">{t.emp}{t.employeeId ? ` (${t.employeeId})` : ""} ({t.dept}) • {t.date}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === "Resolved" ? "bg-[#dcfce7] text-[#15803d]" : "bg-[#ffedd5] text-[#c2410c]"
                        }`}>{t.status}</span>
                        {t.status !== "Resolved" && (
                          <button
                            onClick={() => {
                              setHrTickets(prev => prev.map(x => x.id === t.id ? { ...x, status: "Resolved" } : x));
                              resolveTicketAcrossQueues(t.id);
                              setToastMessage(`${t.id} marked Resolved`);
                              setTimeout(() => setToastMessage(""), 3000);
                            }}
                            className="px-2.5 py-1 rounded-full bg-[#7c3aed] text-white text-[10px] font-bold"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* LEARN MORE MODAL */}
      {showLearnMoreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 relative">
            <button onClick={() => setShowLearnMoreModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <CloseIcon className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-[#7c3aed] flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-[#160738]">Build a People-First Workplace</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              Use BGT People HR tools to streamline onboarding, monitor real-time attendance (currently 92.7%), manage leave approvals, and track department growth across all 8 teams.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowLearnMoreModal(false)}
                className="px-5 py-2 rounded-full bg-[#7c3aed] text-white text-xs font-bold shadow"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#17083b] text-white px-5 py-3 rounded-2xl shadow-2xl border border-purple-500/30 flex items-center gap-3 animate-in slide-in-from-bottom duration-300">
          <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-xs shadow">✓</div>
          <div className="text-xs font-semibold">{toastMessage}</div>
        </div>
      )}
    </div>
  );
}
