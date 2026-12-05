import React, { useState, useEffect, useRef } from "react";
import { downloadPayslipPdf, downloadDocumentPdf } from "../utils/generatePayslipPdf";
import NotificationBell from "./NotificationBell";
import {
  STORAGE_KEYS,
  DEFAULT_EMPLOYEE_TICKETS,
  DEFAULT_HR_TICKETS,
  DEFAULT_ADMIN_TICKETS,
  usePersistedState,
  syncTicketToQueue,
  useTimeGreeting,
  useReadNotifications,
} from "../utils/storage";
import {
  Home,
  CalendarCheck,
  Plane,
  Wallet,
  Star,
  User,
  FileText,
  Headphones,
  BarChart2,
  Trophy,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  ChevronRight,
  Clock,
  Umbrella,
  Zap,
  Check,
  Info,
  Menu,
  X as CloseIcon,
  Download,
  CheckCircle2,
  Send,
  Calendar,
  MapPin,
  Mail,
  Phone,
  Briefcase,
  Award,
  ExternalLink,
  HelpCircle,
  Sparkles,
  FileCheck2
} from "lucide-react";

export default function EmployeeDashboard({
  currentUser,
  dashboardTab,
  setDashboardTab,
  isCheckedIn,
  checkInTime,
  handlePunchToggle,
  leaveType,
  setLeaveType,
  leaveDays,
  setLeaveDays,
  leaveReason,
  setLeaveReason,
  leaveSubmitted,
  handleLeaveSubmit,
  leaveRequestsList,
  payslipDownloaded,
  setPayslipDownloaded,
  setViewMode,
  handleLogout,
  toastMessage,
  setToastMessage
}) {
  const timeGreeting = useTimeGreeting();
  const { isRead, markAsRead, markAllRead, getUnreadCount } = useReadNotifications(
    `bgt_read_notifs_emp_${currentUser?.id || "emp"}`
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [chartPeriod, setChartPeriod] = useState("This Month");
  const [hoveredDayIndex, setHoveredDayIndex] = useState(4); // Default Friday (92.7%)
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showKnowMoreModal, setShowKnowMoreModal] = useState(false);
  const [helpdeskSubject, setHelpdeskSubject] = useState("");
  const [helpdeskMessage, setHelpdeskMessage] = useState("");
  const [tickets, setTickets] = usePersistedState(
    STORAGE_KEYS.EMPLOYEE_TICKETS,
    DEFAULT_EMPLOYEE_TICKETS
  );
  const [profilePhone, setProfilePhone] = useState("+91 98765 43211");
  const [profileLocation, setProfileLocation] = useState("Bangalore HQ");

  const searchInputRef = useRef(null);

  // Ctrl + K focus shortcut for Search Bar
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

  // Normalize tab IDs cleanly
  const activeTab = dashboardTab || "overview";

  const sidebarItems = [
    { id: "overview", label: "Dashboard", icon: Home },
    { id: "attendance", label: "Attendance", icon: CalendarCheck },
    { id: "leaves", label: "Leave Management", icon: Plane, hasChevron: true },
    { id: "payroll", label: "Payroll & Salary", icon: Wallet },
    { id: "performance", label: "Performance", icon: Star },
    { id: "profile", label: "My Profile", icon: User },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "helpdesk", label: "Helpdesk", icon: Headphones },
    { id: "reports", label: "Reports", icon: BarChart2 }
  ];

  // Chart datasets
  const chartData = chartPeriod === "This Month"
    ? [
        { day: "Mon", pct: 69 },
        { day: "Tue", pct: 79 },
        { day: "Wed", pct: 74 },
        { day: "Thu", pct: 84 },
        { day: "Fri", pct: 92.7 },
        { day: "Sat", pct: 88 },
        { day: "Sun", pct: 95 }
      ]
    : [
        { day: "Mon", pct: 72 },
        { day: "Tue", pct: 76 },
        { day: "Wed", pct: 81 },
        { day: "Thu", pct: 79 },
        { day: "Fri", pct: 89.4 },
        { day: "Sat", pct: 85 },
        { day: "Sun", pct: 91 }
      ];

  // Convert percentage (50..100) into SVG coordinates (width 340, height 130)
  const chartW = 340;
  const chartH = 115;
  const padL = 12;
  const padR = 12;
  const padT = 18;
  const padB = 10;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const points = chartData.map((d, i) => {
    const x = padL + (i / (chartData.length - 1)) * plotW;
    const clamped = Math.max(50, Math.min(100, d.pct));
    const y = padT + ((100 - clamped) / 50) * plotH;
    return { x, y, ...d };
  });

  // Smooth cubic bezier SVG path helper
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
  const activePt = points[hoveredDayIndex] || points[4];

  const attendanceLog = [
    { date: "Dec 01, 2026 (Today)", in: checkInTime, out: isCheckedIn ? "--:--" : "06:30 PM", hours: isCheckedIn ? "8.5 hrs (Active)" : "8.5 hrs", remarks: "On Time", status: "Present" },
    { date: "Nov 30, 2026", in: "09:12 AM", out: "06:45 PM", hours: "8.5 hrs", remarks: "On Time", status: "Present" },
    { date: "Nov 29, 2026", in: "09:15 AM", out: "06:30 PM", hours: "8.5 hrs", remarks: "On Time", status: "Present" },
    { date: "Nov 28, 2026", in: "09:35 AM", out: "06:50 PM", hours: "8.2 hrs", remarks: "Late Login", status: "Present" },
    { date: "Nov 27, 2026", in: "09:05 AM", out: "06:30 PM", hours: "8.5 hrs", remarks: "On Time", status: "Present" },
    { date: "Nov 25, 2026", in: "--:--", out: "--:--", hours: "0.0 hrs", remarks: "Approved Leave", status: "Leave" }
  ];

  const matchesCurrentUser = (record) =>
    (!record.employeeId && !record.employeeEmail) ||
    (currentUser?.id && record.employeeId === currentUser.id) ||
    (currentUser?.email && record.employeeEmail?.toLowerCase() === currentUser.email.toLowerCase());

  const myTicketsList = tickets.filter(matchesCurrentUser);
  const myLeaveRequests = leaveRequestsList.filter(matchesCurrentUser);

  const ticketNotifications = myTicketsList.slice(0, 2).map((t) => ({
    id: `tkt-${t.id}-${t.status}`,
    text: `Helpdesk (${t.id} • ${t.status}): ${t.subject}`,
    time: t.date,
    type: "info",
    targetTab: "helpdesk",
  }));

  const leaveNotifications = myLeaveRequests.slice(0, 2).map((l) => ({
    id: `leave-${l.id}-${l.status}`,
    text:
      l.status === "Rejected"
        ? `Your ${l.type} (${l.dates}) was rejected`
        : l.status === "Approved"
          ? `Your ${l.type} (${l.dates}) has been approved`
          : `Your ${l.type} (${l.dates}) is pending approval`,
    time: l.submittedAt || l.dates,
    type: l.status === "Approved" ? "success" : "info",
    targetTab: "leaves",
  }));

  const notificationsList = [
    ...leaveNotifications,
    ...ticketNotifications,
    { id: 2, text: "Payslip for November is available", time: "1 hour ago", type: "info", targetTab: "payroll" },
    { id: 3, text: "You achieved 100% attendance this month!", time: "2 hours ago", type: "star", targetTab: "attendance" }
  ];
  const unreadNotificationsCount = getUnreadCount(notificationsList);

  const upcomingEvents = [
    { day: "05", month: "Dec", title: "Casual Leave", sub: "5 Dec – 5 Dec, 2026", badge: "Upcoming", badgeStyle: "bg-[#ede9fe] text-[#7c3aed]" },
    { day: "15", month: "Dec", title: "Annual Leave", sub: "15 Dec – 17 Dec, 2026", badge: "Upcoming", badgeStyle: "bg-[#ede9fe] text-[#7c3aed]" },
    { day: "25", month: "Dec", title: "Company Holiday – Christmas", sub: "", badge: "Holiday", badgeStyle: "bg-[#d1fae5] text-[#059669]" }
  ];

  const handleSearchNavigate = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes("att") || q.includes("punch") || q.includes("clock")) setDashboardTab("attendance");
    else if (q.includes("leav") || q.includes("holiday")) setDashboardTab("leaves");
    else if (q.includes("pay") || q.includes("sal") || q.includes("slip")) setDashboardTab("payroll");
    else if (q.includes("perf") || q.includes("goal")) setDashboardTab("performance");
    else if (q.includes("prof") || q.includes("me")) setDashboardTab("profile");
    else if (q.includes("doc")) setDashboardTab("documents");
    else if (q.includes("help") || q.includes("tick") || q.includes("supp")) setDashboardTab("helpdesk");
    else if (q.includes("rep")) setDashboardTab("reports");
    else setDashboardTab("overview");
  };

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    if (!helpdeskSubject.trim()) return;
    const ticketId = `TKT-${Date.now().toString().slice(-4)}`;
    const todayStr = new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    const empName = currentUser?.name || "Employee";
    const empId = currentUser?.id || "EMP001";
    const empDept = currentUser?.dept || "Engineering";
    const cleanSubject = helpdeskSubject.trim();
    const cleanDetails = helpdeskMessage.trim();

    const newTicket = {
      id: ticketId,
      employeeName: empName,
      employeeId: empId,
      employeeEmail: currentUser?.email || "",
      department: empDept,
      subject: cleanSubject,
      details: cleanDetails,
      category: "Employee Request",
      date: todayStr,
      status: "Open"
    };
    setTickets([newTicket, ...tickets]);

    // Route employee helpdesk message to HR Escalation Queue and Admin Support Tickets
    syncTicketToQueue(STORAGE_KEYS.HR_TICKETS, DEFAULT_HR_TICKETS, {
      id: ticketId,
      emp: empName,
      employeeId: empId,
      subject: cleanSubject,
      details: cleanDetails,
      dept: empDept,
      priority: "Medium",
      status: "Open",
      date: todayStr,
    });
    syncTicketToQueue(STORAGE_KEYS.ADMIN_TICKETS, DEFAULT_ADMIN_TICKETS, {
      id: ticketId,
      reporter: `${empName} (${empId} • ${empDept})`,
      subject: cleanSubject,
      details: cleanDetails,
      priority: "Medium",
      status: "Open",
      date: todayStr,
    });

    setHelpdeskSubject("");
    setHelpdeskMessage("");
    setToastMessage(`Ticket ${newTicket.id} submitted and routed to HR & Admin Helpdesk!`);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const approvedLeavesCount = myLeaveRequests.filter(l => l.status === "Approved").length;
  const pendingLeavesCount = myLeaveRequests.filter(l => l.status === "Pending").length;
  const rejectedLeavesCount = myLeaveRequests.filter(l => l.status === "Rejected").length;
  const availableLeaveDays = Math.max(0, 30 - approvedLeavesCount);

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#f6f3ff] text-slate-800 font-sans">
      {/* LEFT DARK SIDEBAR */}
      <aside
        className={`w-full lg:w-[272px] flex-shrink-0 text-white flex flex-col justify-between relative overflow-hidden z-40 transition-all ${
          sidebarOpen ? "fixed inset-y-0 left-0 max-w-[280px] shadow-2xl" : "hidden lg:flex"
        }`}
        style={{
          background: "linear-gradient(180deg, #160738 0%, #120630 58%, #210858 100%)"
        }}
      >
        {/* Bottom purple/magenta wave ribbons matching mockup */}
        <svg
          viewBox="0 0 260 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 w-full h-44 opacity-70"
        >
          <defs>
            <linearGradient id="sidebarWave1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#c026d3" stopOpacity="0.25" />
            </linearGradient>
          </defs>
          <path d="M0,110 C70,60 160,150 260,80 L260,180 L0,180 Z" fill="url(#sidebarWave1)" />
          <path d="M0,145 C90,115 170,165 260,120 L260,180 L0,180 Z" fill="#7c3aed" fillOpacity="0.32" />
        </svg>

        <div className="relative z-10 flex flex-col flex-1 overflow-y-auto">
          {/* Brand Logo */}
          <div className="px-5 pt-5 pb-4 flex items-center justify-between">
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
                    ? `${currentUser?.role || "Employee"} • ${currentUser.designation}`
                    : `${currentUser?.role || "Employee"} Portal`}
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

          {/* Navigation Menu */}
          <nav className="px-3.5 py-2 space-y-1.5">
            {sidebarItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setDashboardTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-[15px] font-medium transition-all ${
                    isActive
                      ? "text-white font-semibold border border-purple-300/25 shadow-[0_6px_20px_rgba(139,92,246,0.5)]"
                      : "text-purple-100/85 hover:text-white hover:bg-white/10"
                  }`}
                  style={
                    isActive
                      ? { background: "linear-gradient(90deg, #5b21b6 0%, #8b5cf6 100%)" }
                      : undefined
                  }
                >
                  <IconComp className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-white" : "text-purple-300/85"}`} />
                  <span className="flex-1 text-left truncate">{item.label}</span>
                  {item.hasChevron && (
                    <ChevronRight className={`w-4 h-4 ${isActive ? "text-white" : "text-purple-300/65"}`} />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Grow Your Career Promo Card */}
          <div className="px-4 mt-auto pt-4 mb-3">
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
                  <h4 className="text-sm font-bold text-white leading-tight">Grow Your<br />Career</h4>
                  <p className="text-xs text-purple-200/85 mt-0.5">Perform • Achieve</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setDashboardTab("performance");
                  setSidebarOpen(false);
                }}
                className="relative z-10 w-full py-2.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:from-[#6d28d9] hover:to-[#9333ea] text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-1"
              >
                <span>View Goals</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Sign Out */}
        <div className="relative z-10 px-4 py-3.5 border-t border-white/10">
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

      {/* RIGHT MAIN WORKSPACE (FULL WIDTH & FULL HEIGHT) */}
      <div
        className="flex-1 flex flex-col min-h-screen min-w-0 relative overflow-x-hidden"
        style={{
          background: "linear-gradient(135deg, #f9f7ff 0%, #f4f0ff 55%, #efeaff 100%)"
        }}
      >
        {/* Decorative Soft Lavender Sweeping Waves matching Mockup Top-Right */}
        <div className="pointer-events-none absolute top-0 right-0 w-full h-64 overflow-hidden z-0">
          <svg
            viewBox="0 0 1440 280"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <defs>
              <linearGradient id="bannerWaveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ede9fe" stopOpacity="0.25" />
                <stop offset="55%" stopColor="#ddd6fe" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <path
              d="M620,0 C780,115 960,15 1440,130 L1440,0 Z"
              fill="url(#bannerWaveGrad)"
            />
            <path
              d="M720,235 C920,120 1120,245 1440,105 L1440,280 L720,280 Z"
              fill="#e9d8fd"
              fillOpacity="0.48"
            />
          </svg>
        </div>

        {/* TOP HEADER BAR */}
        <header className="relative z-20 px-4 sm:px-7 pt-4 pb-2 flex items-center justify-between gap-4">
          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setSidebarOpen(true)}
              className="w-10 h-10 rounded-xl bg-white border border-purple-100 flex items-center justify-center text-slate-700 shadow-sm"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-sm text-[#110b37]">BGT<span className="text-[#7c3aed]">People</span></span>
          </div>

          <div className="hidden lg:block w-16" />

          {/* Centered Search Pill */}
          <form onSubmit={handleSearchNavigate} className="flex-1 max-w-md mx-auto">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anything...   (Ctrl + K)"
                className="w-full pl-10 pr-4 py-2 rounded-full bg-white/85 backdrop-blur-md border border-purple-100 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
              />
            </div>
          </form>

          {/* Right Notification & Profile Controls */}
          <div className="flex items-center gap-3 relative">
            <NotificationBell
              title="Notifications"
              notifications={notificationsList}
              isOpen={showNotifications}
              onToggle={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              onClose={() => setShowNotifications(false)}
              isRead={isRead}
              markAsRead={markAsRead}
              markAllRead={markAllRead}
              unreadCount={unreadNotificationsCount}
              onNavigate={setDashboardTab}
              buttonClassName="relative w-10 h-10 rounded-full bg-white/85 hover:bg-white border border-purple-100 flex items-center justify-center text-slate-700 shadow-sm transition"
            />

            {/* User Avatar Menu */}
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-white/85 hover:bg-white border border-purple-100 shadow-sm transition"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                <img
                  src="/assets/hero_clean.png"
                  alt={currentUser.name}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-12 w-52 bg-white rounded-2xl shadow-xl border border-purple-100 py-2 z-50 text-xs">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="font-bold text-slate-900 truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                </div>
                <button
                  onClick={() => { setDashboardTab("profile"); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-purple-50 text-slate-700 font-medium flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5 text-purple-600" />
                  <span>My Profile</span>
                </button>
                <button
                  onClick={() => { setViewMode("website"); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-purple-50 text-slate-700 font-medium flex items-center gap-2"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-purple-600" />
                  <span>Landing Page</span>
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

        {/* MAIN CONTENT AREA (FULL PAGE WIDTH & HEIGHT) */}
        <main className="relative z-10 flex-1 flex flex-col px-4 sm:px-7 lg:px-8 pb-6 pt-1 w-full space-y-4 lg:space-y-5">
          {/* =============================================================== */}
          {/* TAB 1: DASHBOARD OVERVIEW (EXACT MATCH TO REFERENCE IMAGE)      */}
          {/* =============================================================== */}
          {activeTab === "overview" && (
            <div className="flex-1 flex flex-col justify-between gap-4 lg:gap-5">
              {/* GREETING BANNER */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-1">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full ring-4 ring-white shadow-md overflow-hidden bg-gradient-to-br from-[#e9d5ff] to-[#ddd6fe] flex-shrink-0 flex items-center justify-center">
                    <img
                      src="/assets/hero_clean.png"
                      alt={currentUser.name}
                      className="w-full h-full object-cover object-top"
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#dcfce7] text-[#15803d] text-[11px] font-bold mb-1.5 shadow-2xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]"></span>
                      <span>Active Employee</span>
                    </span>
                    <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#160738] tracking-tight leading-tight">
                      {timeGreeting}, {currentUser.name}! <span className="inline-block">👋</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-medium">
                      Have a productive day ahead!
                    </p>
                  </div>
                </div>

                {/* Right Banner Quote + Desk Calendar & Plant Illustration */}
                <div className="hidden md:flex items-center gap-4 pr-2">
                  <div className="text-right">
                    <p className="font-script text-2xl lg:text-[30px] text-[#2e1065] leading-tight transform -rotate-3">
                      Dream Big...
                      <br />
                      Achieve More...
                    </p>
                  </div>
                  <div className="w-40 lg:w-48 h-24 lg:h-28 flex items-center justify-end relative">
                    <img
                      src="/assets/desk_calendar_plant.jpg"
                      alt="Calendar and Plant"
                      className="h-full w-auto object-contain mix-blend-multiply drop-shadow-sm rounded-xl"
                      onError={(e) => {
                        e.currentTarget.src = "/assets/calendar_illustration.png";
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* ROW 1: 4 PASTEL KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
                {/* KPI 1: Today's Status */}
                <div
                  onClick={handlePunchToggle}
                  title="Click to toggle Punch In / Punch Out"
                  className="cursor-pointer rounded-2xl p-4 sm:p-5 border border-[#d8ccff]/80 shadow-sm hover:shadow-md transition relative overflow-hidden flex items-center justify-between"
                  style={{
                    background: "linear-gradient(135deg, #dfd7ff 0%, #ece7ff 55%, #f5f2ff 100%)"
                  }}
                >
                  <div className="flex items-center gap-3.5 relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md shadow-purple-500/30 flex-shrink-0">
                      <CalendarCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Today&apos;s Status</p>
                      <h3 className="text-xl sm:text-[22px] font-extrabold text-[#160738] leading-tight mt-0.5">
                        {isCheckedIn ? "Present" : "Checked Out"}
                      </h3>
                      <p className="text-[11px] font-semibold text-[#16a34a] mt-0.5">
                        {isCheckedIn ? `On Time • ${checkInTime}` : "Shift Ended • Click to Punch In"}
                      </p>
                    </div>
                  </div>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white shadow-sm flex-shrink-0 ${
                    isCheckedIn ? "bg-[#10b981]" : "bg-amber-500"
                  }`}>
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                </div>

                {/* KPI 2: Logged Hours */}
                <div
                  onClick={() => setDashboardTab("attendance")}
                  className="cursor-pointer rounded-2xl p-4 sm:p-5 border border-[#ffc9de]/80 shadow-sm hover:shadow-md transition relative overflow-hidden flex items-center justify-between"
                  style={{
                    background: "linear-gradient(135deg, #ffd7e7 0%, #ffebf3 55%, #fff5f9 100%)"
                  }}
                >
                  <div className="flex items-center gap-3.5 relative z-10">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#f43f5e] to-[#e11d48] text-white flex items-center justify-center shadow-md shadow-rose-500/30 flex-shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Logged Hours</p>
                      <h3 className="text-xl sm:text-[22px] font-extrabold text-[#160738] leading-tight mt-0.5">176.5 hrs</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a] mt-0.5">↑ 2.4% vs last month</p>
                    </div>
                  </div>
                  {/* Subtle decorative pink bars */}
                  <div className="flex items-end gap-1 h-11 opacity-55 pointer-events-none">
                    <span className="w-2 h-4 bg-pink-400/80 rounded-t-sm"></span>
                    <span className="w-2 h-6 bg-pink-400/85 rounded-t-sm"></span>
                    <span className="w-2 h-8 bg-pink-400/90 rounded-t-sm"></span>
                    <span className="w-2 h-10 bg-pink-500 rounded-t-sm"></span>
                  </div>
                </div>

                {/* KPI 3: Leave Balance */}
                <div
                  onClick={() => setDashboardTab("leaves")}
                  className="cursor-pointer rounded-2xl p-4 sm:p-5 border border-[#b4f2d4]/80 shadow-sm hover:shadow-md transition relative overflow-hidden flex items-center justify-between"
                  style={{
                    background: "linear-gradient(135deg, #c9fae2 0%, #e3fcf0 55%, #f3fef9 100%)"
                  }}
                >
                  <div className="flex items-center gap-3.5 relative z-10">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md shadow-emerald-500/30 flex-shrink-0">
                      <Umbrella className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Leave Balance</p>
                      <h3 className="text-xl sm:text-[22px] font-extrabold text-[#160738] leading-tight mt-0.5">30 Days</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a] mt-0.5">↑ 1 day this month</p>
                    </div>
                  </div>
                  {/* Subtle decorative mint calendar silhouette */}
                  <div className="opacity-30 pointer-events-none">
                    <Calendar className="w-12 h-12 text-emerald-600" />
                  </div>
                </div>

                {/* KPI 4: Monthly Salary */}
                <div
                  onClick={() => setDashboardTab("payroll")}
                  className="cursor-pointer rounded-2xl p-4 sm:p-5 border border-[#ffd8ab]/80 shadow-sm hover:shadow-md transition relative overflow-hidden flex items-center justify-between"
                  style={{
                    background: "linear-gradient(135deg, #ffe1be 0%, #fff0dc 55%, #fff8ef 100%)"
                  }}
                >
                  <div className="flex items-center gap-3.5 relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white flex items-center justify-center shadow-md shadow-orange-500/30 flex-shrink-0">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Monthly Salary</p>
                      <h3 className="text-xl sm:text-[22px] font-extrabold text-[#160738] leading-tight mt-0.5">
                        {currentUser.salary || "₹85,500"}
                      </h3>
                      <p className="text-[11px] font-semibold text-[#16a34a] mt-0.5">↑ 5% vs last month</p>
                    </div>
                  </div>
                  {/* Decorative Gold Coin Stack SVG */}
                  <svg viewBox="0 0 48 44" className="w-12 h-11 flex-shrink-0 pointer-events-none">
                    <ellipse cx="18" cy="36" rx="10" ry="3.5" fill="#d97706" />
                    <ellipse cx="18" cy="32" rx="10" ry="3.5" fill="#f59e0b" />
                    <ellipse cx="18" cy="28" rx="10" ry="3.5" fill="#fbbf24" />
                    <ellipse cx="18" cy="24" rx="10" ry="3.5" fill="#fde68a" />
                    <ellipse cx="33" cy="38" rx="9" ry="3" fill="#d97706" />
                    <ellipse cx="33" cy="34" rx="9" ry="3" fill="#f59e0b" />
                    <ellipse cx="33" cy="30" rx="9" ry="3" fill="#fbbf24" />
                    <ellipse cx="33" cy="26" rx="9" ry="3" fill="#fcd34d" />
                    <ellipse cx="33" cy="22" rx="9" ry="3" fill="#fef08a" />
                  </svg>
                </div>
              </div>

              {/* ROW 2: ATTENDANCE OVERVIEW + LEAVE SUMMARY + QUICK ACTIONS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Attendance Overview Chart */}
                <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-purple-100/80 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <BarChart2 className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#110b37]">Attendance Overview</h3>
                    </div>
                    <select
                      value={chartPeriod}
                      onChange={(e) => setChartPeriod(e.target.value)}
                      className="text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-full px-3 py-1 focus:outline-none focus:ring-2 focus:ring-purple-300 cursor-pointer"
                    >
                      <option>This Month</option>
                      <option>Last Month</option>
                    </select>
                  </div>

                  {/* SVG Smooth Area Chart */}
                  <div className="relative w-full">
                    <div className="flex items-stretch">
                      {/* Y-axis labels */}
                      <div className="flex flex-col justify-between text-[10px] font-medium text-slate-400 pr-2 py-3 select-none">
                        <span>100%</span>
                        <span>75%</span>
                        <span>50%</span>
                      </div>

                      <div className="flex-1 relative">
                        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-36 overflow-visible">
                          <defs>
                            <linearGradient id="attendanceAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" />
                              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>

                          {/* Horizontal Grid lines */}
                          {[0, 0.5, 1].map((frac, idx) => {
                            const gy = padT + frac * plotH;
                            return (
                              <line
                                key={idx}
                                x1={padL}
                                y1={gy}
                                x2={chartW - padR}
                                y2={gy}
                                stroke="#f1f5f9"
                                strokeWidth="1"
                              />
                            );
                          })}

                          {/* Vertical dashed marker on active point */}
                          <line
                            x1={activePt.x}
                            y1={activePt.y}
                            x2={activePt.x}
                            y2={chartH}
                            stroke="#a78bfa"
                            strokeDasharray="3 3"
                            strokeWidth="1.2"
                          />

                          {/* Area Fill & Smooth Line */}
                          <path d={areaPath} fill="url(#attendanceAreaGrad)" />
                          <path
                            d={linePath}
                            fill="none"
                            stroke="#7c3aed"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />

                          {/* Interactive Tooltip Pill */}
                          <g transform={`translate(${Math.min(Math.max(activePt.x, 32), chartW - 32)}, ${Math.max(activePt.y - 26, 2)})`}>
                            <rect x="-24" y="-10" width="48" height="20" rx="8" fill="#17083b" />
                            <text
                              x="0"
                              y="3"
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="10"
                              fontWeight="700"
                            >
                              {activePt.pct}%
                            </text>
                          </g>

                          {/* Interactive Nodes */}
                          {points.map((pt, idx) => (
                            <g
                              key={pt.day}
                              onMouseEnter={() => setHoveredDayIndex(idx)}
                              className="cursor-pointer"
                            >
                              <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={hoveredDayIndex === idx ? "4.5" : "3.5"}
                                fill="#ffffff"
                                stroke="#7c3aed"
                                strokeWidth={hoveredDayIndex === idx ? "2.8" : "2"}
                              />
                            </g>
                          ))}
                        </svg>

                        {/* X-Axis Labels */}
                        <div className="flex justify-between px-2 text-[11px] font-medium text-slate-500 mt-1">
                          {chartData.map((d, idx) => (
                            <span
                              key={d.day}
                              onMouseEnter={() => setHoveredDayIndex(idx)}
                              className={`cursor-pointer ${hoveredDayIndex === idx ? "text-[#7c3aed] font-bold" : ""}`}
                            >
                              {d.day}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Leave Summary Donut Card */}
                <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-purple-100/80 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#110b37]">Leave Summary</h3>
                    </div>
                    <button
                      onClick={() => setDashboardTab("leaves")}
                      className="text-xs font-bold text-[#7c3aed] hover:underline flex items-center gap-1"
                    >
                      <span>View All</span>
                      <span>→</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-around gap-4 my-auto py-2">
                    {/* Multi-color SVG Donut Chart */}
                    <div className="relative w-32 h-32 flex items-center justify-center flex-shrink-0">
                      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                        <defs>
                          <linearGradient id="purpleDonut" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#6d28d9" />
                          </linearGradient>
                        </defs>
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#f1f5f9" strokeWidth="14" />
                        {/* Available (Purple segment) */}
                        <circle
                          cx="60"
                          cy="60"
                          r="46"
                          fill="none"
                          stroke="url(#purpleDonut)"
                          strokeWidth="14"
                          strokeDasharray="150 289"
                          strokeDashoffset="0"
                          strokeLinecap="round"
                        />
                        {/* Approved (Blue segment) */}
                        <circle
                          cx="60"
                          cy="60"
                          r="46"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="14"
                          strokeDasharray="65 289"
                          strokeDashoffset="-158"
                          strokeLinecap="round"
                        />
                        {/* Pending (Amber/Orange segment) */}
                        <circle
                          cx="60"
                          cy="60"
                          r="46"
                          fill="none"
                          stroke="#f59e0b"
                          strokeWidth="14"
                          strokeDasharray="55 289"
                          strokeDashoffset="-230"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-black text-[#110b37] leading-none">{availableLeaveDays}</span>
                        <span className="text-[11px] font-medium text-slate-400 mt-0.5">Days</span>
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="space-y-2.5 text-xs flex-1 max-w-[140px]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#7c3aed]"></span>
                          <span className="text-slate-600 font-medium">Available</span>
                        </div>
                        <span className="font-bold text-[#110b37]">{availableLeaveDays}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]"></span>
                          <span className="text-slate-600 font-medium">Approved</span>
                        </div>
                        <span className="font-bold text-[#110b37]">{approvedLeavesCount}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span>
                          <span className="text-slate-600 font-medium">Pending</span>
                        </div>
                        <span className="font-bold text-[#110b37]">{pendingLeavesCount}</span>
                      </div>
                      {rejectedLeavesCount > 0 && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                            <span className="text-slate-600 font-medium">Rejected</span>
                          </div>
                          <span className="font-bold text-rose-600">{rejectedLeavesCount}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Actions Vibrant Gradient Card */}
                <div
                  className="lg:col-span-3 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden flex flex-col justify-between"
                  style={{
                    background: "linear-gradient(135deg, #2e0f69 0%, #5b21b6 48%, #7c3aed 100%)"
                  }}
                >
                  {/* Warm orange-gold sweeping wave at bottom right */}
                  <svg
                    viewBox="0 0 240 160"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute bottom-0 right-0 w-44 h-32 opacity-90"
                  >
                    <defs>
                      <linearGradient id="qaWarmWave" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#9333ea" stopOpacity="0.1" />
                        <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.85" />
                      </linearGradient>
                    </defs>
                    <path d="M40,160 C95,95 155,120 240,35 L240,160 Z" fill="url(#qaWarmWave)" />
                  </svg>

                  <div className="flex items-center gap-2 mb-3 relative z-10">
                    <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                    <h3 className="text-sm font-bold text-white">Quick Actions</h3>
                  </div>

                  <div className="flex items-center gap-3 relative z-10 my-auto">
                    {/* 2x2 Pastel Frosted Tile Grid */}
                    <div className="grid grid-cols-2 gap-2.5 flex-1">
                      <button
                        onClick={() => setDashboardTab("leaves")}
                        className="bg-[#ede9fe]/95 hover:bg-white text-[#160738] rounded-xl p-2.5 flex flex-col items-center justify-center gap-1 shadow-sm transition hover:scale-[1.03]"
                      >
                        <div className="w-7 h-7 rounded-lg bg-[#ddd6fe] text-[#6d28d9] flex items-center justify-center">
                          <Plane className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold leading-tight text-center">Apply<br />Leave</span>
                      </button>

                      <button
                        onClick={() => setDashboardTab("payroll")}
                        className="bg-[#dbeafe]/95 hover:bg-white text-[#160738] rounded-xl p-2.5 flex flex-col items-center justify-center gap-1 shadow-sm transition hover:scale-[1.03]"
                      >
                        <div className="w-7 h-7 rounded-lg bg-[#bfdbfe] text-[#2563eb] flex items-center justify-center">
                          <FileText className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold leading-tight text-center">View<br />Payslip</span>
                      </button>

                      <button
                        onClick={() => setDashboardTab("attendance")}
                        className="bg-[#e0e7ff]/95 hover:bg-white text-[#160738] rounded-xl p-2.5 flex flex-col items-center justify-center gap-1 shadow-sm transition hover:scale-[1.03]"
                      >
                        <div className="w-7 h-7 rounded-lg bg-[#c7d2fe] text-[#4f46e5] flex items-center justify-center">
                          <CalendarCheck className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold leading-tight text-center">Track<br />Attendance</span>
                      </button>

                      <button
                        onClick={() => setDashboardTab("profile")}
                        className="bg-[#ffe4e6]/95 hover:bg-white text-[#160738] rounded-xl p-2.5 flex flex-col items-center justify-center gap-1 shadow-sm transition hover:scale-[1.03]"
                      >
                        <div className="w-7 h-7 rounded-lg bg-[#fecdd3] text-[#e11d48] flex items-center justify-center">
                          <User className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-bold leading-tight text-center">Update<br />Profile</span>
                      </button>
                    </div>

                    {/* Right encouragement script & cute star */}
                    <div className="hidden sm:flex flex-col items-center justify-center text-center w-20 flex-shrink-0">
                      <p className="font-script text-lg leading-tight text-white drop-shadow-sm transform -rotate-6">
                        You&apos;re doing
                        <br />
                        <span className="text-amber-200 font-bold">great!</span>
                      </p>
                      <svg viewBox="0 0 64 64" className="w-12 h-12 mt-1 drop-shadow-md">
                        <path
                          d="M32 6 L39 22 L56 24 L43 36 L47 54 L32 45 L17 54 L21 36 L8 24 L25 22 Z"
                          fill="#facc15"
                          stroke="#fef08a"
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        <circle cx="27" cy="30" r="2.2" fill="#1e1b4b" />
                        <circle cx="37" cy="30" r="2.2" fill="#1e1b4b" />
                        <path d="M27 36 Q32 40 37 36" fill="none" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* ROW 3: UPCOMING EVENTS + RECENT ACTIVITIES + TOGETHER WE GROW */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 flex-1">
                {/* Upcoming Events */}
                <div className="lg:col-span-4 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Upcoming Events</h3>
                    </div>
                    <button
                      onClick={() => setDashboardTab("leaves")}
                      className="text-xs font-bold text-[#7c3aed] hover:underline flex items-center gap-1"
                    >
                      <span>View Calendar</span>
                      <span>→</span>
                    </button>
                  </div>

                  <div className="space-y-4 relative pl-3 my-auto">
                    {/* Vertical timeline connector */}
                    <div className="absolute left-[5px] top-3 bottom-3 w-[1.5px] bg-purple-200"></div>

                    {upcomingEvents.map((ev, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 relative">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#7c3aed] ring-4 ring-white absolute -left-3"></span>
                        <div className="flex items-center gap-3 pl-2 min-w-0">
                          <div className="text-center w-9 flex-shrink-0 leading-tight">
                            <span className="block text-sm font-extrabold text-[#160738]">{ev.day}</span>
                            <span className="block text-[10px] font-semibold text-slate-400">{ev.month}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#160738] truncate">{ev.title}</p>
                            {ev.sub && <p className="text-[11px] text-slate-400 truncate">{ev.sub}</p>}
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex-shrink-0 ${ev.badgeStyle}`}>
                          {ev.badge}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activities */}
                <div className="lg:col-span-4 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Recent Activities</h3>
                    </div>
                    <button
                      onClick={() => setShowNotifications(true)}
                      className="text-xs font-bold text-[#7c3aed] hover:underline flex items-center gap-1"
                    >
                      <span>View All</span>
                      <span>→</span>
                    </button>
                  </div>

                  <div className="space-y-2.5 my-auto">
                    {notificationsList.slice(0, 3).map((act) => (
                      <button
                        type="button"
                        key={act.id}
                        onClick={() => {
                          markAsRead(act.id);
                          setDashboardTab(act.targetTab || "overview");
                        }}
                        className="w-full text-left flex items-center justify-between gap-3 py-1.5 px-2 -mx-2 rounded-xl hover:bg-purple-50/70 border-b border-slate-100/70 last:border-b-0 transition cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {act.type === "success" && (
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                              <Check className="w-4 h-4 stroke-[2.5]" />
                            </div>
                          )}
                          {act.type === "info" && (
                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                              <Info className="w-4 h-4" />
                            </div>
                          )}
                          {act.type === "star" && (
                            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
                              <Star className="w-4 h-4 fill-purple-600" />
                            </div>
                          )}
                          <p className="text-xs font-semibold text-slate-700 truncate">{act.text}</p>
                        </div>
                        <span className="text-[11px] text-slate-400 flex-shrink-0 whitespace-nowrap">{act.time}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Together We Grow Promo Banner Card */}
                <div
                  className="lg:col-span-4 rounded-2xl p-5 border border-[#d6dcff]/90 shadow-sm relative overflow-hidden flex items-center justify-between min-h-[180px]"
                  style={{
                    background: "linear-gradient(135deg, #e0e7ff 0%, #eaf0ff 48%, #ede9fe 100%)"
                  }}
                >
                  <div className="relative z-10 max-w-[58%] flex flex-col justify-between h-full">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-black italic text-[#160738] leading-tight">
                        Together
                        <br />
                        We Grow
                      </h3>
                      <p className="text-[11px] text-slate-600 mt-2 leading-relaxed font-medium">
                        Building a better workplace for a brighter future.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowKnowMoreModal(true)}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-[11px] font-bold shadow-md w-fit transition"
                    >
                      <span>Know More</span>
                      <span>→</span>
                    </button>
                  </div>

                  {/* Right Office Building Graphic */}
                  <div
                    className="absolute right-0 bottom-0 top-0 w-[52%] flex items-end justify-end pointer-events-none"
                    style={{
                      WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 34%)",
                      maskImage: "linear-gradient(to right, transparent 0%, black 34%)"
                    }}
                  >
                    <img
                      src="/assets/office_building.jpg"
                      alt="Modern Office Building"
                      className="w-full h-full object-cover object-center rounded-r-2xl"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 2: ATTENDANCE                                               */}
          {/* =============================================================== */}
          {activeTab === "attendance" && (
            <div className="space-y-5">
              <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#110b37]">Attendance & Shift Clock</h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Employee ID: <strong>{currentUser.id || "EMP001"}</strong> • Office: {profileLocation}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${isCheckedIn ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                    {isCheckedIn ? `Punched In (${checkInTime})` : "Checked Out"}
                  </span>
                  <button
                    onClick={handlePunchToggle}
                    className={`px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-md transition ${
                      isCheckedIn ? "bg-rose-600 hover:bg-rose-700" : "bg-[#7c3aed] hover:bg-[#6d28d9]"
                    }`}
                  >
                    {isCheckedIn ? "Punch Out" : "Punch In Now"}
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-purple-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-sm text-[#110b37]">Recent Shift Logs</h3>
                  <button
                    onClick={() => setDashboardTab("overview")}
                    className="text-xs font-bold text-[#7c3aed] hover:underline"
                  >
                    ← Back to Dashboard
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-purple-50/60 text-slate-500 border-b border-purple-100">
                      <tr>
                        <th className="py-3 px-6 font-semibold">Date</th>
                        <th className="py-3 px-6 font-semibold">Check In</th>
                        <th className="py-3 px-6 font-semibold">Check Out</th>
                        <th className="py-3 px-6 font-semibold">Hours</th>
                        <th className="py-3 px-6 font-semibold">Remarks</th>
                        <th className="py-3 px-6 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attendanceLog.map((row, idx) => (
                        <tr key={idx} className="hover:bg-purple-50/30">
                          <td className="py-3.5 px-6 font-semibold text-slate-800">{row.date}</td>
                          <td className="py-3.5 px-6 font-mono text-slate-600">{row.in}</td>
                          <td className="py-3.5 px-6 font-mono text-slate-600">{row.out}</td>
                          <td className="py-3.5 px-6 font-bold text-[#110b37]">{row.hours}</td>
                          <td className="py-3.5 px-6">
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                              {row.remarks}
                            </span>
                          </td>
                          <td className="py-3.5 px-6">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              row.status === "Present" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                            }`}>
                              {row.status}
                            </span>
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
          {/* TAB 3: LEAVE MANAGEMENT                                         */}
          {/* =============================================================== */}
          {activeTab === "leaves" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl border border-[#d8ccff]/80 shadow-sm flex items-center gap-4" style={{ background: "linear-gradient(135deg, #dfd7ff 0%, #f5f2ff 100%)" }}>
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md"><Plane className="w-5 h-5" /></div>
                  <div>
                    <span className="text-xs text-slate-600 font-semibold block">Casual Leave Balance</span>
                    <div className="text-2xl font-black text-[#160738] mt-0.5">10 Days</div>
                    <span className="text-[11px] text-[#16a34a] font-semibold">Available of 12 allotted</span>
                  </div>
                </div>
                <div className="p-5 rounded-2xl border border-[#b4f2d4]/80 shadow-sm flex items-center gap-4" style={{ background: "linear-gradient(135deg, #c9fae2 0%, #f3fef9 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md"><Umbrella className="w-5 h-5" /></div>
                  <div>
                    <span className="text-xs text-slate-600 font-semibold block">Sick Leave Balance</span>
                    <div className="text-2xl font-black text-[#160738] mt-0.5">8 Days</div>
                    <span className="text-[11px] text-[#16a34a] font-semibold">Available of 12 allotted</span>
                  </div>
                </div>
                <div className="p-5 rounded-2xl border border-[#ffd8ab]/80 shadow-sm flex items-center gap-4" style={{ background: "linear-gradient(135deg, #ffe1be 0%, #fff8ef 100%)" }}>
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#f97316] to-[#ea580c] text-white flex items-center justify-center shadow-md"><Calendar className="w-5 h-5" /></div>
                  <div>
                    <span className="text-xs text-slate-600 font-semibold block">Annual / Personal Balance</span>
                    <div className="text-2xl font-black text-[#160738] mt-0.5">12 Days</div>
                    <span className="text-[11px] text-[#16a34a] font-semibold">Available of 15 allotted</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-purple-100 shadow-sm">
                  <h3 className="font-bold text-base text-[#110b37] mb-4 flex items-center gap-2">
                    <Plane className="w-4 h-4 text-[#7c3aed]" />
                    <span>Apply for Leave</span>
                  </h3>

                  {leaveSubmitted && (
                    <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Leave application submitted successfully!</span>
                    </div>
                  )}

                  <form onSubmit={handleLeaveSubmit} className="space-y-3.5 text-xs">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Leave Type</label>
                      <select
                        value={leaveType}
                        onChange={(e) => setLeaveType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                      >
                        <option>Casual Leave</option>
                        <option>Sick Leave</option>
                        <option>Annual Leave</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Days</label>
                        <input
                          type="number"
                          min="1"
                          max="15"
                          value={leaveDays}
                          onChange={(e) => setLeaveDays(Number(e.target.value))}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Start Date</label>
                        <input
                          type="date"
                          defaultValue="2026-12-10"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Reason</label>
                      <textarea
                        rows="3"
                        required
                        value={leaveReason}
                        onChange={(e) => setLeaveReason(e.target.value)}
                        placeholder="Describe your reason for leave..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white font-bold shadow-md hover:opacity-95 transition"
                    >
                      Submit Leave Application
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-purple-100 shadow-sm">
                  <h3 className="font-bold text-base text-[#110b37] mb-4">Your Leave Requests</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b text-slate-400">
                          <th className="pb-3 font-semibold">Type</th>
                          <th className="pb-3 font-semibold">Dates</th>
                          <th className="pb-3 font-semibold">Duration</th>
                          <th className="pb-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {myLeaveRequests.length === 0 ? (
                          <tr>
                            <td colSpan="4" className="py-6 text-center text-slate-400">
                              No leave requests submitted yet.
                            </td>
                          </tr>
                        ) : (
                          myLeaveRequests.map((l) => (
                            <tr key={l.id}>
                              <td className="py-3 font-semibold text-slate-800">{l.type}</td>
                              <td className="py-3 text-slate-500">{l.dates}</td>
                              <td className="py-3 font-medium text-slate-700">{l.days}</td>
                              <td className="py-3">
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  l.status === "Approved"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : (l.status === "Rejected" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700")
                                }`}>
                                  {l.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 4: PAYROLL & SALARY                                         */}
          {/* =============================================================== */}
          {activeTab === "payroll" && (
            <div className="space-y-5">
              <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#110b37]">Payroll & Payslip Summary</h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Pay Period: November 2026 • Direct Deposit Active</p>
                </div>
                <button
                  onClick={() => {
                    const filename = downloadPayslipPdf(currentUser);
                    setPayslipDownloaded(true);
                    setToastMessage(`Downloaded ${filename}`);
                    setTimeout(() => setPayslipDownloaded(false), 3000);
                    setTimeout(() => setToastMessage(""), 4000);
                  }}
                  className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#9333ea] shadow-md flex items-center gap-2 transition hover:opacity-95"
                >
                  <Download className="w-4 h-4" />
                  <span>{payslipDownloaded ? "✓ Payslip Downloaded" : "Download Payslip PDF"}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm space-y-3">
                  <h4 className="font-bold text-xs text-emerald-700 uppercase tracking-wider">Earnings</h4>
                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between py-1 border-b border-slate-100"><span className="text-slate-500">Basic Salary</span><span className="font-bold">₹45,000.00</span></div>
                    <div className="flex justify-between py-1 border-b border-slate-100"><span className="text-slate-500">HRA</span><span className="font-bold">₹22,500.00</span></div>
                    <div className="flex justify-between py-1 border-b border-slate-100"><span className="text-slate-500">Special Allowance</span><span className="font-bold">₹18,000.00</span></div>
                    <div className="flex justify-between pt-2 font-extrabold text-[#110b37]"><span>Total Gross</span><span className="text-emerald-700">{currentUser.salary || "₹85,500.00"}</span></div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm space-y-3">
                  <h4 className="font-bold text-xs text-rose-700 uppercase tracking-wider">Deductions</h4>
                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between py-1 border-b border-slate-100"><span className="text-slate-500">Provident Fund (PF)</span><span className="font-bold text-rose-600">-₹3,600.00</span></div>
                    <div className="flex justify-between py-1 border-b border-slate-100"><span className="text-slate-500">Professional Tax</span><span className="font-bold text-rose-600">-₹200.00</span></div>
                    <div className="flex justify-between py-1 border-b border-slate-100"><span className="text-slate-500">TDS</span><span className="font-bold text-rose-600">-₹1,500.00</span></div>
                    <div className="flex justify-between pt-2 font-extrabold text-[#110b37]"><span>Total Deductions</span><span className="text-rose-700">-₹5,300.00</span></div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-[#5b21b6] to-[#7c3aed] text-white p-6 rounded-2xl shadow-lg flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-widest text-purple-200 font-bold">Net Take-Home Pay</span>
                    <div className="text-3xl sm:text-4xl font-black mt-3">₹80,200.00</div>
                    <p className="text-xs text-purple-100 mt-2">Credited to HDFC Bank Account (••••4829)</p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-white/20 text-xs flex justify-between text-purple-100">
                    <span>Status: Disbursed</span>
                    <span>Nov 30, 2026</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 5: PERFORMANCE & GOALS                                      */}
          {/* =============================================================== */}
          {activeTab === "performance" && (
            <div className="space-y-5">
              <div className="bg-gradient-to-r from-[#431888] to-[#7c3aed] text-white p-6 rounded-2xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-amber-300" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black">Grow Your Career & Q4 Goals</h2>
                    <p className="text-xs sm:text-sm text-purple-100 mt-0.5">Perform • Achieve • Track milestones for {currentUser.name}</p>
                  </div>
                </div>
                <div className="px-4 py-2 rounded-full bg-white/15 text-xs font-bold">
                  Overall Score: ⭐ 4.8 / 5.0
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { title: "Frontend Architecture & UI Polish", progress: 92, status: "On Track" },
                  { title: "100% Punctuality & Sprint Attendance", progress: 100, status: "Achieved" },
                  { title: "Cloud Security & React Certification", progress: 75, status: "In Progress" }
                ].map((goal, i) => (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-[#7c3aed]">{goal.status}</span>
                      <span className="text-xs font-extrabold text-[#110b37]">{goal.progress}%</span>
                    </div>
                    <h4 className="font-bold text-sm text-[#110b37]">{goal.title}</h4>
                    <div className="w-full h-2 bg-purple-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] rounded-full" style={{ width: `${goal.progress}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 6: MY PROFILE                                               */}
          {/* =============================================================== */}
          {activeTab === "profile" && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-purple-100 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-slate-100">
                <div className="w-20 h-20 rounded-full overflow-hidden ring-4 ring-purple-100 bg-purple-100 flex-shrink-0">
                  <img src="/assets/hero_clean.png" alt={currentUser.name} className="w-full h-full object-cover object-top" />
                </div>
                <div className="text-center sm:text-left">
                  <h2 className="text-2xl font-black text-[#110b37]">{currentUser.name}</h2>
                  <p className="text-sm text-[#7c3aed] font-semibold">{currentUser.designation || "Senior Software Engineer"} • {currentUser.dept || "Engineering"}</p>
                  <p className="text-xs text-slate-400 mt-1">Employee ID: {currentUser.id || "EMP001"} • Email: {currentUser.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Full Name</label>
                  <input type="text" readOnly value={currentUser.name} className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Work Email</label>
                  <input type="text" readOnly value={currentUser.email} className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Phone Number</label>
                  <input type="text" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Work Location</label>
                  <input type="text" value={profileLocation} onChange={(e) => setProfileLocation(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setToastMessage("Profile details updated successfully!");
                    setTimeout(() => setToastMessage(""), 3000);
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold shadow-md transition"
                >
                  Save Profile Changes
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 7: DOCUMENTS                                                */}
          {/* =============================================================== */}
          {activeTab === "documents" && (
            <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm space-y-4">
              <h2 className="text-xl font-extrabold text-[#110b37]">My HR Documents & Letters</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: "Offer & Appointment Letter.pdf", date: "Jan 15, 2024", size: "420 KB" },
                  { name: "November 2026 Payslip.pdf", date: "Nov 30, 2026", size: "185 KB" },
                  { name: "Employee Handbook & Policy 2026.pdf", date: "Jan 02, 2026", size: "1.4 MB" },
                  { name: "Form 16 & Tax Statement.pdf", date: "May 14, 2026", size: "610 KB" }
                ].map((doc, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between hover:border-purple-300 transition">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#7c3aed] flex items-center justify-center">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#110b37]">{doc.name}</p>
                        <p className="text-[11px] text-slate-400">{doc.date} • {doc.size}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const filename = downloadDocumentPdf(doc.name, currentUser);
                        setToastMessage(`Downloaded ${filename}`);
                        setTimeout(() => setToastMessage(""), 3500);
                      }}
                      className="p-2 rounded-lg bg-purple-50 hover:bg-purple-100 text-[#7c3aed]"
                      title={`Download ${doc.name}`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 8: HELPDESK                                                 */}
          {/* =============================================================== */}
          {activeTab === "helpdesk" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-purple-100 shadow-sm">
                <h3 className="font-bold text-base text-[#110b37] mb-4 flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#7c3aed]" />
                  <span>Raise a Support Ticket</span>
                </h3>
                <form onSubmit={handleTicketSubmit} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      value={helpdeskSubject}
                      onChange={(e) => setHelpdeskSubject(e.target.value)}
                      placeholder="e.g. Payroll discrepancy or IT access"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Details</label>
                    <textarea
                      rows="3"
                      value={helpdeskMessage}
                      onChange={(e) => setHelpdeskMessage(e.target.value)}
                      placeholder="Explain your issue..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    ></textarea>
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-[#7c3aed] text-white font-bold shadow-md hover:bg-[#6d28d9] transition">
                    Submit Ticket
                  </button>
                </form>
              </div>
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-purple-100 shadow-sm">
                <h3 className="font-bold text-base text-[#110b37] mb-1">My Support Tickets</h3>
                <p className="text-[11px] text-slate-400 mb-4">Tickets raised here are routed directly to HR &amp; Admin Support.</p>
                <div className="space-y-3">
                  {myTicketsList.map((t) => (
                      <div key={t.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono font-bold text-[#7c3aed]">{t.id}</span>
                            <span className="text-xs font-bold text-[#110b37]">{t.subject}</span>
                          </div>
                          {t.details && <p className="text-[11px] text-slate-600 mt-1">{t.details}</p>}
                          <p className="text-[11px] text-slate-400 mt-0.5">{t.category} • {t.date} • Routed to HR &amp; Admin</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex-shrink-0 ${
                          t.status === "Resolved" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                        }`}>{t.status}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 9: REPORTS                                                  */}
          {/* =============================================================== */}
          {activeTab === "reports" && (
            <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-[#110b37]">Personal Attendance & Work Reports</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Summary for {currentUser.name} ({currentUser.id || "EMP001"})</p>
                </div>
                <button
                  onClick={() => {
                    const csvRows = [
                      ["Employee Name", "Employee ID", "Attendance Rate", "On-Time Check-ins", "Avg Daily Hours", "Leaves Taken (YTD)"],
                      [currentUser.name || "Employee", currentUser.id || "EMP001", "92.7%", "21 / 22", "8.4 hrs", "5 Days"]
                    ];
                    const csvContent = csvRows.map(r => r.join(",")).join("\n");
                    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `BGT_People_Report_${(currentUser.id || "EMP001")}.csv`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    setToastMessage("Monthly CSV Report downloaded!");
                    setTimeout(() => setToastMessage(""), 3000);
                  }}
                  className="px-4 py-2 rounded-full bg-purple-100 text-[#7c3aed] text-xs font-bold hover:bg-purple-200 transition"
                >
                  Export Report CSV
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl border border-[#d8ccff]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #dfd7ff 0%, #f5f2ff 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Attendance Rate</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">92.7%</div>
                </div>
                <div className="p-4 rounded-2xl border border-[#b4f2d4]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #c9fae2 0%, #f3fef9 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">On-Time Check-ins</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">21 / 22</div>
                </div>
                <div className="p-4 rounded-2xl border border-[#ffc9de]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #ffd7e7 0%, #fff5f9 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Avg. Daily Hours</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">8.4 hrs</div>
                </div>
                <div className="p-4 rounded-2xl border border-[#ffd8ab]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #ffe1be 0%, #fff8ef 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Leaves Taken (YTD)</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">5 Days</div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* KNOW MORE MODAL (Together We Grow) */}
      {showKnowMoreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 relative">
            <button
              onClick={() => setShowKnowMoreModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-[#7c3aed] flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-[#110b37]">Together We Grow</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              At BGT People Technologies, we believe every milestone counts. Explore upcoming learning stipends, peer recognition badges, and wellness programs right from your Performance tab.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setShowKnowMoreModal(false)}
                className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowKnowMoreModal(false);
                  setDashboardTab("performance");
                }}
                className="px-5 py-2 rounded-full bg-[#7c3aed] text-white text-xs font-bold shadow"
              >
                Explore Goals →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#17083b] text-white px-5 py-3 rounded-2xl shadow-2xl border border-purple-500/30 flex items-center gap-3 animate-in slide-in-from-bottom duration-300">
          <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-xs shadow">
            ✓
          </div>
          <div className="text-xs font-semibold">{toastMessage}</div>
        </div>
      )}
    </div>
  );
}
