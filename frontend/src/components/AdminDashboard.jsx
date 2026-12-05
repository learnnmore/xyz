import React, { useState, useEffect, useRef } from "react";
import { downloadPayslipPdf, downloadDocumentPdf } from "../utils/generatePayslipPdf";
import NotificationBell from "./NotificationBell";
import {
  STORAGE_KEYS,
  getDefaultAdminUsers,
  DEFAULT_HR_EMPLOYEES,
  DEFAULT_ADMIN_TICKETS,
  readStoredJson,
  writeStoredJson,
  usePersistedState,
  generateNextId,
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
  Wallet,
  BarChart2,
  ShieldCheck,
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
  Lock,
  Sparkles,
  ExternalLink,
  Plus,
  CreditCard,
  Activity,
  Server,
  KeyRound
} from "lucide-react";

export default function AdminDashboard({
  currentUser,
  dashboardTab,
  setDashboardTab,
  leaveRequestsList,
  setLeaveRequestsList,
  payslipDownloaded,
  setPayslipDownloaded,
  setViewMode,
  handleLogout,
  toastMessage,
  setToastMessage
}) {
  const timeGreeting = useTimeGreeting();
  const { isRead, markAsRead, markAllRead, getUnreadCount } = useReadNotifications("bgt_read_notifs_admin");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [chartPeriod, setChartPeriod] = useState("Last 6 Months");
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(5); // Default Nov (528)
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showControlModal, setShowControlModal] = useState(false);

  // Managed users state (persisted in localStorage across refreshes)
  const [usersList, setUsersList] = usePersistedState(
    STORAGE_KEYS.ADMIN_USERS,
    () => getDefaultAdminUsers(currentUser)
  );
  const [roleFilter, setRoleFilter] = useState("All");
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("Employee");
  const [newUserDept, setNewUserDept] = useState("Engineering");

  // Company profile & leave policy
  const [companyInfo, setCompanyInfo] = usePersistedState(STORAGE_KEYS.ADMIN_COMPANY, {
    companyName: "BGT People Technologies",
    industry: "Software & Technology",
    contact: "+91 98765 43200",
    website: "https://bgtpeople.com",
    address: "100 Innovation Park, Bangalore, Karnataka",
    casualLimit: 12,
    sickLimit: 12,
    personalLimit: 15
  });

  // Pending admin approvals
  const [adminApprovals, setAdminApprovals] = usePersistedState(STORAGE_KEYS.ADMIN_APPROVALS, [
    { id: 1, initials: "PN", color: "bg-purple-100 text-purple-700", name: "Priya Nair", action: "requested HR Manager access for MGR003", time: "5 min ago", type: "approve", status: "Pending" },
    { id: 2, initials: "FN", color: "bg-blue-100 text-blue-700", name: "Finance Team", action: "submitted Nov payroll batch (₹4.12 Cr)", time: "30 min ago", type: "review", status: "Pending" },
    { id: 3, initials: "IT", color: "bg-emerald-100 text-emerald-700", name: "IT Security", action: "requested SSO key rotation approval", time: "1 hour ago", type: "approve", status: "Pending" }
  ]);

  // Security settings
  const [securityPrefs, setSecurityPrefs] = usePersistedState(STORAGE_KEYS.ADMIN_SECURITY, {
    enforce2FA: true,
    ipWhitelist: false,
    autoLockTimeout: true,
    auditTrailEnabled: true
  });

  // Support escalation queue
  const [supportTickets, setSupportTickets] = usePersistedState(
    STORAGE_KEYS.ADMIN_TICKETS,
    DEFAULT_ADMIN_TICKETS
  );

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
      title: "COMPANY & USERS",
      items: [
        { id: "users", label: "User Management", icon: Users },
        { id: "company", label: "Company Profile", icon: Building2 },
        { id: "departments", label: "Departments & Roles", icon: GitBranch }
      ]
    },
    {
      title: "OPERATIONS & BILLING",
      items: [
        { id: "attendance", label: "Attendance & Leaves", icon: CalendarCheck },
        { id: "billing", label: "Payroll & Billing", icon: Wallet },
        { id: "audit", label: "Reports & Audit Logs", icon: BarChart2 }
      ]
    },
    {
      title: "SECURITY & SUPPORT",
      items: [
        { id: "security", label: "Access & Security", icon: ShieldCheck },
        { id: "support", label: "Support Tickets", icon: HelpCircle },
        { id: "settings", label: "System Settings", icon: Settings }
      ]
    }
  ];

  // Chart Data
  const usageData = chartPeriod === "Last 6 Months"
    ? [
        { month: "Jun", count: 310 },
        { month: "Jul", count: 380 },
        { month: "Aug", count: 435 },
        { month: "Sep", count: 420 },
        { month: "Oct", count: 472 },
        { month: "Nov", count: 528 }
      ]
    : [
        { month: "Jan", count: 240 },
        { month: "Mar", count: 305 },
        { month: "May", count: 375 },
        { month: "Jul", count: 430 },
        { month: "Sep", count: 485 },
        { month: "Nov", count: 528 }
      ];

  const chartW = 350;
  const chartH = 120;
  const padL = 14;
  const padR = 14;
  const padT = 22;
  const padB = 10;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const points = usageData.map((d, i) => {
    const x = padL + (i / (usageData.length - 1)) * plotW;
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

  const auditLogs = [
    { id: 1, text: "Admin login verified from Bangalore HQ", time: "2 min ago", type: "shield", targetTab: "security" },
    { id: 2, text: "November payroll batch finalized (₹4.12 Cr)", time: "18 min ago", type: "check", targetTab: "billing" },
    { id: 3, text: "Automated MongoDB backup completed", time: "1 hour ago", type: "server", targetTab: "audit" }
  ];

  const adminNotifications = [
    ...supportTickets
      .filter((t) => t.status !== "Resolved")
      .slice(0, 3)
      .map((t) => ({
        id: `adm-tkt-${t.id}-${t.status}`,
        text: `Support Ticket (${t.id}): ${t.subject} — ${t.reporter}`,
        time: t.date,
        targetTab: "support",
      })),
    ...leaveRequestsList
      .slice(0, 3)
      .map((l) => ({
        id: `adm-leave-${l.id}-${l.status}`,
        text: `Leave ${l.status}: ${l.employeeName || "Employee"} (${l.type})`,
        time: l.submittedAt || l.dates,
        targetTab: "attendance",
      })),
    ...auditLogs,
  ];
  const adminUnreadCount = getUnreadCount(adminNotifications);

  const handleApprovalAction = (id, label) => {
    setAdminApprovals(prev => prev.map(a => a.id === id ? { ...a, status: label } : a));
    setToastMessage(`Admin request ${label.toLowerCase()}!`);
    setTimeout(() => setToastMessage(""), 3500);
  };

  const handleToggleUserStatus = (id) => {
    setUsersList(prev => prev.map(u => {
      if (u.id !== id) return u;
      const next = u.status === "Active" ? "Suspended" : "Active";
      setToastMessage(`${u.name} status changed to ${next}`);
      setTimeout(() => setToastMessage(""), 3000);
      return { ...u, status: next };
    }));
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    const prefix = newUserRole === "Admin" ? "ADM" : (newUserRole === "HR" ? "MGR" : "EMP");
    const existingHrEmployees = readStoredJson(STORAGE_KEYS.HR_EMPLOYEES, DEFAULT_HR_EMPLOYEES);
    const newId = generateNextId([...usersList, ...existingHrEmployees], prefix);
    const created = {
      id: newId,
      name: newUserName.trim(),
      role: newUserRole,
      dept: newUserDept,
      email: newUserEmail.trim(),
      status: "Active",
      lastLogin: "Invited just now"
    };
    const nextUsers = [created, ...usersList];
    setUsersList(nextUsers);
    writeStoredJson(STORAGE_KEYS.ADMIN_USERS, nextUsers);

    // Sync Employee & HR accounts with HR Employee Directory
    if (created.role === "Employee" || created.role === "HR") {
      const alreadyExists = existingHrEmployees.some(
        emp => emp.id === created.id || emp.email?.toLowerCase() === created.email.toLowerCase()
      );
      if (!alreadyExists) {
        const syncedEmp = {
          id: created.id,
          name: created.name,
          role: created.role === "HR" ? "HR Manager" : "Associate",
          dept: created.dept,
          email: created.email,
          phone: "+91 98765 00000",
          status: "Present",
          joined: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
          salary: created.role === "HR" ? "₹95,000" : "₹75,000"
        };
        writeStoredJson(STORAGE_KEYS.HR_EMPLOYEES, [syncedEmp, ...existingHrEmployees]);
      }
    }

    setNewUserName("");
    setNewUserEmail("");
    setToastMessage(`Provisioned ${created.role} account for ${created.name} (${created.id})`);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const filteredUsers = usersList.filter(u =>
    (roleFilter === "All" || u.role === roleFilter) &&
    (
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.dept.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const totalUsersCount = 522 + usersList.length;
  const pendingAdminCount = adminApprovals.filter(a => a.status === "Pending").length;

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
        {/* Bottom purple/magenta wave ribbons */}
        <svg viewBox="0 0 280 200" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-0 w-full h-48 opacity-75">
          <defs>
            <linearGradient id="adminSidebarWave" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#d946ef" stopOpacity="0.28" />
            </linearGradient>
          </defs>
          <path d="M0,120 C75,65 170,155 280,85 L280,200 L0,200 Z" fill="url(#adminSidebarWave)" />
          <path d="M0,155 C95,120 185,175 280,125 L280,200 L0,200 Z" fill="#7c3aed" fillOpacity="0.35" />
        </svg>

        <div className="relative z-10 flex flex-col flex-1 overflow-y-auto">
          {/* Brand Logo */}
          <div className="px-5 pt-5 pb-3 flex items-center justify-between">
            <div onClick={() => setDashboardTab("overview")} className="flex items-center gap-2.5 cursor-pointer">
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
                    ? `${currentUser?.role || "Admin"} • ${currentUser.designation}`
                    : `${currentUser?.role || "Admin"} Portal`}
                </span>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-purple-200 hover:text-white p-1">
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Primary Active Dashboard Pill */}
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
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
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

          {/* Bottom Sidebar Promo Card */}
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
                  <h4 className="text-sm font-bold text-white leading-tight">
                    Enterprise<br />Control<br />Center
                  </h4>
                </div>
              </div>
              <button
                onClick={() => setShowControlModal(true)}
                className="relative z-10 w-full py-2 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:from-[#6d28d9] hover:to-[#9333ea] text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-1"
              >
                <span>System Health</span>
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
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden" />
      )}

      {/* RIGHT MAIN WORKSPACE */}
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
              <linearGradient id="adminTopWave" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ede9fe" stopOpacity="0.2" />
                <stop offset="60%" stopColor="#ddd6fe" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <path d="M680,0 C840,105 1020,25 1440,115 L1440,0 Z" fill="url(#adminTopWave)" />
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
                Monitor organization health, users, billing & security.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative ml-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setDashboardTab("users");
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
                  placeholder="Search users or logs... (Ctrl+K)"
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white/90 border border-purple-100 text-xs sm:text-sm text-slate-700 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
                />
              </div>
            </form>

            <NotificationBell
              title="System Alerts"
              notifications={adminNotifications}
              isOpen={showNotifications}
              onToggle={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              onClose={() => setShowNotifications(false)}
              isRead={isRead}
              markAsRead={markAsRead}
              markAllRead={markAllRead}
              unreadCount={adminUnreadCount}
              onNavigate={setDashboardTab}
            />

            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-white/90 hover:bg-white border border-purple-100 shadow-sm transition"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-[#5b21b6] to-[#ec4899] flex items-center justify-center text-white text-xs font-bold">
                <img
                  src="/assets/admin_hero_clean.png"
                  alt={currentUser.name}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.src = "/assets/hr_hero_woman_clean.png";
                  }}
                />
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-xl border border-purple-100 py-2 z-50 text-xs">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="font-bold text-[#160738] truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{currentUser.email} • Super Admin</p>
                </div>
                <button
                  onClick={() => { setDashboardTab("company"); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-purple-50 text-slate-700 font-medium flex items-center gap-2"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#7c3aed]" />
                  <span>Company Profile</span>
                </button>
                <button
                  onClick={() => { setDashboardTab("security"); setShowUserMenu(false); }}
                  className="w-full text-left px-4 py-2 hover:bg-purple-50 text-slate-700 font-medium flex items-center gap-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#7c3aed]" />
                  <span>Access & Security</span>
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

        {/* MAIN CONTENT AREA */}
        <main className="relative z-10 flex-1 flex flex-col px-4 sm:px-7 lg:px-8 pb-6 pt-2 w-full space-y-4">
          {/* =============================================================== */}
          {/* TAB 1: ADMIN OVERVIEW DASHBOARD                                 */}
          {/* =============================================================== */}
          {activeTab === "overview" && (
            <div className="flex-1 flex flex-col justify-between gap-4">
              {/* ADMIN HERO BANNER CARD */}
              <div
                className="rounded-3xl px-6 py-6 sm:px-8 sm:py-7 relative overflow-hidden shadow-md border border-purple-200/70 flex items-center justify-between min-h-[196px]"
                style={{
                  background: "linear-gradient(108deg, #8b5cf6 0%, #b584fa 28%, #f0b8f0 56%, #efe5ff 82%, #e0e7ff 100%)"
                }}
              >
                {/* Rich multi-layered silk wave overlays */}
                <svg viewBox="0 0 1200 240" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 w-full h-full">
                  <defs>
                    <linearGradient id="adminBannerWaveBottom" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#4c1d95" stopOpacity="0.35" />
                      <stop offset="55%" stopColor="#9333ea" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#ec4899" stopOpacity="0.12" />
                    </linearGradient>
                    <linearGradient id="adminBannerWaveTop" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
                    </linearGradient>
                  </defs>
                  <path d="M0,210 C210,120 420,235 670,130 C860,55 1030,170 1200,95 L1200,240 L0,240 Z" fill="url(#adminBannerWaveBottom)" />
                  <path d="M360,0 C540,125 760,30 1200,150 L1200,0 Z" fill="url(#adminBannerWaveTop)" />
                  <circle cx="520" cy="60" r="90" fill="#fdf2f8" fillOpacity="0.18" />
                </svg>

                {/* Left Hero Text & CTA */}
                <div className="relative z-20 max-w-lg">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#3b0764] text-white text-[11px] font-bold mb-3 shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin Portal</span>
                  </span>
                  <h2 className="text-2xl sm:text-[30px] font-extrabold text-[#160738] leading-[1.18] tracking-tight">
                    Command Your Enterprise.
                    <br />
                    Empower Every Team.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#2e1065]/85 mt-2 font-medium">
                    Oversee users, security, billing, and company operations in one place.
                  </p>
                  <button
                    onClick={() => setDashboardTab("users")}
                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-purple-50 text-[#160738] text-xs font-extrabold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                  >
                    <span>Manage Users</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Center-Right Seamless Transparent Executive + Quote + Plant */}
                <div className="hidden md:flex items-end justify-end gap-8 lg:gap-12 relative z-10 pr-2 lg:pr-8 self-stretch">
                  <div className="relative flex items-end justify-center -mb-6 sm:-mb-7 h-52 lg:h-[220px] flex-shrink-0">
                    <div className="pointer-events-none absolute bottom-4 w-44 h-44 rounded-full bg-white/40 blur-2xl"></div>
                    <img
                      src="/assets/admin_hero_clean.png"
                      alt="Enterprise Admin"
                      className="relative z-10 h-full w-auto object-contain object-bottom drop-shadow-[0_12px_20px_rgba(76,29,149,0.2)] select-none"
                      onError={(e) => {
                        e.currentTarget.src = "/assets/hr_hero_woman_clean.png";
                      }}
                    />
                  </div>

                  <div className="hidden lg:flex items-center gap-4 self-center">
                    <div className="flex flex-col items-center justify-center text-center">
                      <p className="font-script text-[30px] xl:text-[34px] leading-[1.08] text-[#3b0764] transform -rotate-6 drop-shadow-2xs">
                        Lead
                        <br />
                        With
                        <br />
                        Vision
                      </p>
                      <svg viewBox="0 0 130 16" className="w-28 h-3.5 -mt-0.5 text-[#7c3aed]">
                        <path d="M6,11 Q65,2 124,9" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                      </svg>
                    </div>

                    <svg viewBox="0 0 90 120" className="w-16 xl:w-20 h-24 xl:h-28 -mb-14 flex-shrink-0 drop-shadow-md">
                      <ellipse cx="45" cy="112" rx="22" ry="4" fill="#6d28d9" fillOpacity="0.18" />
                      <path d="M45,74 C30,54 16,42 18,22 C34,30 43,48 45,74 Z" fill="#16a34a" />
                      <path d="M45,74 C60,54 74,42 72,22 C56,30 47,48 45,74 Z" fill="#22c55e" />
                      <path d="M45,74 C36,48 38,24 45,8 C52,24 54,48 45,74 Z" fill="#15803d" />
                      <path d="M45,74 C24,62 12,56 8,42 C24,44 36,56 45,74 Z" fill="#4ade80" />
                      <path d="M45,74 C66,62 78,56 82,42 C66,44 54,56 45,74 Z" fill="#16a34a" />
                      <path d="M25,74 L65,74 L59,110 C58,113 32,113 31,110 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                      <rect x="22" y="70" width="46" height="7" rx="3.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* ROW 1: 5 PASTEL KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                <div
                  onClick={() => setDashboardTab("users")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f1edff 60%, #f8f6ff 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Total Users</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">{totalUsersCount}</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a]">↑ 6% vs last month</p>
                    </div>
                  </div>
                  <div className="flex items-end gap-0.5 h-9 opacity-50">
                    <span className="w-1.5 h-3 bg-purple-400 rounded-t-sm"></span>
                    <span className="w-1.5 h-5 bg-purple-400 rounded-t-sm"></span>
                    <span className="w-1.5 h-7 bg-purple-500 rounded-t-sm"></span>
                    <span className="w-1.5 h-9 bg-purple-600 rounded-t-sm"></span>
                  </div>
                </div>

                <div
                  onClick={() => setDashboardTab("users")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #e4fcf0 60%, #f3fef9 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">HR Managers</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">12</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a]">100% verified</p>
                    </div>
                  </div>
                  <svg viewBox="0 0 46 24" className="w-10 h-6 text-emerald-500 flex-shrink-0">
                    <path d="M2,20 Q12,10 20,14 T34,6 T44,10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>

                <div
                  onClick={() => setDashboardTab("security")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#c7dcff]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #dceafe 0%, #ebf3ff 60%, #f5f9ff 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Server className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">System Uptime</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">99.98%</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a]">All services live</p>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setDashboardTab("billing")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff1e1 60%, #fff9f2 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Monthly Payroll</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">₹4.12 Cr</h3>
                      <p className="text-[11px] font-semibold text-[#16a34a]">Disbursed Nov 30</p>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setDashboardTab("audit")}
                  className="cursor-pointer rounded-2xl p-4 border border-[#ffc9de]/80 shadow-sm hover:shadow-md transition flex items-center justify-between"
                  style={{ background: "linear-gradient(135deg, #ffd8e8 0%, #ffecf3 60%, #fff6fa 100%)" }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#ec4899] to-[#db2777] text-white flex items-center justify-center shadow-md flex-shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-600">Security Alerts</p>
                      <h3 className="text-2xl font-extrabold text-[#160738] leading-tight">0</h3>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#7c3aed] self-end hover:underline whitespace-nowrap">
                    View Logs →
                  </span>
                </div>
              </div>

              {/* ROW 2: PLATFORM OVERVIEW + ROLE DISTRIBUTION + QUICK ACTIONS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Platform Activity Overview</h3>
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
                          <linearGradient id="adminUsageGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        {[0, 0.5, 1].map((f, idx) => (
                          <line key={idx} x1={padL} y1={padT + f * plotH} x2={chartW - padR} y2={padT + f * plotH} stroke="#f1f5f9" strokeWidth="1" />
                        ))}
                        <line x1={activePt.x} y1={activePt.y} x2={activePt.x} y2={chartH} stroke="#a78bfa" strokeDasharray="3 3" strokeWidth="1.2" />
                        <path d={areaPath} fill="url(#adminUsageGrad)" />
                        <path d={linePath} fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" />
                        <g transform={`translate(${Math.min(Math.max(activePt.x, 28), chartW - 28)}, ${Math.max(activePt.y - 24, 2)})`}>
                          <rect x="-22" y="-10" width="44" height="20" rx="8" fill="#160738" />
                          <text x="0" y="3" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700">{activePt.count}</text>
                        </g>
                        {points.map((pt, idx) => (
                          <g key={pt.month} onMouseEnter={() => setHoveredMonthIdx(idx)} className="cursor-pointer">
                            <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                            <circle cx={pt.x} cy={pt.y} r={hoveredMonthIdx === idx ? "4.5" : "3.5"} fill="#ffffff" stroke="#7c3aed" strokeWidth={hoveredMonthIdx === idx ? "2.8" : "2"} />
                          </g>
                        ))}
                      </svg>
                      <div className="flex justify-between px-2 text-[11px] font-medium text-slate-500 mt-1">
                        {usageData.map((d, idx) => (
                          <span key={d.month} onMouseEnter={() => setHoveredMonthIdx(idx)} className={`cursor-pointer ${hoveredMonthIdx === idx ? "text-[#7c3aed] font-bold" : ""}`}>{d.month}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Role Distribution Donut */}
                <div className="lg:col-span-4 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">User Role Distribution</h3>
                    </div>
                    <button onClick={() => setDashboardTab("users")} className="text-xs font-bold text-[#7c3aed] hover:underline">View All →</button>
                  </div>

                  <div className="flex items-center justify-around gap-3 my-auto py-1">
                    <div className="relative w-32 h-32 flex items-center justify-center flex-shrink-0">
                      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#f1f5f9" strokeWidth="14" />
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#7c3aed" strokeWidth="14" strokeDasharray="185 289" strokeDashoffset="0" strokeLinecap="round" />
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#3b82f6" strokeWidth="14" strokeDasharray="46 289" strokeDashoffset="-192" strokeLinecap="round" />
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#10b981" strokeWidth="14" strokeDasharray="28 289" strokeDashoffset="-244" strokeLinecap="round" />
                        <circle cx="60" cy="60" r="46" fill="none" stroke="#f59e0b" strokeWidth="14" strokeDasharray="16 289" strokeDashoffset="-278" strokeLinecap="round" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-black text-[#160738] leading-none">{totalUsersCount}</span>
                        <span className="text-[11px] font-medium text-slate-400 mt-0.5">Users</span>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs flex-1 max-w-[155px]">
                      <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#7c3aed]"></span>Employees</span><span className="font-bold text-[#160738]">88%</span></div>
                      <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]"></span>Team Leads</span><span className="font-bold text-[#160738]">7%</span></div>
                      <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#10b981]"></span>HR Managers</span><span className="font-bold text-[#160738]">3%</span></div>
                      <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-slate-600 font-medium"><span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]"></span>Admins</span><span className="font-bold text-[#160738]">2%</span></div>
                    </div>
                  </div>
                </div>

                {/* Quick Admin Actions (3x2 Pastel Grid) */}
                <div className="lg:col-span-3 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-[#7c3aed] fill-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Quick Actions</h3>
                    </div>
                    <button onClick={() => setDashboardTab("settings")} className="text-xs font-bold text-[#7c3aed] hover:underline">Settings →</button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 my-auto">
                    <button onClick={() => setDashboardTab("users")} className="rounded-xl p-2.5 bg-[#f3efff] hover:bg-[#ebe4ff] border border-purple-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]">
                      <UserPlus className="w-5 h-5 text-[#7c3aed]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Add User</span>
                    </button>
                    <button onClick={() => setDashboardTab("company")} className="rounded-xl p-2.5 bg-[#e6fbf0] hover:bg-[#d4f7e6] border border-emerald-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]">
                      <Building2 className="w-5 h-5 text-[#059669]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Company Info</span>
                    </button>
                    <button onClick={() => setDashboardTab("billing")} className="rounded-xl p-2.5 bg-[#fff1e6] hover:bg-[#ffe5d1] border border-orange-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]">
                      <CreditCard className="w-5 h-5 text-[#ea580c]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Billing & Plan</span>
                    </button>
                    <button onClick={() => setDashboardTab("audit")} className="rounded-xl p-2.5 bg-[#e8f1ff] hover:bg-[#d8e7ff] border border-blue-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]">
                      <BarChart2 className="w-5 h-5 text-[#2563eb]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Audit Logs</span>
                    </button>
                    <button onClick={() => setDashboardTab("security")} className="rounded-xl p-2.5 bg-[#fef6e4] hover:bg-[#fdeccb] border border-amber-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]">
                      <KeyRound className="w-5 h-5 text-[#d97706]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Security 2FA</span>
                    </button>
                    <button onClick={() => setDashboardTab("support")} className="rounded-xl p-2.5 bg-[#f5edff] hover:bg-[#eadbff] border border-purple-100 flex flex-col items-center justify-center gap-1.5 transition hover:scale-[1.03]">
                      <HelpCircle className="w-5 h-5 text-[#7c3aed]" />
                      <span className="text-[10px] font-bold text-[#160738] text-center leading-tight">Support</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ROW 3: PENDING ADMIN APPROVALS + SECURITY LOGS + SYSTEM INSIGHTS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
                <div className="lg:col-span-4 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Pending Approvals</h3>
                      <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">{pendingAdminCount}</span>
                    </div>
                    <button onClick={() => setDashboardTab("attendance")} className="text-xs font-bold text-[#7c3aed] hover:underline">View All →</button>
                  </div>

                  <div className="space-y-3 my-auto">
                    {adminApprovals.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 py-1 border-b border-slate-100/70 last:border-b-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center flex-shrink-0 ${item.color}`}>{item.initials}</div>
                          <div className="min-w-0">
                            <p className="text-xs text-slate-700 truncate"><strong className="text-[#160738]">{item.name}</strong> {item.action}</p>
                            <span className="text-[10px] text-slate-400">{item.time}</span>
                          </div>
                        </div>

                        {item.status === "Pending" ? (
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {item.type === "approve" ? (
                              <>
                                <button onClick={() => handleApprovalAction(item.id, "Approved")} className="px-2.5 py-1 rounded-full bg-[#dcfce7] hover:bg-emerald-200 text-[#15803d] text-[10px] font-bold transition">Approve</button>
                                <button onClick={() => handleApprovalAction(item.id, "Rejected")} className="px-2.5 py-1 rounded-full bg-[#ffe4e6] hover:bg-rose-200 text-[#be123c] text-[10px] font-bold transition">Reject</button>
                              </>
                            ) : (
                              <button onClick={() => handleApprovalAction(item.id, "Reviewed")} className="px-3 py-1 rounded-full bg-[#ede9fe] hover:bg-purple-200 text-[#6d28d9] text-[10px] font-bold transition">Review</button>
                            )}
                          </div>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold">{item.status}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white/95 rounded-2xl p-5 border border-purple-100/90 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#7c3aed]" />
                      <h3 className="text-sm font-bold text-[#160738]">Recent System Logs</h3>
                    </div>
                    <button onClick={() => setDashboardTab("audit")} className="text-xs font-bold text-[#7c3aed] hover:underline">View All →</button>
                  </div>

                  <div className="space-y-2.5 my-auto">
                    {auditLogs.map((log) => (
                      <button
                        type="button"
                        key={log.id}
                        onClick={() => {
                          markAsRead(log.id);
                          setDashboardTab(log.targetTab || "audit");
                        }}
                        className="w-full text-left flex items-center justify-between gap-2 py-1.5 px-2 -mx-2 rounded-xl hover:bg-purple-50/70 border-b border-slate-100/70 last:border-b-0 transition cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {log.type === "shield" && <div className="w-8 h-8 rounded-full bg-purple-100 text-[#7c3aed] flex items-center justify-center flex-shrink-0"><ShieldCheck className="w-4 h-4" /></div>}
                          {log.type === "check" && <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0"><Check className="w-4 h-4 stroke-[2.5]" /></div>}
                          {log.type === "server" && <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0"><Server className="w-4 h-4" /></div>}
                          <p className="text-xs font-semibold text-slate-700 truncate">{log.text}</p>
                        </div>
                        <span className="text-[11px] text-slate-400 flex-shrink-0 whitespace-nowrap">{log.time}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="lg:col-span-4 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden flex items-center justify-between min-h-[175px]"
                  style={{ background: "linear-gradient(135deg, #2b0f66 0%, #5b21b6 50%, #7c3aed 100%)" }}
                >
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
                        <span>System Insights</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-3xl sm:text-4xl font-black tracking-tight">99.98%</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[11px] font-bold border border-emerald-400/30">
                          ↑ Healthy
                        </span>
                      </div>
                      <p className="text-xs text-purple-200 mt-1 font-medium">Platform Reliability</p>
                    </div>
                    <button
                      onClick={() => setDashboardTab("audit")}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-purple-50 text-[#160738] text-xs font-extrabold shadow-md w-fit transition"
                    >
                      <span>View Audit Report</span>
                      <span>→</span>
                    </button>
                  </div>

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
          {/* TAB 2: USER MANAGEMENT                                          */}
          {/* =============================================================== */}
          {activeTab === "users" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-4 border border-[#d8ccff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f8f6ff 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white flex items-center justify-center shadow-md"><Users className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Total Users</p><h3 className="text-2xl font-extrabold text-[#160738]">{totalUsersCount}</h3></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#b4f2d4]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #f3fef9 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#10b981] to-[#059669] text-white flex items-center justify-center shadow-md"><ShieldCheck className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">HR Managers</p><h3 className="text-2xl font-extrabold text-[#160738]">{10 + usersList.filter(u => u.role === "HR").length}</h3></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#c7dcff]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #dceafe 0%, #f5f9ff 100%)" }}>
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#2563eb] text-white flex items-center justify-center shadow-md"><KeyRound className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Company Admins</p><h3 className="text-2xl font-extrabold text-[#160738]">{3 + usersList.filter(u => u.role === "Admin").length}</h3></div>
                </div>
                <div className="rounded-2xl p-4 border border-[#ffd8ab]/80 shadow-sm flex items-center gap-3.5" style={{ background: "linear-gradient(135deg, #ffe2c2 0%, #fff9f2 100%)" }}>
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-white flex items-center justify-center shadow-md"><CheckCircle2 className="w-5 h-5" /></div>
                  <div><p className="text-xs font-semibold text-slate-600">Active Accounts</p><h3 className="text-2xl font-extrabold text-[#160738]">{usersList.filter(u => u.status === "Active").length} / {usersList.length}</h3></div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Provision User Form */}
                <div className="lg:col-span-4 bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm">
                  <h3 className="font-extrabold text-base text-[#160738] mb-4 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-[#7c3aed]" />
                    <span>Provision New Account</span>
                  </h3>
                  <form onSubmit={handleAddUser} className="space-y-3.5 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                      <input type="text" required value={newUserName} onChange={(e) => setNewUserName(e.target.value)} placeholder="e.g. Kavya Reddy" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Work Email</label>
                      <input type="email" required pattern="^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$" title="Enter a valid work email in user@company.domain format" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} placeholder="kavya@bgtpeople.com" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Role</label>
                        <select value={newUserRole} onChange={(e) => setNewUserRole(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400">
                          <option value="Employee">Employee</option>
                          <option value="HR">HR Manager</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Department</label>
                        <select value={newUserDept} onChange={(e) => setNewUserDept(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400">
                          <option>Engineering</option>
                          <option>Human Resources</option>
                          <option>Product</option>
                          <option>Executive</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="w-full py-3 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white font-bold shadow-md hover:opacity-95 transition">
                      Create Account
                    </button>
                  </form>
                </div>

                {/* Users Table */}
                <div className="lg:col-span-8 bg-white/95 rounded-2xl border border-purple-100/90 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-extrabold text-base text-[#160738]">Registered Portal Accounts</h3>
                    <div className="flex gap-1.5">
                      {["All", "Admin", "HR", "Employee"].map(r => (
                        <button
                          key={r}
                          onClick={() => setRoleFilter(r)}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition ${roleFilter === r ? "bg-[#7c3aed] text-white" : "bg-purple-50 text-[#7c3aed]"}`}
                        >{r}</button>
                      ))}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-purple-50/70 text-slate-500 border-b border-purple-100">
                        <tr>
                          <th className="py-3 px-4 font-semibold">User</th>
                          <th className="py-3 px-4 font-semibold">Role</th>
                          <th className="py-3 px-4 font-semibold">Department</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                          <th className="py-3 px-4 font-semibold">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredUsers.map(u => (
                          <tr key={u.id} className="hover:bg-purple-50/30">
                            <td className="py-3 px-4">
                              <p className="font-bold text-[#160738]">{u.name} <span className="font-mono text-[10px] text-slate-400">({u.id})</span></p>
                              <p className="text-[11px] text-slate-400">{u.email}</p>
                            </td>
                            <td className="py-3 px-4"><span className="px-2.5 py-0.5 rounded-full bg-[#ede9fe] text-[#7c3aed] font-bold text-[11px]">{u.role}</span></td>
                            <td className="py-3 px-4 text-slate-600">{u.dept}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${u.status === "Active" ? "bg-[#dcfce7] text-[#15803d]" : "bg-[#ffe4e6] text-[#be123c]"}`}>
                                {u.status}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                onClick={() => handleToggleUserStatus(u.id)}
                                className="px-3 py-1 rounded-full bg-slate-100 hover:bg-purple-100 text-[#160738] font-bold text-[11px]"
                              >
                                {u.status === "Active" ? "Suspend" : "Activate"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 3: COMPANY PROFILE                                          */}
          {/* =============================================================== */}
          {activeTab === "company" && (
            <div className="bg-white/95 p-6 sm:p-8 rounded-2xl border border-purple-100/90 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#160738]">Company Profile & Leave Policies</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Configure organization details and annual leave entitlements.</p>
                </div>
                <span className="px-3.5 py-1 rounded-full bg-[#dcfce7] text-[#15803d] text-xs font-bold">Enterprise Verified</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Company Name</label>
                  <input type="text" value={companyInfo.companyName} onChange={(e) => setCompanyInfo({ ...companyInfo, companyName: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Industry</label>
                  <input type="text" value={companyInfo.industry} onChange={(e) => setCompanyInfo({ ...companyInfo, industry: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Website</label>
                  <input type="text" value={companyInfo.website} onChange={(e) => setCompanyInfo({ ...companyInfo, website: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">HQ Address</label>
                  <input type="text" value={companyInfo.address} onChange={(e) => setCompanyInfo({ ...companyInfo, address: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-2xl border border-purple-100 bg-[#f5f2ff]">
                  <label className="text-xs font-bold text-[#7c3aed] block mb-1">Casual Leave Quota (Days/Yr)</label>
                  <input type="number" value={companyInfo.casualLimit} onChange={(e) => setCompanyInfo({ ...companyInfo, casualLimit: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-purple-200 text-sm font-bold text-[#160738]" />
                </div>
                <div className="p-4 rounded-2xl border border-emerald-100 bg-[#ecfdf5]">
                  <label className="text-xs font-bold text-emerald-700 block mb-1">Sick Leave Quota (Days/Yr)</label>
                  <input type="number" value={companyInfo.sickLimit} onChange={(e) => setCompanyInfo({ ...companyInfo, sickLimit: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-sm font-bold text-[#160738]" />
                </div>
                <div className="p-4 rounded-2xl border border-amber-100 bg-[#fff7ed]">
                  <label className="text-xs font-bold text-orange-700 block mb-1">Personal Leave Quota (Days/Yr)</label>
                  <input type="number" value={companyInfo.personalLimit} onChange={(e) => setCompanyInfo({ ...companyInfo, personalLimit: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-amber-200 text-sm font-bold text-[#160738]" />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setToastMessage("Company profile & leave policy saved!");
                    setTimeout(() => setToastMessage(""), 3000);
                  }}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white text-xs font-bold shadow-md hover:opacity-95"
                >
                  Save Company Settings
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 4: DEPARTMENTS & ROLES                                      */}
          {/* =============================================================== */}
          {activeTab === "departments" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { name: "Engineering", lead: "Arjun Menon", count: 166, roleCount: "4 Roles", color: "linear-gradient(135deg, #e2dbff 0%, #f5f2ff 100%)", badge: "bg-[#ede9fe] text-[#7c3aed]" },
                { name: "Product & Design", lead: "Meera Kapoor", count: 146, roleCount: "3 Roles", color: "linear-gradient(135deg, #dceafe 0%, #f5f9ff 100%)", badge: "bg-[#dbeafe] text-[#2563eb]" },
                { name: "Enterprise Sales", lead: "Vikram Malhotra", count: 125, roleCount: "3 Roles", color: "linear-gradient(135deg, #cbf8e1 0%, #f3fef9 100%)", badge: "bg-[#dcfce7] text-[#15803d]" },
                { name: "Marketing & Brand", lead: "Anjali Verma", count: 48, roleCount: "2 Roles", color: "linear-gradient(135deg, #ffe2c2 0%, #fff9f2 100%)", badge: "bg-[#ffedd5] text-[#c2410c]" },
                { name: "Human Resources", lead: "Priya Nair", count: 12, roleCount: "2 Roles", color: "linear-gradient(135deg, #ffd8e8 0%, #fff6fa 100%)", badge: "bg-[#ffe4e6] text-[#be123c]" },
                { name: "Finance & Payroll", lead: "Suresh Iyer", count: 9, roleCount: "2 Roles", color: "linear-gradient(135deg, #e2dbff 0%, #f5f2ff 100%)", badge: "bg-[#ede9fe] text-[#7c3aed]" },
                { name: "Customer Success", lead: "Neha Gupta", count: 8, roleCount: "2 Roles", color: "linear-gradient(135deg, #cbf8e1 0%, #f3fef9 100%)", badge: "bg-[#dcfce7] text-[#15803d]" },
                { name: "Executive & Admin", lead: currentUser.name, count: 14, roleCount: "2 Roles", color: "linear-gradient(135deg, #dceafe 0%, #f5f9ff 100%)", badge: "bg-[#dbeafe] text-[#2563eb]" }
              ].map((d, i) => (
                <div key={i} className="p-5 rounded-2xl border border-purple-100/80 shadow-sm flex flex-col justify-between space-y-3" style={{ background: d.color }}>
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${d.badge}`}>{d.roleCount}</span>
                    <span className="text-xs font-extrabold text-[#160738]">{d.count} Members</span>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-[#160738]">{d.name}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">Head: <strong>{d.lead}</strong></p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 5: ATTENDANCE & LEAVES                                      */}
          {/* =============================================================== */}
          {activeTab === "attendance" && (
            <div className="bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-[#160738]">Organization Leave & Attendance Oversight</h2>
                  <p className="text-xs text-slate-500 mt-0.5">92.7% org-wide attendance today (482 present, 38 on leave).</p>
                </div>
                <button onClick={() => setDashboardTab("overview")} className="text-xs font-bold text-[#7c3aed] hover:underline">← Back to Overview</button>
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
                      <th className="py-3 px-4 font-semibold">Admin Override</th>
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
                        <td className="py-3.5 px-4">{l.days}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${l.status === "Approved" ? "bg-[#dcfce7] text-[#15803d]" : (l.status === "Rejected" ? "bg-[#ffe4e6] text-[#be123c]" : "bg-[#ffedd5] text-[#c2410c]")}`}>{l.status}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          {l.status === "Pending" ? (
                            <div className="flex gap-2">
                              <button onClick={() => { setLeaveRequestsList(items => items.map(it => it.id === l.id ? { ...it, status: "Approved" } : it)); setToastMessage("Leave approved by Admin!"); setTimeout(() => setToastMessage(""), 3000); }} className="px-3 py-1 rounded-full bg-[#dcfce7] text-[#15803d] text-xs font-bold">Approve</button>
                              <button onClick={() => { setLeaveRequestsList(items => items.map(it => it.id === l.id ? { ...it, status: "Rejected" } : it)); setToastMessage("Leave rejected by Admin."); setTimeout(() => setToastMessage(""), 3000); }} className="px-3 py-1 rounded-full bg-[#ffe4e6] text-[#be123c] text-xs font-bold">Reject</button>
                            </div>
                          ) : <span className="text-xs text-slate-400">Finalized</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 6: PAYROLL & BILLING                                        */}
          {/* =============================================================== */}
          {activeTab === "billing" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl p-6 border border-[#d8ccff]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #e2dbff 0%, #f5f2ff 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Current Subscription Plan</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">Enterprise Pro</div>
                  <p className="text-xs text-[#7c3aed] font-bold mt-1">Up to 1,000 Active Seats • Auto-Renew On</p>
                </div>
                <div className="rounded-2xl p-6 border border-[#b4f2d4]/80 shadow-sm" style={{ background: "linear-gradient(135deg, #cbf8e1 0%, #f3fef9 100%)" }}>
                  <span className="text-xs font-semibold text-slate-600">Monthly Company Payroll</span>
                  <div className="text-2xl font-black text-[#160738] mt-1">₹4,12,80,000</div>
                  <p className="text-xs text-[#16a34a] font-semibold mt-1">520 Employees Paid (Nov 30)</p>
                </div>
                <div className="rounded-2xl p-6 text-white shadow-lg flex items-center justify-between" style={{ background: "linear-gradient(135deg, #2e0f69 0%, #6d28d9 100%)" }}>
                  <div>
                    <span className="text-[11px] font-bold text-purple-200 uppercase">Admin Compensation Slip</span>
                    <div className="text-2xl font-black mt-1">{currentUser.salary || "₹1,20,000"}</div>
                  </div>
                  <button
                    onClick={() => {
                      const fn = downloadPayslipPdf(currentUser);
                      setPayslipDownloaded(true);
                      setToastMessage(`Downloaded ${fn}`);
                      setTimeout(() => setPayslipDownloaded(false), 3000);
                      setTimeout(() => setToastMessage(""), 4000);
                    }}
                    className="px-4 py-2 rounded-full bg-white text-[#160738] text-xs font-extrabold shadow flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{payslipDownloaded ? "Downloaded" : "PDF Slip"}</span>
                  </button>
                </div>
              </div>

              <div className="bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-3">
                <h3 className="font-extrabold text-base text-[#160738]">Recent Platform Invoices</h3>
                {[
                  { id: "INV-2026-11", desc: "Enterprise Pro Subscription (Nov 2026)", amount: "₹49,999", date: "Nov 01, 2026" },
                  { id: "INV-2026-10", desc: "Enterprise Pro Subscription (Oct 2026)", amount: "₹49,999", date: "Oct 01, 2026" }
                ].map(inv => (
                  <div key={inv.id} className="p-4 rounded-xl bg-purple-50/40 border border-purple-100 flex items-center justify-between">
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#160738]">{inv.desc}</p>
                      <p className="text-[11px] text-slate-400">{inv.id} • {inv.date} • Paid ({inv.amount})</p>
                    </div>
                    <button
                      onClick={() => {
                        const fn = downloadDocumentPdf(`${inv.id}_Invoice.pdf`, currentUser);
                        setToastMessage(`Downloaded ${fn}`);
                        setTimeout(() => setToastMessage(""), 3500);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#ede9fe] text-[#7c3aed] text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 7: REPORTS & AUDIT LOGS                                     */}
          {/* =============================================================== */}
          {activeTab === "audit" && (
            <div className="bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#160738]">System Audit & Login Trail</h2>
                  <p className="text-xs text-slate-500 mt-0.5">All authentication, payroll, and security events.</p>
                </div>
                <button
                  onClick={() => {
                    const csv = "Event,Actor,Timestamp,Status\nAdmin Login Verified,admin@bgtpeople.com,2 min ago,Success\nPayroll Batch Finalized,Finance Ops,18 min ago,Success\nDatabase Backup Completed,System Cron,1 hour ago,Success";
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "BGT_People_Admin_Audit_Logs.csv";
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    setToastMessage("Audit Logs CSV exported!");
                    setTimeout(() => setToastMessage(""), 3000);
                  }}
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white text-xs font-bold shadow flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export Audit CSV
                </button>
              </div>
              <div className="space-y-2.5">
                {auditLogs.map(log => (
                  <div key={log.id} className="p-4 rounded-xl bg-purple-50/40 border border-purple-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs sm:text-sm font-semibold text-[#160738]">{log.text}</span>
                    </div>
                    <span className="text-xs text-slate-400">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 8: ACCESS & SECURITY                                        */}
          {/* =============================================================== */}
          {activeTab === "security" && (
            <div className="bg-white/95 p-6 sm:p-8 rounded-2xl border border-purple-100/90 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-[#160738]">Access Control & Enterprise Security</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Manage 2FA enforcement, IP rules, and session security.</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#dcfce7] text-[#15803d] text-xs font-bold">0 Threats Detected</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: "enforce2FA", label: "Enforce 2FA for All Admin & HR Logins" },
                  { key: "ipWhitelist", label: "Restrict Admin Portal to Office VPN IP Range" },
                  { key: "autoLockTimeout", label: "Auto-Lock Idle Sessions After 30 Minutes" },
                  { key: "auditTrailEnabled", label: "Record Full GeoIP & Device Login Audit Logs" }
                ].map(item => (
                  <label key={item.key} className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 flex items-center justify-between cursor-pointer">
                    <span className="text-xs sm:text-sm font-bold text-[#160738] pr-3">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={securityPrefs[item.key]}
                      onChange={(e) => setSecurityPrefs({ ...securityPrefs, [item.key]: e.target.checked })}
                      className="w-4 h-4 accent-[#7c3aed]"
                    />
                  </label>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  onClick={() => { setToastMessage("Security policies updated!"); setTimeout(() => setToastMessage(""), 3000); }}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white text-xs font-bold shadow-md"
                >Save Security Policy</button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 9: SUPPORT TICKETS & SYSTEM SETTINGS                        */}
          {/* =============================================================== */}
          {(activeTab === "support" || activeTab === "settings") && (
            <div className="bg-white/95 p-6 rounded-2xl border border-purple-100/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#160738]">
                    {activeTab === "support" ? "Escalated Support Tickets" : "Global System Preferences"}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Managed by {currentUser.name} ({currentUser.email})</p>
                </div>
                <button onClick={() => setDashboardTab("overview")} className="text-xs font-bold text-[#7c3aed] hover:underline">← Back to Overview</button>
              </div>
              <div className="space-y-3">
                {supportTickets.map(t => (
                  <div key={t.id} className="p-4 rounded-xl bg-purple-50/40 border border-purple-100 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#160738]"><span className="font-mono text-[#7c3aed] mr-2">{t.id}</span>{t.subject}</p>
                      {t.details && <p className="text-[11px] text-slate-600 mt-1">{t.details}</p>}
                      <p className="text-[11px] text-slate-400 mt-0.5">{t.reporter} • {t.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${t.status === "Resolved" ? "bg-[#dcfce7] text-[#15803d]" : "bg-[#ffedd5] text-[#c2410c]"}`}>{t.status}</span>
                      {t.status !== "Resolved" && (
                        <button
                          onClick={() => {
                            setSupportTickets(prev => prev.map(x => x.id === t.id ? { ...x, status: "Resolved" } : x));
                            resolveTicketAcrossQueues(t.id);
                            setToastMessage(`${t.id} marked Resolved`);
                            setTimeout(() => setToastMessage(""), 3000);
                          }}
                          className="px-3 py-1 rounded-full bg-[#7c3aed] text-white text-xs font-bold"
                        >Resolve</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* SYSTEM HEALTH MODAL */}
      {showControlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-purple-100 relative">
            <button onClick={() => setShowControlModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><CloseIcon className="w-5 h-5" /></button>
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-[#7c3aed] flex items-center justify-center mb-4"><Sparkles className="w-6 h-6" /></div>
            <h3 className="text-xl font-black text-[#160738]">Enterprise System Health</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              API Gateway, MongoDB Cluster, Socket Realtime Engine, and Payroll Disburser are all operational with 99.98% uptime and zero active security alerts.
            </p>
            <div className="mt-5 flex justify-end">
              <button onClick={() => setShowControlModal(false)} className="px-5 py-2 rounded-full bg-[#7c3aed] text-white text-xs font-bold shadow">Close</button>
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
