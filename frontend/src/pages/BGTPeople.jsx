import React, { useState, useEffect } from "react";
import {
  Sun,
  Moon,
  ArrowRight,
  User,
  Users,
  Calendar,
  Wallet,
  FileCheck2,
  Clock,
  ShieldCheck,
  IndianRupee,
  GitBranch,
  UserPlus,
  Zap,
  Gem,
  Headphones,
  Mail,
  Phone,
  Check,
  Star,
  Download,
  CheckCircle2,
  FileText,
  Briefcase,
  Send,
  Menu,
  Lock,
  LogOut,
  X as CloseIcon
} from "lucide-react";

export default function BGTPeople() {
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("Home");
  const [loginModal, setLoginModal] = useState({ open: false, role: "Employee", notice: "" });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication state
  const [currentUser, setCurrentUser] = useState(null); // null = unauthenticated
  const [pendingFeature, setPendingFeature] = useState(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Feature modals state
  const [featureModal, setFeatureModal] = useState({
    open: false,
    type: "attendance" // 'attendance' | 'payroll' | 'leave' | 'onboarding' | 'workflow'
  });

  // Interactive mock states
  const [isCheckedIn, setIsCheckedIn] = useState(true);
  const [checkInTime, setCheckInTime] = useState("09:15 AM");
  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [leaveDays, setLeaveDays] = useState(1);
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveSubmitted, setLeaveSubmitted] = useState(false);
  const [leaveRequestsList, setLeaveRequestsList] = useState([
    { id: 1, type: "Casual Leave", dates: "Nov 14 - Nov 15", days: "2 days", status: "Approved" },
    { id: 2, type: "Sick Leave", dates: "Oct 28", days: "1 day", status: "Approved" },
    { id: 3, type: "Annual Leave", dates: "Dec 24 - Dec 26", days: "3 days", status: "Pending" }
  ]);
  const [onboardingSteps, setOnboardingSteps] = useState([
    { id: 1, title: "Personal Details & KYC Documentation", done: true },
    { id: 2, title: "Bank Account & Direct Deposit Information", done: true },
    { id: 3, title: "Sign Company Policies & Non-Disclosure Agreement", done: true },
    { id: 4, title: "IT Asset Provisioning & System Access", done: false },
    { id: 5, title: "Team Introduction & Manager 1-on-1", done: false }
  ]);
  const [payslipDownloaded, setPayslipDownloaded] = useState(false);
  const [workflowItems, setWorkflowItems] = useState([
    { id: 1, title: "Travel Reimbursement (₹4,200)", user: "Rahul Verma", date: "Nov 29, 2026", status: "Pending" },
    { id: 2, title: "Annual Leave Request (3 Days)", user: "Sneha Patel", date: "Nov 28, 2026", status: "Pending" },
    { id: 3, title: "New Monitor Equipment Request", user: "Vikram Malhotra", date: "Nov 27, 2026", status: "Approved" }
  ]);

  const handlePunchToggle = () => {
    if (isCheckedIn) {
      setIsCheckedIn(false);
    } else {
      setIsCheckedIn(true);
      const now = new Date();
      setCheckInTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
  };

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    if (!leaveReason.trim()) return;
    const newReq = {
      id: Date.now(),
      type: leaveType,
      dates: `Next Week (${leaveDays} ${leaveDays > 1 ? 'days' : 'day'})`,
      days: `${leaveDays} ${leaveDays > 1 ? 'days' : 'day'}`,
      status: "Pending"
    };
    setLeaveRequestsList([newReq, ...leaveRequestsList]);
    setLeaveSubmitted(true);
    setLeaveReason("");
    setTimeout(() => setLeaveSubmitted(false), 3500);
  };

  const toggleOnboardingStep = (id) => {
    setOnboardingSteps(steps =>
      steps.map(s => s.id === id ? { ...s, done: !s.done } : s)
    );
  };

  const handleWorkflowAction = (id, newStatus) => {
    setWorkflowItems(items =>
      items.map(it => it.id === id ? { ...it, status: newStatus } : it)
    );
  };

  const handleFeatureAccess = (featureId, title, requiredRole = "Employee") => {
    if (!currentUser) {
      setPendingFeature(featureId);
      setLoginModal({
        open: true,
        role: requiredRole,
        notice: `Authentication Required: Please sign in to access ${title}.`
      });
      return;
    }

    if (requiredRole === "HR" && currentUser.role !== "HR") {
      setPendingFeature(featureId);
      setLoginModal({
        open: true,
        role: "HR",
        notice: `${title} requires HR administrator access. Please sign in with an HR account.`
      });
      return;
    }

    setFeatureModal({ open: true, type: featureId });
  };

  const handleLoginSubmit = (e) => {
    if (e) e.preventDefault();
    const role = loginModal.role || "Employee";
    const user = {
      role: role,
      name: role === "HR" ? "Priya Nair" : "Alex Sharma",
      email: loginEmail.trim() || (role === "HR" ? "hr@bgtpeople.com" : "employee@bgtpeople.com")
    };
    setCurrentUser(user);
    setLoginModal({ open: false, role: "Employee", notice: "" });

    if (pendingFeature) {
      setFeatureModal({ open: true, type: pendingFeature });
      setPendingFeature(null);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setFeatureModal({ open: false, type: "attendance" });
    setPendingFeature(null);
  };

  const handleNavClick = (e, targetHref, tabName) => {
    if (e) e.preventDefault();
    setActiveTab(tabName);
    const targetId = targetHref.replace(/^#/, "");
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.pushState(null, "", `#${targetId}`);
    }
  };

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    const path = window.location.pathname.replace(/^\//, "");
    const target = hash || path;
    if (target && ["home", "about", "features", "contact"].includes(target.toLowerCase())) {
      const match = target.toLowerCase();
      const tabName = match.charAt(0).toUpperCase() + match.slice(1);
      setActiveTab(tabName);
      setTimeout(() => {
        const el = document.getElementById(match);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 150);
    }
  }, []);

  // Logo Component
  const Logo = ({ light = false }) => (
    <div className="flex items-center gap-3 cursor-pointer">
      <div className="flex items-center -space-x-1.5 relative">
        <div className="w-5 h-5 rounded-full bg-purple-600 ring-2 ring-white"></div>
        <div className="w-5 h-5 rounded-full bg-cyan-400 ring-2 ring-white"></div>
        <div className="w-5 h-5 rounded-full bg-orange-500 ring-2 ring-white"></div>
      </div>
      <div className="flex items-center text-2xl lg:text-3xl font-black tracking-tight select-none">
        <span className={light ? "text-white" : "text-[#100b37]"}>BGT</span>
        <span className="text-[#8b2cf5] ml-0.5">People</span>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen w-full transition-colors duration-300 ${darkMode ? "bg-slate-950 text-slate-100" : "bg-white text-slate-800"}`}>
      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/95 border-b border-purple-100/70 px-4 sm:px-8 lg:px-14 xl:px-20 py-3.5 transition-colors">
        <div className="w-full max-w-[1760px] mx-auto flex items-center justify-between">
          <Logo />

          <nav className="hidden md:flex items-center gap-2">
            {[
              { name: "Home", href: "#home" },
              { name: "About", href: "#about" },
              { name: "Features", href: "#features" },
              { name: "Contact", href: "#contact" }
            ].map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href, link.name)}
                className={`text-sm lg:text-base font-semibold px-5 py-2 rounded-full transition-all duration-200 cursor-pointer ${
                  activeTab === link.name
                    ? "bg-[#6a15db] text-white shadow-sm shadow-purple-500/30"
                    : "text-slate-700 hover:text-[#6a15db] hover:bg-purple-50/70"
                }`}
              >
                {link.name}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              title="Toggle Theme"
              aria-label="Toggle theme"
              className="w-10 h-10 rounded-full border border-slate-200 hover:border-purple-300 flex items-center justify-center text-slate-600 hover:text-purple-600 hover:bg-purple-50 transition shadow-sm"
            >
              {darkMode ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-slate-700" />}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-purple-50 border border-purple-200 text-xs font-semibold text-purple-900 shadow-sm">
                  <div className={`w-2 h-2 rounded-full ${currentUser.role === 'HR' ? 'bg-emerald-500' : 'bg-purple-600'}`}></div>
                  <span className="truncate max-w-[120px] sm:max-w-none">{currentUser.name}</span>
                  <span className={`text-[10px] uppercase font-black px-1.5 py-0.5 rounded ${currentUser.role === 'HR' ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'}`}>
                    {currentUser.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="w-9 h-9 rounded-full border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition shadow-sm"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setLoginModal({ open: true, role: "Employee", notice: "" })}
                className="group relative inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm lg:text-base font-bold text-white bg-gradient-to-r from-[#8b2cf5] via-[#db2777] to-[#ea580c] hover:opacity-95 shadow-md shadow-orange-500/25 hover:shadow-xl transition-all"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            )}

            {/* Mobile Hamburger Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              title="Toggle Navigation Menu"
              aria-label="Toggle menu"
              className="md:hidden w-10 h-10 rounded-full border border-slate-200 hover:border-purple-300 flex items-center justify-center text-slate-700 hover:text-purple-600 hover:bg-purple-50 transition shadow-sm"
            >
              {mobileMenuOpen ? <CloseIcon className="w-5 h-5 text-purple-700" /> : <Menu className="w-5 h-5 text-slate-800" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer / Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 pb-2 border-t border-purple-100 flex flex-col gap-1.5 animate-in slide-in-from-top-2 duration-200">
            {[
              { name: "Home", href: "#home" },
              { name: "About", href: "#about" },
              { name: "Features", href: "#features" },
              { name: "Contact", href: "#contact" }
            ].map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleNavClick(e, link.href, link.name);
                }}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-between cursor-pointer ${
                  activeTab === link.name
                    ? "bg-[#6a15db] text-white shadow-sm"
                    : "text-slate-700 hover:bg-purple-50 hover:text-[#6a15db]"
                }`}
              >
                <span>{link.name}</span>
                {activeTab === link.name && <Check className="w-4 h-4 stroke-[3]" />}
              </a>
            ))}

            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-slate-500">Quick Portal:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setLoginModal({ open: true, role: "Employee" });
                  }}
                  className="px-3 py-1 rounded-lg bg-purple-100 text-purple-700 text-xs font-bold hover:bg-purple-200 transition"
                >
                  Employee
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setLoginModal({ open: true, role: "HR" });
                  }}
                  className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold hover:bg-emerald-200 transition"
                >
                  HR
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section id="home" className="relative overflow-hidden pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-20 px-4 sm:px-8 lg:px-14 xl:px-20 flex items-center scroll-mt-20">
        <div className="absolute top-10 left-1/4 w-[450px] h-[450px] bg-purple-100/50 rounded-full blur-3xl pointer-events-none -z-10"></div>
        <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-pink-100/40 rounded-full blur-3xl pointer-events-none -z-10"></div>

        <div className="w-full max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center justify-between">
          <div className="lg:col-span-7 flex flex-col items-start pr-0 lg:pr-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#f3e8ff] border border-purple-200/80 text-[#7c3aed] text-xs sm:text-sm font-semibold mb-5 shadow-sm">
              <span className="flex items-center justify-center w-4 h-4 rounded-full bg-purple-200 text-purple-700">
                <Star className="w-2.5 h-2.5 fill-purple-700" />
              </span>
              <span>Empowering Your Workforce</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#110b37] tracking-tight leading-[1.15]">
              Welcome to <br />
              <span className="text-[#110b37]">BGT</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ea384d] via-[#f97316] to-[#f59e0b] font-black">
                People
              </span>
            </h1>

            <p className="mt-4 sm:mt-5 text-base sm:text-lg text-slate-500 max-w-lg font-normal leading-relaxed">
              Empower your workforce by managing employees, attendance, payroll, and everything you need in one place.
            </p>

            <div className="mt-7 sm:mt-8 flex items-center">
              <button
                onClick={() => setLoginModal({ open: true, role: "Employee", notice: "" })}
                className="group inline-flex items-center gap-2.5 px-8 py-3 rounded-full text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#6b16dd] to-[#8022ea] hover:from-[#5b0ec5] hover:to-[#7119da] shadow-lg shadow-purple-500/25 hover:shadow-xl transition-all"
              >
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-white" />
                </div>
                <span>Login</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center lg:justify-end items-center">
            <div className="relative w-full max-w-[380px] sm:max-w-[440px] lg:max-w-[480px]">
              <img
                src="/assets/hero_clean.png"
                alt="BGT People Professional"
                className="w-full h-auto object-contain select-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: CHOOSE YOUR LOGIN */}
      <section className="py-12 sm:py-16 px-4 sm:px-8 lg:px-14 xl:px-20">
        <div className="w-full max-w-[1760px] mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <div className="h-0.5 w-16 sm:w-36 lg:w-48 bg-purple-300"></div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#110b37] tracking-tight">
                Choose Your Login
              </h2>
              <div className="h-0.5 w-16 sm:w-36 lg:w-48 bg-purple-300"></div>
            </div>
            <p className="text-sm sm:text-base text-slate-500 mt-2 font-medium">
              Login as first employee to continue
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* CARD 1: Login as Employee */}
            <div className="group relative bg-[#faf7ff] border border-purple-100 rounded-3xl p-7 sm:p-10 shadow-sm hover:shadow-xl transition-all duration-300 flex items-center justify-between overflow-hidden">
              <div className="flex-1 pr-4 z-10">
                <div className="w-12 h-12 rounded-full bg-[#7c3aed] flex items-center justify-center text-white shadow-md mb-4">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#110b37]">
                  Login as Employee
                </h3>
                <p className="text-sm sm:text-base text-slate-500 mt-2 leading-relaxed max-w-md">
                  Access your profile, view attendance, and manage your work with ease.
                </p>
                <button
                  onClick={() => setLoginModal({ open: true, role: "Employee" })}
                  className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#ec4899] hover:opacity-95 shadow-md shadow-pink-500/20 transition"
                >
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="relative w-32 h-32 sm:w-44 sm:h-44 lg:w-52 lg:h-52 flex-shrink-0 flex items-center justify-center">
                <div className="absolute inset-0 bg-purple-100/70 rounded-3xl transform rotate-3"></div>
                <img
                  src="/assets/calendar_illustration.png"
                  alt="Calendar Attendance"
                  className="w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44 object-contain relative z-10 drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>

            {/* CARD 2: Login as HR */}
            <div className="group relative bg-[#f2fdf7] border border-emerald-100 rounded-3xl p-7 sm:p-10 shadow-sm hover:shadow-xl transition-all duration-300 flex items-center justify-between overflow-hidden">
              <div className="flex-1 pr-4 z-10">
                <div className="w-12 h-12 rounded-full bg-[#10b981] flex items-center justify-center text-white shadow-md mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#110b37]">
                  Login as HR
                </h3>
                <p className="text-sm sm:text-base text-slate-500 mt-2 leading-relaxed max-w-md">
                  Manage employees, approve leaves, track attendance, and run reports seamlessly.
                </p>
                <button
                  onClick={() => setLoginModal({ open: true, role: "HR" })}
                  className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#10b981] to-[#059669] hover:opacity-95 shadow-md shadow-emerald-500/20 transition"
                >
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="relative w-32 h-32 sm:w-44 sm:h-44 lg:w-52 lg:h-52 flex-shrink-0 flex items-center justify-center">
                <div className="absolute inset-0 bg-emerald-100/70 rounded-3xl transform -rotate-3"></div>
                <img
                  src="/assets/hr_illustration.png"
                  alt="HR Team Management"
                  className="w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44 object-contain relative z-10 drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK FEATURE PILLS STRIP - INTERACTIVE ON CLICK */}
      <section className="py-6 px-4 sm:px-8 lg:px-14 xl:px-20">
        <div className="w-full max-w-[1760px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            {
              id: "attendance",
              title: "Attendance Tracker",
              icon: Calendar,
              bg: "bg-purple-100 text-purple-600",
              border: "border-purple-200/80 hover:border-purple-500",
              color: "text-purple-600"
            },
            {
              id: "payroll",
              title: "Payroll System",
              icon: Wallet,
              bg: "bg-amber-100 text-amber-600",
              border: "border-amber-200/80 hover:border-amber-500",
              color: "text-amber-600"
            },
            {
              id: "leave",
              title: "Leave Requests",
              icon: FileCheck2,
              bg: "bg-emerald-100 text-emerald-600",
              border: "border-emerald-200/80 hover:border-emerald-500",
              color: "text-emerald-600"
            },
            {
              id: "onboarding",
              title: "Employee Onboarding",
              icon: Users,
              bg: "bg-pink-100 text-pink-600",
              border: "border-pink-200/80 hover:border-pink-500",
              color: "text-pink-600"
            }
          ].map((pill) => {
            const Icon = pill.icon;
            return (
              <div
                key={pill.id}
                role="button"
                tabIndex={0}
                onClick={() => handleFeatureAccess(pill.id, pill.title, pill.id === 'onboarding' ? 'HR' : 'Employee')}
                onKeyDown={(e) => { if (e.key === 'Enter') handleFeatureAccess(pill.id, pill.title, pill.id === 'onboarding' ? 'HR' : 'Employee'); }}
                className={`group flex items-center justify-between p-4 sm:p-5 bg-white border ${pill.border} rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 cursor-pointer select-none`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-10 h-10 rounded-xl ${pill.bg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm sm:text-base font-bold text-slate-800 truncate">
                    {pill.title}
                  </span>
                </div>
                <div className={`w-8 h-8 rounded-full bg-slate-50 group-hover:bg-purple-100 flex items-center justify-center flex-shrink-0 ml-2 transition-colors`}>
                  <ArrowRight className={`w-4 h-4 ${pill.color} group-hover:translate-x-1 transition-transform`} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: OUR CORE FUNCTIONALITIES */}
      <section id="features" className="py-14 sm:py-20 px-4 sm:px-8 lg:px-14 xl:px-20 scroll-mt-20">
        <div className="w-full max-w-[1760px] mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <div className="h-0.5 w-16 sm:w-36 lg:w-48 bg-purple-300"></div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#110b37] tracking-tight">
                Our Core Functionalities
              </h2>
              <div className="h-0.5 w-16 sm:w-36 lg:w-48 bg-purple-300"></div>
            </div>
            <p className="text-sm sm:text-base text-slate-500 mt-2 font-medium">
              Everything you need to manage your workforce efficiently and seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {[
              {
                id: "attendance",
                title: "Smart Check In/Check Out",
                desc: "Track employee attendance with accuracy and ease.",
                icon: Check,
                iconBg: "bg-[#7c3aed]",
                iconColor: "text-white"
              },
              {
                id: "attendance",
                title: "Real-Time Attendance",
                desc: "Monitor attendance in real-time across locations.",
                icon: Clock,
                iconBg: "bg-[#f97316]",
                iconColor: "text-white"
              },
              {
                id: "leave",
                title: "Leave Requests & Approvals",
                desc: "Manage leave requests and approvals with a workflow.",
                icon: ShieldCheck,
                iconBg: "bg-[#10b981]",
                iconColor: "text-white"
              },
              {
                id: "payroll",
                title: "Payroll Automation",
                desc: "Automate payroll processes and reduce manual work.",
                icon: IndianRupee,
                iconBg: "bg-[#ec4899]",
                iconColor: "text-white"
              },
              {
                id: "workflow",
                title: "Approval Workflows",
                desc: "Streamline approvals for leaves, claims, and more.",
                icon: GitBranch,
                iconBg: "bg-[#2563eb]",
                iconColor: "text-white"
              },
              {
                id: "onboarding",
                title: "Smart Onboarding",
                desc: "Onboard new employees quickly and efficiently.",
                icon: UserPlus,
                iconBg: "bg-[#8b2cf5]",
                iconColor: "text-white"
              }
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <div
                  key={i}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleFeatureAccess(card.id, card.title, (card.id === 'workflow' || card.id === 'onboarding') ? 'HR' : 'Employee')}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleFeatureAccess(card.id, card.title, (card.id === 'workflow' || card.id === 'onboarding') ? 'HR' : 'Employee'); }}
                  className="group bg-white border border-slate-100 hover:border-purple-300 rounded-2xl p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all duration-200 flex items-center justify-between cursor-pointer select-none hover:-translate-y-0.5 active:scale-[0.99]"
                >
                  <div className="flex items-start gap-4 pr-3">
                    <div className={`w-11 h-11 rounded-full ${card.iconBg} ${card.iconColor} flex items-center justify-center flex-shrink-0 mt-0.5 shadow-md group-hover:scale-110 transition-transform`}>
                      <Icon className="w-5 h-5 stroke-[2.5]" />
                    </div>
                    <div>
                      <h4 className="text-base sm:text-lg font-bold text-[#110b37] leading-snug">
                        {card.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-purple-50 group-hover:bg-[#8b2cf5] text-purple-600 group-hover:text-white flex items-center justify-center transition-colors flex-shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: ABOUT / WHY CHOOSE BGTPEOPLE */}
      <section id="about" className="py-14 sm:py-18 px-4 sm:px-8 lg:px-14 xl:px-20 scroll-mt-20">
        <div className="w-full max-w-[1760px] mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            <div className="flex items-center justify-center gap-4 sm:gap-6">
              <div className="h-0.5 w-16 sm:w-36 lg:w-48 bg-purple-300"></div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#110b37] tracking-tight">
                Why Choose <span className="text-[#8b2cf5]">BGT</span><span className="text-[#ea580c]">People?</span>
              </h2>
              <div className="h-0.5 w-16 sm:w-36 lg:w-48 bg-purple-300"></div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 divide-y sm:divide-y-0 lg:divide-x divide-slate-200">
            {[
              {
                title: "Advanced & Secure",
                desc: "Your data is always safe with enterprise-grade security.",
                icon: ShieldCheck,
                color: "bg-[#2563eb]"
              },
              {
                title: "Fast & Reliable",
                desc: "Experience blazing-fast performance and uptime.",
                icon: Zap,
                color: "bg-[#f59e0b]"
              },
              {
                title: "Easy to Use",
                desc: "A simple and intuitive interface for everyone.",
                icon: Gem,
                color: "bg-[#10b981]"
              },
              {
                title: "Dedicated Support",
                desc: "Get help whenever you need it, from our expert team.",
                icon: Headphones,
                color: "bg-[#f43f5e]"
              }
            ].map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <div key={i} className="flex flex-col items-center text-center px-6 pt-4 lg:pt-0">
                  <div className={`w-14 h-14 rounded-full ${pillar.color} text-white flex items-center justify-center shadow-lg mb-4`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-[#110b37]">
                    {pillar.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed max-w-[240px]">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="contact" className="relative mt-20 text-white overflow-hidden">
        <div className="relative w-full">
          <svg
            className="w-full h-16 sm:h-24 lg:h-32 block"
            viewBox="0 0 1440 120"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0,40 C320,110 520,0 800,40 C1100,80 1280,10 1440,60"
              stroke="url(#wave-gradient)"
              strokeWidth="5"
              fill="none"
            />
            <path
              d="M0,45 C320,115 520,5 800,45 C1100,85 1280,15 1440,65 L1440,120 L0,120 Z"
              fill="#10062b"
            />
            <defs>
              <linearGradient id="wave-gradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#8b2cf5" />
                <stop offset="60%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="bg-[#10062b] px-4 sm:px-8 lg:px-14 xl:px-20 pt-6 pb-12">
          <div className="w-full max-w-[1760px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-12">
              <div className="md:col-span-4">
                <Logo light={true} />
                <p className="text-slate-400 text-sm sm:text-base mt-3 font-medium">
                  Building a Smarter Workplace
                </p>
              </div>

              <div className="md:col-span-2">
                <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white mb-4">
                  Quick Links
                </h5>
                <ul className="space-y-2.5 text-sm sm:text-base text-slate-300">
                  <li><a href="#home" onClick={(e) => handleNavClick(e, "#home", "Home")} className="hover:text-purple-400 transition cursor-pointer">Home</a></li>
                  <li><a href="#about" onClick={(e) => handleNavClick(e, "#about", "About")} className="hover:text-purple-400 transition cursor-pointer">About</a></li>
                  <li><a href="#features" onClick={(e) => handleNavClick(e, "#features", "Features")} className="hover:text-purple-400 transition cursor-pointer">Features</a></li>
                  <li><a href="#contact" onClick={(e) => handleNavClick(e, "#contact", "Contact")} className="hover:text-purple-400 transition cursor-pointer">Contact</a></li>
                </ul>
              </div>

              <div className="md:col-span-3">
                <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white mb-4">
                  Stay Connected
                </h5>
                <div className="flex items-center gap-3">
                  <a
                    href="#linkedin"
                    aria-label="LinkedIn"
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64c-.9 0-1.63.73-1.63 1.63 0 .9.73 1.63 1.63 1.63.9 0 1.63-.73 1.63-1.63 0-.9-.73-1.63-1.63-1.63Z" />
                    </svg>
                  </a>
                  <a
                    href="#twitter"
                    aria-label="Twitter / X"
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href="#youtube"
                    aria-label="YouTube"
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>
                  <a
                    href="mailto:support@bgtpeople.com"
                    aria-label="Email"
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="md:col-span-3">
                <h5 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white mb-4">
                  Contact Us
                </h5>
                <div className="space-y-3 text-sm sm:text-base text-slate-300">
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-purple-400" />
                    <span>support@bgtpeople.com</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-purple-400" />
                    <span>+91 98765 43210</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 text-center text-xs sm:text-sm text-slate-400">
              © 2026 BGTPeople. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* ============================================================ */}
      {/* INTERACTIVE FEATURE MODALS */}
      {/* ============================================================ */}
      {featureModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative border border-purple-100 max-h-[92vh] overflow-y-auto">
            {/* Modal Close Button */}
            <button
              onClick={() => setFeatureModal({ open: false, type: "attendance" })}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition"
            >
              <CloseIcon className="w-4 h-4" />
            </button>

            {/* 1. ATTENDANCE TRACKER MODAL */}
            {featureModal.type === "attendance" && (
              <div>
                <div className="flex items-center gap-3.5 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-purple-100 text-[#7c3aed] flex items-center justify-center shadow-sm">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#110b37]">Attendance Tracker</h3>
                    <p className="text-xs sm:text-sm text-slate-500">Live attendance monitoring and punch management</p>
                  </div>
                </div>

                {/* Live punch status card */}
                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${isCheckedIn ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`}></span>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {isCheckedIn ? "Currently Clocked In" : "Currently Clocked Out"}
                      </span>
                    </div>
                    <div className="text-2xl font-black text-[#110b37] mt-1">
                      {isCheckedIn ? `In at ${checkInTime}` : "Off Duty"}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">Shift: General (09:00 AM - 06:00 PM)</p>
                  </div>

                  <button
                    onClick={handlePunchToggle}
                    className={`px-6 py-2.5 rounded-xl font-bold text-sm text-white shadow-md transition-all ${
                      isCheckedIn
                        ? "bg-rose-600 hover:bg-rose-700 shadow-rose-500/25"
                        : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/25"
                    }`}
                  >
                    {isCheckedIn ? "Clock Out Now" : "Clock In Now"}
                  </button>
                </div>

                {/* Monthly Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                  <div className="bg-slate-50 rounded-xl p-3 text-center border border-slate-100">
                    <span className="text-xs text-slate-500">Working Days</span>
                    <p className="text-lg font-bold text-[#110b37]">22 / 24</p>
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-3 text-center border border-emerald-100">
                    <span className="text-xs text-emerald-700">Present</span>
                    <p className="text-lg font-bold text-emerald-700">21 Days</p>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-3 text-center border border-amber-100">
                    <span className="text-xs text-amber-700">On-Time Rate</span>
                    <p className="text-lg font-bold text-amber-700">96.5%</p>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-3 text-center border border-purple-100">
                    <span className="text-xs text-purple-700">Overtime</span>
                    <p className="text-lg font-bold text-purple-700">8.2 hrs</p>
                  </div>
                </div>

                {/* Recent punch history */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Recent Log Activity</h4>
                  <div className="space-y-2">
                    {[
                      { date: "Today (Nov 30)", in: checkInTime, out: isCheckedIn ? "Active" : "06:00 PM", status: "On Time" },
                      { date: "Friday (Nov 27)", in: "09:05 AM", out: "06:12 PM", status: "Present" },
                      { date: "Thursday (Nov 26)", in: "08:58 AM", out: "06:00 PM", status: "On Time" }
                    ].map((row, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 text-xs">
                        <span className="font-semibold text-slate-700">{row.date}</span>
                        <div className="text-slate-500">In: {row.in} • Out: {row.out}</div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">{row.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    onClick={() => { setFeatureModal({ open: false, type: "attendance" }); setLoginModal({ open: true, role: "Employee" }); }}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md transition"
                  >
                    Open Full Attendance Dashboard →
                  </button>
                </div>
              </div>
            )}

            {/* 2. PAYROLL SYSTEM MODAL */}
            {featureModal.type === "payroll" && (
              <div>
                <div className="flex items-center gap-3.5 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shadow-sm">
                    <Wallet className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#110b37]">Payroll & Compensation</h3>
                    <p className="text-xs sm:text-sm text-slate-500">View latest salary disbursement, deductions and tax slip</p>
                  </div>
                </div>

                {/* Salary summary banner */}
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-700">November 2026 Salary</span>
                    <div className="text-3xl font-black text-[#110b37] mt-1 flex items-center">
                      <IndianRupee className="w-6 h-6" /> 85,500
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 mt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Disbursed to HDFC Bank (••• 4092)
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setPayslipDownloaded(true);
                      setTimeout(() => setPayslipDownloaded(false), 3000);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md shadow-amber-500/25 transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>{payslipDownloaded ? "Downloaded!" : "Download Payslip PDF"}</span>
                  </button>
                </div>

                {/* Breakdown table */}
                <div className="border border-slate-200 rounded-2xl overflow-hidden mb-6">
                  <div className="bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-600 border-b border-slate-200 flex justify-between">
                    <span>Component</span>
                    <span>Amount</span>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                    <div className="px-4 py-2.5 flex justify-between">
                      <span className="text-slate-600">Basic Salary</span>
                      <span className="font-semibold text-slate-800">₹ 48,000</span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between">
                      <span className="text-slate-600">House Rent Allowance (HRA)</span>
                      <span className="font-semibold text-slate-800">₹ 20,000</span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between">
                      <span className="text-slate-600">Special Allowance</span>
                      <span className="font-semibold text-slate-800">₹ 15,000</span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between">
                      <span className="text-slate-600">Performance Incentive</span>
                      <span className="font-semibold text-emerald-600">+ ₹ 5,000</span>
                    </div>
                    <div className="px-4 py-2.5 flex justify-between bg-rose-50/40">
                      <span className="text-rose-600">PF & Tax Deductions</span>
                      <span className="font-semibold text-rose-600">- ₹ 2,500</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => { setFeatureModal({ open: false, type: "payroll" }); setLoginModal({ open: true, role: "Employee" }); }}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-md transition"
                  >
                    Login for Tax & Claims Portal →
                  </button>
                </div>
              </div>
            )}

            {/* 3. LEAVE REQUESTS MODAL */}
            {featureModal.type === "leave" && (
              <div>
                <div className="flex items-center gap-3.5 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
                    <FileCheck2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#110b37]">Leave Requests & Balance</h3>
                    <p className="text-xs sm:text-sm text-slate-500">Apply for time off and track your application status</p>
                  </div>
                </div>

                {/* Leave balances */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl p-3.5 text-center">
                    <span className="text-xs font-semibold text-emerald-800">Casual Leave</span>
                    <p className="text-2xl font-black text-emerald-700 mt-1">4 <span className="text-xs font-normal text-slate-500">/ 12</span></p>
                  </div>
                  <div className="bg-purple-50 border border-purple-200/80 rounded-2xl p-3.5 text-center">
                    <span className="text-xs font-semibold text-purple-800">Sick Leave</span>
                    <p className="text-2xl font-black text-purple-700 mt-1">6 <span className="text-xs font-normal text-slate-500">/ 10</span></p>
                  </div>
                  <div className="bg-blue-50 border border-blue-200/80 rounded-2xl p-3.5 text-center">
                    <span className="text-xs font-semibold text-blue-800">Paid Time Off</span>
                    <p className="text-2xl font-black text-blue-700 mt-1">12 <span className="text-xs font-normal text-slate-500">/ 18</span></p>
                  </div>
                </div>

                {/* Apply form */}
                <form onSubmit={handleLeaveSubmit} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 mb-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">Apply For New Leave</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Leave Type</label>
                      <select
                        value={leaveType}
                        onChange={(e) => setLeaveType(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-400 bg-white"
                      >
                        <option>Casual Leave</option>
                        <option>Sick Leave</option>
                        <option>Paid Time Off (Annual)</option>
                        <option>Compensatory Off</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Number of Days</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={leaveDays}
                        onChange={(e) => setLeaveDays(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-400 bg-white"
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Reason / Notes</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Family function / doctor visit"
                      value={leaveReason}
                      onChange={(e) => setLeaveReason(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-400 bg-white"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    {leaveSubmitted && (
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Request submitted successfully!
                      </span>
                    )}
                    <button
                      type="submit"
                      className="ml-auto inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Request</span>
                    </button>
                  </div>
                </form>

                {/* History list */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Request History</h4>
                  <div className="space-y-2">
                    {leaveRequestsList.map((req) => (
                      <div key={req.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 text-xs">
                        <div>
                          <span className="font-bold text-slate-800">{req.type}</span>
                          <span className="text-slate-500 ml-2">({req.dates})</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                          req.status === "Approved" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. EMPLOYEE ONBOARDING MODAL */}
            {featureModal.type === "onboarding" && (
              <div>
                <div className="flex items-center gap-3.5 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center shadow-sm">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#110b37]">Employee Onboarding Pipeline</h3>
                    <p className="text-xs sm:text-sm text-slate-500">Track and manage digital onboarding checkpoints</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200/80 rounded-2xl p-5 mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-pink-700">Candidate: Vikram Sharma (UI Engineer)</span>
                    <span className="text-xs font-black text-purple-700">
                      {Math.round((onboardingSteps.filter(s => s.done).length / onboardingSteps.length) * 100)}% Completed
                    </span>
                  </div>
                  <div className="w-full h-3 bg-pink-200/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-pink-500 to-purple-600 rounded-full transition-all duration-300"
                      style={{ width: `${(onboardingSteps.filter(s => s.done).length / onboardingSteps.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Checklist */}
                <div className="space-y-3 mb-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Onboarding Checklist</h4>
                  {onboardingSteps.map((step) => (
                    <div
                      key={step.id}
                      onClick={() => toggleOnboardingStep(step.id)}
                      className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition select-none ${
                        step.done ? "bg-emerald-50/50 border-emerald-200" : "bg-white border-slate-200 hover:border-pink-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                          step.done ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 bg-white"
                        }`}>
                          {step.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <span className={`text-xs sm:text-sm font-semibold ${step.done ? "line-through text-slate-400" : "text-slate-800"}`}>
                          {step.title}
                        </span>
                      </div>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        step.done ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}>
                        {step.done ? "Completed" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">Click any task above to toggle completion</span>
                  <button
                    onClick={() => { setFeatureModal({ open: false, type: "onboarding" }); setLoginModal({ open: true, role: "HR" }); }}
                    className="px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md transition"
                  >
                    Open HR Onboarding Center →
                  </button>
                </div>
              </div>
            )}

            {/* 5. APPROVAL WORKFLOWS MODAL */}
            {featureModal.type === "workflow" && (
              <div>
                <div className="flex items-center gap-3.5 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
                    <GitBranch className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-[#110b37]">Approval Workflows</h3>
                    <p className="text-xs sm:text-sm text-slate-500">Multi-tier approval queue for manager and department leads</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Approvals Queue</h4>
                  {workflowItems.map((item) => (
                    <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-[#110b37]">{item.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">Submitted by <span className="font-semibold text-slate-700">{item.user}</span> on {item.date}</div>
                      </div>

                      {item.status === "Pending" ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleWorkflowAction(item.id, "Rejected")}
                            className="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-bold transition"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleWorkflowAction(item.id, "Approved")}
                            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
                          >
                            Approve
                          </button>
                        </div>
                      ) : (
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          item.status === "Approved" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                        }`}>
                          {item.status}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => { setFeatureModal({ open: false, type: "workflow" }); setLoginModal({ open: true, role: "HR" }); }}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition"
                  >
                    Open HR Workflow Settings →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* LOGIN MODAL */}
      {loginModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative border border-purple-100">
            <button
              onClick={() => setLoginModal({ open: false, role: "Employee", notice: "" })}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition"
            >
              <CloseIcon className="w-5 h-5" />
            </button>

            {/* Role Switcher Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => setLoginModal(prev => ({ ...prev, role: "Employee" }))}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
                  loginModal.role === "Employee" ? "bg-white text-[#7c3aed] shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Employee Portal
              </button>
              <button
                type="button"
                onClick={() => setLoginModal(prev => ({ ...prev, role: "HR" }))}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
                  loginModal.role === "HR" ? "bg-white text-[#10b981] shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                HR Administrator
              </button>
            </div>

            {/* Notice / Lock banner if triggered by clicking protected feature */}
            {loginModal.notice && (
              <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200/80 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900 leading-relaxed shadow-sm">
                <Lock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Sign In Required</span>
                  <span>{loginModal.notice}</span>
                </div>
              </div>
            )}

            <div className="text-center mb-6">
              <div className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center text-white mb-3 shadow-md ${
                loginModal.role === "HR" ? "bg-[#10b981]" : "bg-[#7c3aed]"
              }`}>
                {loginModal.role === "HR" ? <Users className="w-7 h-7" /> : <User className="w-7 h-7" />}
              </div>
              <h3 className="text-2xl font-bold text-[#110b37]">
                Login as {loginModal.role}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Enter your credentials to access your protected {loginModal.role.toLowerCase()} dashboard.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={`${loginModal.role.toLowerCase()}@bgtpeople.com`}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm"
                />
              </div>

              {/* Demo auto-fill shortcut */}
              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail(loginModal.role === "HR" ? "hr@bgtpeople.com" : "employee@bgtpeople.com");
                    setLoginPassword("password123");
                  }}
                  className="text-purple-600 hover:text-purple-800 font-semibold underline"
                >
                  Quick Fill Demo Credentials
                </button>
                <a href="#forgot" className="text-slate-500 hover:underline">Forgot password?</a>
              </div>

              <button
                type="submit"
                className={`w-full py-3 rounded-xl text-white font-bold text-sm shadow-md transition ${
                  loginModal.role === "HR"
                    ? "bg-[#10b981] hover:bg-[#059669]"
                    : "bg-[#7c3aed] hover:bg-[#6b16dd]"
                }`}
              >
                Sign In to {loginModal.role} Portal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
