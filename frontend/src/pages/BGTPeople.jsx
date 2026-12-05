import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import EmployeeDashboard from "../components/EmployeeDashboard";
import HRDashboard from "../components/HRDashboard";
import AdminDashboard from "../components/AdminDashboard";
import { downloadPayslipPdf } from "../utils/generatePayslipPdf";
import {
  STORAGE_KEYS,
  getDefaultAdminUsers,
  DEFAULT_HR_EMPLOYEES,
  DEFAULT_LEAVE_REQUESTS,
  readStoredJson,
  usePersistedState,
  isValidWorkEmail,
} from "../utils/storage";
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
  LayoutDashboard,
  Building2,
  MapPin,
  Bell,
  ChevronRight,
  Search,
  Filter,
  CalendarDays,
  ExternalLink,
  X as CloseIcon
} from "lucide-react";

const STORAGE_USER_KEY = "bgt_current_user";

const ROLE_BASE_PATHS = {
  Employee: "employee",
  HR: "hr",
  Admin: "admin",
};

const ROLE_TABS = {
  Employee: ["overview", "attendance", "leaves", "payroll", "performance", "profile", "documents", "helpdesk", "reports"],
  HR: ["overview", "employees", "recruitment", "departments", "org", "attendance", "leaves", "payroll", "reports", "performance", "settings", "help"],
  Admin: ["overview", "users", "company", "departments", "attendance", "billing", "audit", "security", "support", "settings"],
};

const getRoleBasePath = (role) => ROLE_BASE_PATHS[role] || "employee";

const tabToSlug = (tab) => (!tab || tab === "overview" ? "dashboard" : tab);

const slugToTab = (role, slug) => {
  if (!slug || slug === "dashboard" || slug === "overview") return "overview";
  const allowed = ROLE_TABS[role] || [];
  return allowed.includes(slug) ? slug : "overview";
};

export default function BGTPeople({ initialView = "website" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState("Home");
  const [loginModal, setLoginModal] = useState({ open: false, role: "Employee", notice: "" });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Full-page view mode: "website" | "dashboard"
  const [viewMode, setViewMode] = useState(initialView);
  const [dashboardTab, setDashboardTab] = useState("overview"); // "overview" | "attendance" | "payroll" | "leaves" | "team"
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchEmployeeQuery, setSearchEmployeeQuery] = useState("");

  // Authentication state (persisted in localStorage so deep-link URLs keep the active session)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [pendingFeature, setPendingFeature] = useState(null);
  const [pendingRoute, setPendingRoute] = useState(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const isLoggingOutRef = useRef(false);

  const navigateToTab = (tab, targetRole = currentUser?.role) => {
    const resolvedTab = tab || "overview";
    setDashboardTab(resolvedTab);
    if (targetRole) {
      const targetPath = `/${getRoleBasePath(targetRole)}/${tabToSlug(resolvedTab)}`;
      if (location.pathname.toLowerCase() !== targetPath) {
        navigate(targetPath);
      }
    }
  };

  const handleSetViewMode = (mode, targetTab = dashboardTab) => {
    setViewMode(mode);
    if (mode === "website") {
      if (location.pathname !== "/") {
        navigate("/");
      }
      return;
    }
    if (mode === "dashboard" && currentUser) {
      navigateToTab(targetTab, currentUser.role);
    }
  };

  const openLogin = (role = "Employee", notice = "", updateUrl = true) => {
    setLoginModal({ open: true, role, notice });
    setLoginEmail("");
    setLoginPassword("");
    setLoginFeedback("");
    if (updateUrl) {
      const loginPath = `/login/${getRoleBasePath(role)}`;
      if (location.pathname.toLowerCase() !== loginPath) {
        navigate(loginPath);
      }
    }
  };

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
  const [leaveRequestsList, setLeaveRequestsList] = usePersistedState(
    STORAGE_KEYS.LEAVE_REQUESTS,
    DEFAULT_LEAVE_REQUESTS
  );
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
      employeeName: currentUser?.name || "Employee",
      employeeId: currentUser?.id || "EMP001",
      employeeEmail: currentUser?.email || "",
      department: currentUser?.dept || "Engineering",
      type: leaveType,
      dates: `Next Week (${leaveDays} ${leaveDays > 1 ? 'days' : 'day'})`,
      days: `${leaveDays} ${leaveDays > 1 ? 'days' : 'day'}`,
      reason: leaveReason.trim(),
      submittedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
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
    const resolveTargetTab = (role) => (
      featureId === "attendance" ? "attendance"
        : featureId === "payroll" ? (role === "Admin" ? "billing" : "payroll")
        : featureId === "leave" ? (role === "Admin" ? "attendance" : "leaves")
        : featureId === "onboarding" ? (role === "HR" ? "recruitment" : (role === "Admin" ? "users" : "documents"))
        : "overview"
    );

    if (!currentUser) {
      const targetTab = resolveTargetTab(requiredRole);
      setPendingFeature(featureId);
      setPendingRoute({
        role: requiredRole,
        tab: targetTab,
        path: `/${getRoleBasePath(requiredRole)}/${tabToSlug(targetTab)}`,
      });
      openLogin(requiredRole, `Authentication Required: Please sign in to access ${title}.`);
      return;
    }

    if (requiredRole === "HR" && currentUser.role !== "HR") {
      const targetTab = resolveTargetTab("HR");
      setPendingFeature(featureId);
      setPendingRoute({
        role: "HR",
        tab: targetTab,
        path: `/hr/${tabToSlug(targetTab)}`,
      });
      openLogin("HR", `${title} requires HR administrator access. Please sign in with an HR account.`);
      return;
    }

    const targetTab = resolveTargetTab(currentUser.role);
    navigateToTab(targetTab, currentUser.role);
    setViewMode("dashboard");
  };

  const findRegisteredAccount = (input, targetRole = "Employee") => {
    const clean = (input || "").trim().toLowerCase();
    if (!clean) return null;

    const savedUsers = readStoredJson(STORAGE_KEYS.ADMIN_USERS, getDefaultAdminUsers());
    const savedEmps = readStoredJson(STORAGE_KEYS.HR_EMPLOYEES, DEFAULT_HR_EMPLOYEES);

    const matchByLookup = (u) =>
      u.email?.toLowerCase() === clean || u.id?.toLowerCase() === clean;

    const adminMatch = savedUsers.find(matchByLookup);
    const hrMatch = savedEmps.find(matchByLookup);

    if (targetRole === "Employee") {
      // Employee portal login is strictly limited to employees added by HR or Admin
      const empRecord =
        hrMatch || (adminMatch && adminMatch.role === "Employee" ? adminMatch : null);
      if (!empRecord) return null;
      const isSuspended =
        adminMatch?.status === "Suspended" || empRecord.status === "Suspended";
      return { suspended: isSuspended, record: empRecord };
    }

    if (targetRole === "HR") {
      // HR portal login is strictly limited to HR accounts added by Admin
      const hrAdminRecord = adminMatch && adminMatch.role === "HR" ? adminMatch : null;
      if (!hrAdminRecord) return null;
      const isSuspended = hrAdminRecord.status === "Suspended";
      return { suspended: isSuspended, record: hrAdminRecord };
    }

    const anyMatch = adminMatch || hrMatch;
    if (!anyMatch) return null;
    const isSuspended =
      adminMatch?.status === "Suspended" || anyMatch.status === "Suspended";
    return { suspended: isSuspended, record: anyMatch };
  };

  const resolveUserIdentity = (input, requestedRole = "Employee") => {
    const clean = (input || "").trim().toLowerCase();

    const directory = {
      "admin@bgtpeople.com": { name: "BGT Administrator", role: "Admin", id: "ADM001", dept: "Executive Management", designation: "System Administrator", salary: "₹1,20,000" },
      "adm001": { name: "BGT Administrator", role: "Admin", id: "ADM001", dept: "Executive Management", designation: "System Administrator", salary: "₹1,20,000" },
      "hr@bgtpeople.com": { name: "Priya Nair", role: "HR", id: "MGR001", dept: "Human Resources", designation: "HR Manager", salary: "₹95,000" },
      "mgr001": { name: "Priya Nair", role: "HR", id: "MGR001", dept: "Human Resources", designation: "HR Manager", salary: "₹95,000" },
      "employee@bgtpeople.com": { name: "Alex Sharma", role: "Employee", id: "EMP001", dept: "Engineering", designation: "Senior Software Engineer", salary: "₹85,500" },
      "emp001": { name: "Alex Sharma", role: "Employee", id: "EMP001", dept: "Engineering", designation: "Senior Software Engineer", salary: "₹85,500" },
      "sneha@bgtpeople.com": { name: "Sneha Patel", role: "Employee", id: "EMP002", dept: "Design", designation: "Product Designer", salary: "₹78,000" },
      "emp002": { name: "Sneha Patel", role: "Employee", id: "EMP002", dept: "Design", designation: "Product Designer", salary: "₹78,000" },
      "rahul@bgtpeople.com": { name: "Rahul Verma", role: "Employee", id: "EMP003", dept: "Quality Assurance", designation: "QA Engineer", salary: "₹65,000" },
      "emp003": { name: "Rahul Verma", role: "Employee", id: "EMP003", dept: "Quality Assurance", designation: "QA Engineer", salary: "₹65,000" },
    };

    const registered = findRegisteredAccount(clean, requestedRole);
    if (registered?.record) {
      const storedMatch = registered.record;
      return {
        name: storedMatch.name,
        role: requestedRole,
        id: storedMatch.id,
        dept: storedMatch.dept || "Engineering",
        designation: storedMatch.role && !["Admin", "HR", "Employee"].includes(storedMatch.role)
          ? storedMatch.role
          : (requestedRole === "HR" ? "HR Manager" : (requestedRole === "Admin" ? "System Administrator" : "Software Professional")),
        salary: storedMatch.salary || "₹85,500",
        email: storedMatch.email || (clean.includes("@") ? clean : `${clean}@bgtpeople.com`),
      };
    }

    if (directory[clean] && directory[clean].role === requestedRole) {
      return {
        ...directory[clean],
        role: requestedRole,
        email: clean.includes("@") ? clean : (requestedRole === "HR" ? "hr@bgtpeople.com" : (requestedRole === "Admin" ? "admin@bgtpeople.com" : `${clean}@bgtpeople.com`))
      };
    }

    // Do not auto-create accounts for unregistered Employee or HR logins
    if (requestedRole === "Employee" || requestedRole === "HR") {
      return null;
    }

    let parsedName = "";
    if (clean.includes("@")) {
      const localPart = clean.split("@")[0];
      parsedName = localPart
        .split(/[._-]/)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
    } else if (clean) {
      parsedName = clean.toUpperCase();
    } else {
      parsedName = requestedRole === "Admin" ? "BGT Administrator" : "Priya Nair";
    }

    return {
      name: parsedName,
      role: requestedRole,
      email: clean.includes("@") ? clean : `${clean}@bgtpeople.com`,
      id: requestedRole === "Admin" ? "ADM001" : "MGR001",
      dept: requestedRole === "HR" ? "Human Resources" : "Executive Management",
      designation: requestedRole === "HR" ? "HR Manager" : "System Administrator",
      salary: "₹85,500"
    };
  };

  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    setIsLoggingIn(true);
    setLoginFeedback("");
    const enteredId = loginEmail.trim();

    if (!isValidWorkEmail(enteredId)) {
      setIsLoggingIn(false);
      setLoginFeedback("Please enter a valid work email in user@company.domain format (e.g. user@bgtpeople.com).");
      return;
    }

    if (!loginPassword.trim()) {
      setIsLoggingIn(false);
      setLoginFeedback("Please enter your password.");
      return;
    }

    // Respect the selected portal role (Employee, HR, or Admin)
    const role = loginModal.role || "Employee";
    const localMatch = findRegisteredAccount(enteredId, role);

    if (localMatch?.suspended) {
      setIsLoggingIn(false);
      setLoginFeedback("Account suspended: Your access has been disabled by Admin. Please contact HR or Admin.");
      return;
    }

    let authenticatedUser = null;

    try {
      if (role === "HR") {
        const res = await fetch("http://localhost:9000/api/v1/manager/manager-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email: enteredId, managerId: enteredId, password: loginPassword })
        });
        const data = await res.json();
        if (res.ok && (data.success || data.manager || data.user)) {
          const m = data.manager || data.user || {};
          const matched = resolveUserIdentity(enteredId, "HR");
          authenticatedUser = {
            role: "HR",
            name: m.name || matched?.name || "HR Manager",
            email: m.email || enteredId || matched?.email,
            id: m.managerId || matched?.id || "MGR001",
            dept: m.department || matched?.dept || "Human Resources",
            designation: m.domain || matched?.designation || "HR Manager",
            salary: matched?.salary || "₹95,000"
          };
        }
      } else if (role === "Employee") {
        const res = await fetch("http://localhost:9000/api/v1/onboarding/emp-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ email: enteredId, employeeId: enteredId, password: loginPassword })
        });
        const data = await res.json();
        if (res.ok && (data.success || data.user)) {
          const u = data.user || {};
          const matched = resolveUserIdentity(enteredId, "Employee");
          authenticatedUser = {
            role: "Employee",
            name: u.jobInfo?.name || u.personalInfo?.name || u.name || matched?.name || enteredId,
            email: u.jobInfo?.email || enteredId || matched?.email,
            id: u.jobInfo?.employeeId || matched?.id || "EMP001",
            dept: u.jobInfo?.department || matched?.dept || "Engineering",
            designation: u.jobInfo?.designation || matched?.designation || "Associate",
            salary: u.jobInfo?.baseSalary ? `₹${u.jobInfo.baseSalary.toLocaleString("en-IN")}` : (matched?.salary || "₹85,500")
          };
        }
      }
    } catch (err) {
      console.log("Backend offline or connection issue, authenticating with verified local session:", err);
    }

    // Fallback if backend offline or Admin
    if (!authenticatedUser) {
      authenticatedUser = resolveUserIdentity(enteredId, role);
    }

    if (!authenticatedUser) {
      setIsLoggingIn(false);
      setLoginFeedback(
        role === "HR"
          ? "Access denied: HR account not found. Ask Admin to add you first."
          : "Access denied: Employee account not found. Ask HR or Admin to add you first."
      );
      return;
    }

    setIsLoggingIn(false);
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(authenticatedUser));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    setCurrentUser(authenticatedUser);
    setLoginModal({ open: false, role: "Employee", notice: "" });

    // Show toast
    setToastMessage(`Welcome back, ${authenticatedUser.name}! Signed in as ${authenticatedUser.role}.`);
    setTimeout(() => setToastMessage(""), 4500);

    // REDIRECT TO DEDICATED PORTAL PAGE URL
    const featureTab = pendingFeature === "attendance" ? "attendance"
      : pendingFeature === "payroll" ? (authenticatedUser.role === "Admin" ? "billing" : "payroll")
      : pendingFeature === "leave" ? (authenticatedUser.role === "Admin" ? "attendance" : "leaves")
      : pendingFeature === "onboarding" ? (authenticatedUser.role === "HR" ? "recruitment" : (authenticatedUser.role === "Admin" ? "users" : "documents"))
      : "overview";

    const targetTab =
      pendingRoute && pendingRoute.role === authenticatedUser.role
        ? pendingRoute.tab
        : featureTab;
    const targetPath = `/${getRoleBasePath(authenticatedUser.role)}/${tabToSlug(targetTab)}`;

    setDashboardTab(targetTab);
    setViewMode("dashboard");
    setPendingFeature(null);
    setPendingRoute(null);
    navigate(targetPath, { replace: true });
  };

  const handleLogout = () => {
    isLoggingOutRef.current = true;
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      // Ignore storage errors
    }
    setCurrentUser(null);
    setViewMode("website");
    setDashboardTab("overview");
    setPendingFeature(null);
    setPendingRoute(null);
    setLoginModal({ open: false, role: "Employee", notice: "" });
    setToastMessage("You have been signed out successfully.");
    setTimeout(() => setToastMessage(""), 3500);
    navigate("/", { replace: true });
  };

  const handleNavClick = (e, targetHref, tabName) => {
    if (e) e.preventDefault();
    setActiveTab(tabName);
    const targetId = targetHref.replace(/^#/, "").toLowerCase();
    const targetPath = !targetId || targetId === "home" ? "/" : `/${targetId}`;
    if (location.pathname.toLowerCase() !== targetPath) {
      navigate(targetPath);
    }
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const rawPath = location.pathname.toLowerCase().replace(/\/+$/, "") || "/";
    const segments = rawPath.split("/").filter(Boolean);
    const section = segments[0] || "";
    const subSlug = segments[1] || "";

    // Protected Portal Routes: /employee/*, /hr/*, /admin/*
    if (section === "employee" || section === "hr" || section === "admin") {
      if (isLoggingOutRef.current) return;
      const routeRole = section === "hr" ? "HR" : section === "admin" ? "Admin" : "Employee";
      const targetTab = slugToTab(routeRole, subSlug);
      const canonicalPath = `/${section}/${tabToSlug(targetTab)}`;

      if (!currentUser || currentUser.role !== routeRole) {
        setViewMode("website");
        setPendingRoute({ role: routeRole, tab: targetTab, path: canonicalPath });
        const noticeMsg = !currentUser
          ? `Authentication Required: Please sign in as ${routeRole} to access ${canonicalPath}.`
          : `${canonicalPath} requires ${routeRole} access. Please sign in with a ${routeRole} account.`;
        setLoginModal((prev) =>
          prev.open && prev.role === routeRole
            ? prev
            : { open: true, role: routeRole, notice: noticeMsg }
        );
        return;
      }

      setLoginModal((prev) => (prev.open ? { open: false, role: routeRole, notice: "" } : prev));
      setDashboardTab(targetTab);
      setViewMode("dashboard");
      return;
    }

    // Generic dashboard shortcut routes: /dashboard, /portal
    if (section === "dashboard" || section === "portal") {
      if (currentUser) {
        const dest = `/${getRoleBasePath(currentUser.role)}/dashboard`;
        if (rawPath !== dest) navigate(dest, { replace: true });
      } else {
        setViewMode("website");
        setPendingRoute({ role: "Employee", tab: "overview", path: "/employee/dashboard" });
        setLoginModal((prev) =>
          prev.open ? prev : { open: true, role: "Employee", notice: "Please sign in to open your dashboard." }
        );
      }
      return;
    }

    // Dedicated login routes: /login, /login/employee, /login/hr, /login/admin
    if (section === "login") {
      const loginRole = subSlug === "hr" ? "HR" : subSlug === "admin" ? "Admin" : "Employee";
      if (currentUser && currentUser.role === loginRole) {
        navigate(`/${getRoleBasePath(loginRole)}/dashboard`, { replace: true });
        return;
      }
      setViewMode("website");
      setLoginModal((prev) =>
        prev.open && prev.role === loginRole
          ? prev
          : { open: true, role: loginRole, notice: prev.notice || "" }
      );
      return;
    }

    // Public landing / marketing routes: /, /home, /about, /features, /contact, /people
    isLoggingOutRef.current = false;
    setViewMode("website");
    setLoginModal((prev) =>
      prev.open && prev.notice?.startsWith("Authentication Required:")
        ? { open: false, role: "Employee", notice: "" }
        : prev
    );
    const hashTarget = location.hash.replace(/^#/, "").toLowerCase();
    const sectionTarget = hashTarget || (["home", "about", "features", "contact"].includes(section) ? section : "");
    if (sectionTarget && ["home", "about", "features", "contact"].includes(sectionTarget)) {
      const tabName = sectionTarget.charAt(0).toUpperCase() + sectionTarget.slice(1);
      setActiveTab(tabName);
      setTimeout(() => {
        const el = document.getElementById(sectionTarget);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 120);
    } else if (rawPath === "/" || section === "people") {
      setActiveTab("Home");
    }
  }, [location.pathname, location.hash, currentUser, navigate]);

  // =========================================================================
  // FULL PAGE DASHBOARD VIEW (Shown after login instead of small modal cards)
  // =========================================================================
  if (viewMode === "dashboard" && currentUser) {
    if (currentUser.role === "Employee") {
      return (
        <EmployeeDashboard
          currentUser={currentUser}
          dashboardTab={dashboardTab}
          setDashboardTab={navigateToTab}
          isCheckedIn={isCheckedIn}
          checkInTime={checkInTime}
          handlePunchToggle={handlePunchToggle}
          leaveType={leaveType}
          setLeaveType={setLeaveType}
          leaveDays={leaveDays}
          setLeaveDays={setLeaveDays}
          leaveReason={leaveReason}
          setLeaveReason={setLeaveReason}
          leaveSubmitted={leaveSubmitted}
          handleLeaveSubmit={handleLeaveSubmit}
          leaveRequestsList={leaveRequestsList}
          payslipDownloaded={payslipDownloaded}
          setPayslipDownloaded={setPayslipDownloaded}
          setViewMode={handleSetViewMode}
          handleLogout={handleLogout}
          toastMessage={toastMessage}
          setToastMessage={setToastMessage}
        />
      );
    }

    if (currentUser.role === "HR") {
      return (
        <HRDashboard
          currentUser={currentUser}
          dashboardTab={dashboardTab}
          setDashboardTab={navigateToTab}
          leaveRequestsList={leaveRequestsList}
          setLeaveRequestsList={setLeaveRequestsList}
          onboardingSteps={onboardingSteps}
          toggleOnboardingStep={toggleOnboardingStep}
          payslipDownloaded={payslipDownloaded}
          setPayslipDownloaded={setPayslipDownloaded}
          setViewMode={handleSetViewMode}
          handleLogout={handleLogout}
          toastMessage={toastMessage}
          setToastMessage={setToastMessage}
        />
      );
    }

    if (currentUser.role === "Admin") {
      return (
        <AdminDashboard
          currentUser={currentUser}
          dashboardTab={dashboardTab}
          setDashboardTab={navigateToTab}
          leaveRequestsList={leaveRequestsList}
          setLeaveRequestsList={setLeaveRequestsList}
          payslipDownloaded={payslipDownloaded}
          setPayslipDownloaded={setPayslipDownloaded}
          setViewMode={handleSetViewMode}
          handleLogout={handleLogout}
          toastMessage={toastMessage}
          setToastMessage={setToastMessage}
        />
      );
    }

    const isHR = currentUser.role === "HR";
    const isAdmin = currentUser.role === "Admin";

    const teamMembersList = [
      { id: "EMP001", name: "Alex Sharma", role: "Senior Software Engineer", dept: "Engineering", email: "employee@bgtpeople.com", phone: "+91 98765 43211", status: "Active", joined: "Jan 15, 2024", salary: "₹85,500" },
      { id: "EMP002", name: "Sneha Patel", role: "Product Designer", dept: "Design", email: "sneha@bgtpeople.com", phone: "+91 98765 43212", status: "Active", joined: "Mar 01, 2024", salary: "₹78,000" },
      { id: "EMP003", name: "Rahul Verma", role: "QA Engineer", dept: "Quality Assurance", email: "rahul@bgtpeople.com", phone: "+91 98765 43213", status: "Active", joined: "Apr 10, 2024", salary: "₹65,000" },
      { id: "MGR001", name: "Priya Nair", role: "HR Manager", dept: "Human Resources", email: "hr@bgtpeople.com", phone: "+91 98765 43210", status: "Active", joined: "Nov 01, 2023", salary: "₹95,000" }
    ];

    const filteredTeam = teamMembersList.filter(m =>
      m.name.toLowerCase().includes(searchEmployeeQuery.toLowerCase()) ||
      m.dept.toLowerCase().includes(searchEmployeeQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(searchEmployeeQuery.toLowerCase()) ||
      m.id.toLowerCase().includes(searchEmployeeQuery.toLowerCase())
    );

    const attendanceLog = [
      { date: "Nov 30, 2026 (Today)", in: checkInTime, out: isCheckedIn ? "--:--" : "06:30 PM", hours: isCheckedIn ? "8.5 hrs (Active)" : "8.5 hrs", remarks: "on Time", status: "Present" },
      { date: "Nov 29, 2026", in: "09:12 AM", out: "06:45 PM", hours: "8.5 hrs", remarks: "on Time", status: "Present" },
      { date: "Nov 28, 2026", in: "09:35 AM", out: "06:50 PM", hours: "8.2 hrs", remarks: "late Login", status: "Present" },
      { date: "Nov 27, 2026", in: "09:05 AM", out: "06:30 PM", hours: "8.5 hrs", remarks: "on Time", status: "Present" },
      { date: "Nov 26, 2026", in: "09:10 AM", out: "06:35 PM", hours: "8.4 hrs", remarks: "on Time", status: "Present" },
      { date: "Nov 25, 2026", in: "--:--", out: "--:--", hours: "0.0 hrs", remarks: "leave", status: "Leave" },
      { date: "Nov 24, 2026", in: "09:08 AM", out: "06:40 PM", hours: "8.5 hrs", remarks: "on Time", status: "Present" }
    ];

    const navTabs = [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "attendance", label: "Attendance Tracker", icon: Calendar },
      { id: "payroll", label: "Payroll & Salary", icon: Wallet },
      { id: "leaves", label: "Leave Requests", icon: Clock },
      { id: "team", label: isHR ? "Team & Approvals" : "Directory & Onboarding", icon: Users }
    ];

    return (
      <div className={`min-h-screen w-full flex flex-col lg:flex-row font-sans transition-colors ${darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"}`}>
        {/* SIDEBAR */}
        <aside className={`w-full lg:w-72 bg-[#110b37] text-white flex-shrink-0 flex flex-col justify-between border-r border-purple-900/40 z-30 ${sidebarOpen ? "block" : "hidden lg:flex"}`}>
          <div>
            {/* Sidebar Brand Header */}
            <div className="p-6 border-b border-purple-900/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center -space-x-1.5 relative">
                  <div className="w-4 h-4 rounded-full bg-purple-500 ring-2 ring-white"></div>
                  <div className="w-4 h-4 rounded-full bg-cyan-400 ring-2 ring-white"></div>
                  <div className="w-4 h-4 rounded-full bg-orange-500 ring-2 ring-white"></div>
                </div>
                <div>
                  <div className="text-xl font-black tracking-tight leading-tight">
                    <span>BGT</span>
                    <span className="text-[#a855f7] ml-0.5">People</span>
                  </div>
                  <span className="text-[10px] text-purple-300 uppercase tracking-widest font-semibold block">Enterprise Workspace</span>
                </div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {/* User Profile Card in Sidebar */}
            <div className="p-5 mx-4 my-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3.5 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0">
                {currentUser.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold truncate text-white">{currentUser.name}</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${isHR ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-purple-500/20 text-purple-300 border border-purple-500/30"}`}>
                    {currentUser.role}
                  </span>
                  <span className="text-[11px] text-purple-200/70 font-mono">{currentUser.id || "EMP001"}</span>
                </div>
              </div>
            </div>

            {/* Punch In / Out Quick Widget */}
            <div className="mx-4 mb-4 p-4 rounded-2xl bg-gradient-to-br from-purple-900/50 to-indigo-950/60 border border-purple-500/20 shadow-inner">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Quick Punch:</span>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <span className={`w-2 h-2 rounded-full ${isCheckedIn ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`}></span>
                  <span className={isCheckedIn ? "text-emerald-300" : "text-amber-300"}>
                    {isCheckedIn ? "Checked In" : "Checked Out"}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-purple-200 font-mono">{isCheckedIn ? `Since ${checkInTime}` : "Shift inactive"}</span>
                <button
                  onClick={handlePunchToggle}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shadow transition ${
                    isCheckedIn ? "bg-rose-600 hover:bg-rose-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                >
                  {isCheckedIn ? "Punch Out" : "Punch In"}
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="px-4 space-y-1.5">
              {navTabs.map((tab) => {
                const IconComponent = tab.icon;
                const active = dashboardTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setDashboardTab(tab.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm sm:text-[15px] font-semibold transition-all ${
                      active
                        ? "bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white shadow-lg shadow-purple-600/30"
                        : "text-slate-300 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <IconComponent className={`w-5 h-5 ${active ? "text-white" : "text-purple-300"}`} />
                    <span className="flex-1 text-left">{tab.label}</span>
                    {active && <ChevronRight className="w-4 h-4 opacity-75" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer Controls */}
          <div className="p-4 border-t border-purple-900/40 space-y-2">
            <button
              onClick={() => setViewMode("website")}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-purple-200 bg-white/5 hover:bg-white/10 border border-purple-500/20 transition"
            >
              <ExternalLink className="w-4 h-4" />
              <span>← View Landing Page</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out Session</span>
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT WORKSPACE */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {/* Top Bar */}
          <header className={`h-16 px-4 sm:px-8 flex items-center justify-between border-b backdrop-blur-md sticky top-0 z-20 transition-colors ${darkMode ? "bg-slate-900/90 border-slate-800" : "bg-white/90 border-slate-200/80"}`}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-base sm:text-lg font-bold capitalize text-slate-900">
                  {dashboardTab === "overview" && "Dashboard Overview"}
                  {dashboardTab === "attendance" && "Attendance Tracker & Shift Hours"}
                  {dashboardTab === "payroll" && "Monthly Compensation & Payslip"}
                  {dashboardTab === "leaves" && "Leave Management & Balances"}
                  {dashboardTab === "team" && (isHR ? "Team Directory & Approvals" : "Organization Directory & Onboarding")}
                </h2>
                <p className="text-xs text-slate-400 hidden sm:block">Logged in as {currentUser.name} ({currentUser.email})</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => setViewMode("website")}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition"
              >
                <span>View Website</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                onClick={handleLogout}
                className="w-9 h-9 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center justify-center transition"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* PAGE BODY */}
          <main className="p-4 sm:p-8 space-y-6 max-w-7xl w-full mx-auto">
            {/* Top Stat Banner (Available on all tabs) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-semibold">Today's Attendance</span>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isCheckedIn ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"}`}>
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900">{isCheckedIn ? "Present (On Time)" : "Checked Out"}</div>
                <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Check In: {checkInTime}</span>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-semibold">Logged Hours (Month)</span>
                  <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900">176.5 hrs</div>
                <div className="text-xs text-emerald-600 font-semibold mt-1">22 of 24 Days (92%)</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-semibold">Leave Balance</span>
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900">30 Days</div>
                <div className="text-xs text-slate-400 mt-1">Casual: 10 | Sick: 8 | Personal: 12</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-semibold">Monthly Compensation</span>
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900">₹85,500</div>
                <div className="text-xs text-emerald-600 font-semibold mt-1">Status: Processed & Disbursed</div>
              </div>
            </div>

            {/* TAB 1: OVERVIEW */}
            {dashboardTab === "overview" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
                  <div className="relative z-10 max-w-xl">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider mb-3">
                      Welcome to BGT People Portal
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black">
                      Good Day, {currentUser.name}! 👋
                    </h3>
                    <p className="text-purple-100 text-sm sm:text-base mt-2 leading-relaxed">
                      You are authenticated as <strong>{currentUser.role}</strong> ({currentUser.email}). Track your attendance, download monthly pay slips, file leave requests, or manage your organization without limitations.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        onClick={() => setDashboardTab("attendance")}
                        className="px-5 py-2.5 rounded-full bg-white text-[#7c3aed] font-bold text-xs shadow-md hover:bg-purple-50 transition"
                      >
                        Track Attendance →
                      </button>
                      <button
                        onClick={() => setDashboardTab("leaves")}
                        className="px-5 py-2.5 rounded-full bg-purple-500/40 hover:bg-purple-500/60 text-white font-bold text-xs border border-white/20 transition"
                      >
                        Apply for Leave
                      </button>
                      <button
                        onClick={() => setDashboardTab("payroll")}
                        className="px-5 py-2.5 rounded-full bg-purple-500/40 hover:bg-purple-500/60 text-white font-bold text-xs border border-white/20 transition"
                      >
                        View Salary Slip
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Punch Box */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-base text-slate-800 flex items-center gap-2">
                          <Clock className="w-5 h-5 text-purple-600" />
                          <span>Punch Time Clock</span>
                        </h4>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isCheckedIn ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                          {isCheckedIn ? "● Punched In" : "○ Punched Out"}
                        </span>
                      </div>
                      <div className="text-center py-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="text-4xl font-black text-slate-900 tracking-tight">09:15 AM</div>
                        <div className="text-xs text-slate-400 mt-1">Office Location: Bangalore HQ (Geo-verified)</div>
                        <div className="mt-4 text-xs font-semibold text-emerald-700 bg-emerald-50 py-1.5 px-3 rounded-full inline-block">
                          Today's Shift: 09:00 AM - 06:00 PM (8.5 hrs)
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handlePunchToggle}
                      className={`w-full mt-6 py-3.5 rounded-2xl font-bold text-sm text-white shadow-md transition ${
                        isCheckedIn ? "bg-rose-600 hover:bg-rose-700 shadow-rose-500/20" : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
                      }`}
                    >
                      {isCheckedIn ? "Punch Out of Shift" : "Punch In to Work"}
                    </button>
                  </div>

                  {/* Recent Leaves in Overview */}
                  <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold text-base text-slate-800 flex items-center gap-2">
                          <FileText className="w-5 h-5 text-indigo-600" />
                          <span>Recent Leave Applications</span>
                        </h4>
                        <button onClick={() => setDashboardTab("leaves")} className="text-xs font-bold text-purple-600 hover:underline">
                          View All ({leaveRequestsList.length}) →
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b text-slate-400">
                              <th className="pb-3 font-semibold">Type</th>
                              <th className="pb-3 font-semibold">Duration</th>
                              <th className="pb-3 font-semibold">Days</th>
                              <th className="pb-3 font-semibold">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {leaveRequestsList.slice(0, 3).map((l) => (
                              <tr key={l.id} className="hover:bg-slate-50/50">
                                <td className="py-3 font-semibold text-slate-800">{l.type}</td>
                                <td className="py-3 text-slate-500">{l.dates}</td>
                                <td className="py-3 text-slate-700 font-medium">{l.days}</td>
                                <td className="py-3">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                    l.status === "Approved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                                  }`}>
                                    {l.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t flex items-center justify-between text-xs text-slate-500">
                      <span>Annual Balance Remaining: <strong>30 Days</strong></span>
                      <button onClick={() => setDashboardTab("leaves")} className="font-bold text-purple-600 hover:text-purple-800">
                        + Apply New Leave
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ATTENDANCE TRACKER */}
            {dashboardTab === "attendance" && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Attendance Log & Biometric Records</h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Real-time attendance logs recorded for Employee ID: <strong>{currentUser.id || "EMP001"}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <div className="text-xs text-slate-400">Current Status:</div>
                      <div className="text-sm font-bold text-emerald-600">{isCheckedIn ? "Active Shift" : "Shift Complete"}</div>
                    </div>
                    <button
                      onClick={handlePunchToggle}
                      className={`px-6 py-2.5 rounded-full text-xs font-bold text-white shadow-md transition ${
                        isCheckedIn ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                    >
                      {isCheckedIn ? "Punch Out" : "Punch In Now"}
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                    <h4 className="font-bold text-sm text-slate-800">Month of November 2026</h4>
                    <span className="text-xs text-purple-600 font-semibold bg-purple-50 px-3 py-1 rounded-full">
                      Office: Bangalore HQ
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                        <tr>
                          <th className="py-3 px-6 font-semibold">Date</th>
                          <th className="py-3 px-6 font-semibold">Check In</th>
                          <th className="py-3 px-6 font-semibold">Check Out</th>
                          <th className="py-3 px-6 font-semibold">Working Hours</th>
                          <th className="py-3 px-6 font-semibold">Remarks</th>
                          <th className="py-3 px-6 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {attendanceLog.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="py-4 px-6 font-semibold text-slate-800">{row.date}</td>
                            <td className="py-4 px-6 font-mono text-slate-600">{row.in}</td>
                            <td className="py-4 px-6 font-mono text-slate-600">{row.out}</td>
                            <td className="py-4 px-6 font-bold text-slate-800">{row.hours}</td>
                            <td className="py-4 px-6">
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                row.remarks === "on Time" ? "bg-slate-100 text-slate-700" : (row.remarks === "late Login" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800")
                              }`}>
                                {row.remarks}
                              </span>
                            </td>
                            <td className="py-4 px-6">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                row.status === "Present" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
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

            {/* TAB 3: PAYROLL & SALARY */}
            {dashboardTab === "payroll" && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Salary Structure & Payslip</h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">Official salary summary for month ending <strong>Nov 30, 2026</strong></p>
                  </div>
                  <button
                    onClick={() => {
                      const filename = downloadPayslipPdf(currentUser);
                      setPayslipDownloaded(true);
                      setToastMessage(`Downloaded ${filename}`);
                      setTimeout(() => setPayslipDownloaded(false), 3000);
                      setTimeout(() => setToastMessage(""), 4000);
                    }}
                    className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 shadow-md flex items-center gap-2 transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>{payslipDownloaded ? "✓ Payslip Downloaded" : "Download PDF Slip"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Earnings card */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                    <h4 className="font-bold text-sm text-emerald-800 uppercase tracking-wider">Earnings Breakdown</h4>
                    <div className="space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Basic Salary</span>
                        <span className="font-bold text-slate-800">₹45,000.00</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">House Rent Allowance (HRA)</span>
                        <span className="font-bold text-slate-800">₹22,500.00</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Special / Tech Allowance</span>
                        <span className="font-bold text-slate-800">₹18,000.00</span>
                      </div>
                      <div className="flex justify-between py-2 border-t-2 border-slate-200 text-sm font-bold text-slate-900">
                        <span>Total Gross Earnings</span>
                        <span className="text-emerald-700">₹85,500.00</span>
                      </div>
                    </div>
                  </div>

                  {/* Deductions card */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                    <h4 className="font-bold text-sm text-rose-800 uppercase tracking-wider">Deductions & Taxes</h4>
                    <div className="space-y-3 text-xs sm:text-sm">
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Provident Fund (PF)</span>
                        <span className="font-bold text-rose-600">-₹3,600.00</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">Professional Tax (PT)</span>
                        <span className="font-bold text-rose-600">-₹200.00</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">TDS / Income Tax</span>
                        <span className="font-bold text-rose-600">-₹1,500.00</span>
                      </div>
                      <div className="flex justify-between py-2 border-t-2 border-slate-200 text-sm font-bold text-slate-900">
                        <span>Total Deductions</span>
                        <span className="text-rose-700">-₹5,300.00</span>
                      </div>
                    </div>
                  </div>

                  {/* Net Pay card */}
                  <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 rounded-3xl shadow-xl flex flex-col justify-between">
                    <div>
                      <span className="text-xs uppercase font-bold tracking-widest text-emerald-200 block mb-1">Take-Home Compensation</span>
                      <h4 className="text-2xl font-black">Net Salary</h4>
                      <div className="text-4xl font-black mt-4 tracking-tight">₹80,200.00</div>
                      <p className="text-emerald-100 text-xs mt-2 leading-relaxed">
                        Direct deposit confirmed into registered account: <strong>HDFC Bank (••••4829)</strong>.
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-white/20 text-xs text-emerald-100 flex items-center justify-between">
                      <span>Status: Processed</span>
                      <span className="font-mono">UTR: BGT98217361</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: LEAVE REQUESTS */}
            {dashboardTab === "leaves" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                    <span className="text-xs text-slate-400 font-semibold block mb-1">Casual Leave</span>
                    <div className="text-2xl font-black text-slate-800">10 Days</div>
                    <span className="text-xs text-emerald-600">Available of 12 allotted</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                    <span className="text-xs text-slate-400 font-semibold block mb-1">Sick Leave</span>
                    <div className="text-2xl font-black text-slate-800">8 Days</div>
                    <span className="text-xs text-emerald-600">Available of 12 allotted</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                    <span className="text-xs text-slate-400 font-semibold block mb-1">Personal / Annual</span>
                    <div className="text-2xl font-black text-slate-800">12 Days</div>
                    <span className="text-xs text-emerald-600">Available of 15 allotted</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Apply Form */}
                  <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
                    <h4 className="font-bold text-base text-slate-800 mb-4 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-purple-600" />
                      <span>Submit Leave Request</span>
                    </h4>

                    {leaveSubmitted && (
                      <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Leave application submitted to manager for approval!</span>
                      </div>
                    )}

                    <form onSubmit={handleLeaveSubmit} className="space-y-3.5 text-xs sm:text-sm">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Leave Category</label>
                        <select
                          value={leaveType}
                          onChange={(e) => setLeaveType(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-xs"
                        >
                          <option>Casual Leave</option>
                          <option>Sick Leave</option>
                          <option>Annual / Personal Leave</option>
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
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-slate-700 font-semibold mb-1">Starting Date</label>
                          <input
                            type="date"
                            defaultValue="2026-12-10"
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Reason / Notes</label>
                        <textarea
                          rows="3"
                          required
                          value={leaveReason}
                          onChange={(e) => setLeaveReason(e.target.value)}
                          placeholder="Please provide the purpose of your leave..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-xs"
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-[#7c3aed] hover:bg-[#6b16dd] text-white font-bold text-xs shadow-md transition"
                      >
                        Submit Leave Application
                      </button>
                    </form>
                  </div>

                  {/* Requests History List */}
                  <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
                    <h4 className="font-bold text-base text-slate-800 mb-4 flex items-center justify-between">
                      <span>Leave History & Approvals</span>
                      <span className="text-xs text-slate-400 font-normal">{leaveRequestsList.length} applications</span>
                    </h4>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b text-slate-400">
                            <th className="pb-3 font-semibold">Type</th>
                            <th className="pb-3 font-semibold">Dates</th>
                            <th className="pb-3 font-semibold">Days</th>
                            <th className="pb-3 font-semibold">Status</th>
                            {isHR && <th className="pb-3 font-semibold">HR Actions</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {leaveRequestsList.map((l) => (
                            <tr key={l.id} className="hover:bg-slate-50/50">
                              <td className="py-3 font-semibold text-slate-800">{l.type}</td>
                              <td className="py-3 text-slate-500">{l.dates}</td>
                              <td className="py-3 font-medium text-slate-700">{l.days}</td>
                              <td className="py-3">
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  l.status === "Approved" ? "bg-emerald-100 text-emerald-800" : (l.status === "Rejected" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800")
                                }`}>
                                  {l.status}
                                </span>
                              </td>
                              {isHR && (
                                <td className="py-3 flex gap-2">
                                  {l.status === "Pending" ? (
                                    <>
                                      <button
                                        onClick={() => {
                                          setLeaveRequestsList(items => items.map(it => it.id === l.id ? { ...it, status: "Approved" } : it));
                                          setToastMessage("Leave request marked Approved!");
                                          setTimeout(() => setToastMessage(""), 3000);
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        onClick={() => {
                                          setLeaveRequestsList(items => items.map(it => it.id === l.id ? { ...it, status: "Rejected" } : it));
                                          setToastMessage("Leave request Rejected.");
                                          setTimeout(() => setToastMessage(""), 3000);
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px] hover:bg-rose-700"
                                      >
                                        Reject
                                      </button>
                                    </>
                                  ) : (
                                    <span className="text-[11px] text-slate-400 font-medium">Completed</span>
                                  )}
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: TEAM & ONBOARDING */}
            {dashboardTab === "team" && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {isHR ? "Organization Team & Employee Onboarding" : "Company Team Directory"}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      {isHR ? "Manage active employee records, onboarding requirements, and departmental structure." : "Search and contact colleagues across departments."}
                    </p>
                  </div>
                  <div className="w-full sm:w-72 relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search employee or dept..."
                      value={searchEmployeeQuery}
                      onChange={(e) => setSearchEmployeeQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredTeam.map((emp) => (
                    <div key={emp.id} className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between hover:shadow-md transition">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-bold">{emp.id}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">{emp.status}</span>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg mb-2 shadow">
                          {emp.name.charAt(0)}
                        </div>
                        <h4 className="font-bold text-sm text-slate-900">{emp.name}</h4>
                        <p className="text-xs text-purple-700 font-medium">{emp.role}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{emp.dept}</p>

                        <div className="mt-4 pt-3 border-t space-y-1 text-xs text-slate-500">
                          <div className="flex items-center gap-1.5 truncate">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            <span className="truncate">{emp.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-slate-400" />
                            <span>{emp.phone}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t text-[11px] text-slate-400 flex justify-between">
                        <span>Joined: {emp.joined}</span>
                        {isHR && <span className="font-bold text-slate-700">{emp.salary}</span>}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Onboarding Checklist for New Hires */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-base text-slate-800">Employee Onboarding Checklist ({currentUser.name} - {currentUser.id || "EMP001"})</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Track document verification and IT provisioning steps</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700">
                      Step 3 of 5 Completed
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    {onboardingSteps.map((step) => (
                      <div
                        key={step.id}
                        onClick={() => toggleOnboardingStep(step.id)}
                        className={`p-4 rounded-2xl border cursor-pointer flex items-center gap-3 transition ${
                          step.done ? "bg-emerald-50/50 border-emerald-200" : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                          step.done ? "bg-emerald-600 text-white" : "border-2 border-slate-300 text-transparent"
                        }`}>
                          ✓
                        </div>
                        <span className={`text-xs sm:text-sm font-semibold flex-1 ${step.done ? "text-emerald-950 line-through opacity-80" : "text-slate-800"}`}>
                          {step.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Global Toast in Dashboard */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#110b37] text-white px-5 py-3 rounded-2xl shadow-2xl border border-purple-500/30 flex items-center gap-3 animate-in slide-in-from-bottom duration-300">
            <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm shadow">
              ✓
            </div>
            <div className="text-xs sm:text-sm font-semibold">{toastMessage}</div>
          </div>
        )}
      </div>
    );
  }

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
      {/* Logged in Active Session Top Banner */}
      {currentUser && (
        <div className="bg-gradient-to-r from-purple-800 via-indigo-800 to-purple-900 text-white px-4 sm:px-8 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md z-50 relative border-b border-purple-700/50">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Active Session: <strong>{currentUser.name}</strong> ({currentUser.role} • {currentUser.id || "EMP001"})</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSetViewMode("dashboard", "overview")}
              className="px-4 py-1.5 rounded-full bg-white text-purple-900 text-xs font-extrabold hover:bg-purple-50 shadow-md transition flex items-center gap-1.5"
            >
              <span>Go to Full Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleLogout}
              className="text-purple-200 hover:text-white underline text-[11px]"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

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
                onClick={() => openLogin("Employee")}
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
                    openLogin("Employee");
                  }}
                  className="px-3 py-1 rounded-lg bg-purple-100 text-purple-700 text-xs font-bold hover:bg-purple-200 transition"
                >
                  Employee
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openLogin("HR");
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

            <div className="mt-7 sm:mt-8 flex items-center gap-4 flex-wrap">
              {currentUser ? (
                <button
                  onClick={() => handleSetViewMode("dashboard", "overview")}
                  className="group inline-flex items-center gap-2.5 px-8 py-3 rounded-full text-sm sm:text-base font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg shadow-emerald-500/25 hover:shadow-xl transition-all"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-200 animate-pulse"></div>
                  <span>Open Full Dashboard ({currentUser.name})</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              ) : (
                <button
                  onClick={() => openLogin("Employee")}
                  className="group inline-flex items-center gap-2.5 px-8 py-3 rounded-full text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#6b16dd] to-[#8022ea] hover:from-[#5b0ec5] hover:to-[#7119da] shadow-lg shadow-purple-500/25 hover:shadow-xl transition-all"
                >
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span>Login</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              )}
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
                {currentUser?.role === "Employee" ? (
                  <button
                    onClick={() => handleSetViewMode("dashboard", "attendance")}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 shadow-md shadow-emerald-500/20 transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                    <span>Go to Employee Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => openLogin("Employee")}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#7c3aed] to-[#ec4899] hover:opacity-95 shadow-md shadow-pink-500/20 transition"
                  >
                    <span>Login as Employee</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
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
                {currentUser?.role === "HR" ? (
                  <button
                    onClick={() => handleSetViewMode("dashboard", "overview")}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 shadow-md shadow-emerald-500/20 transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                    <span>Go to HR Management Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={() => openLogin("HR")}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-[#10b981] to-[#059669] hover:opacity-95 shadow-md shadow-emerald-500/20 transition"
                  >
                    <span>Login as HR</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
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
                    onClick={() => { setFeatureModal({ open: false, type: "attendance" }); openLogin("Employee"); }}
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
                      const filename = downloadPayslipPdf(currentUser || {});
                      setPayslipDownloaded(true);
                      setToastMessage(`Downloaded ${filename}`);
                      setTimeout(() => setPayslipDownloaded(false), 3000);
                      setTimeout(() => setToastMessage(""), 4000);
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
                    onClick={() => { setFeatureModal({ open: false, type: "payroll" }); openLogin("Employee"); }}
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
                    onClick={() => { setFeatureModal({ open: false, type: "onboarding" }); openLogin("HR"); }}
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
                    onClick={() => { setFeatureModal({ open: false, type: "workflow" }); openLogin("HR"); }}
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
              onClick={() => {
                setLoginModal({ open: false, role: "Employee", notice: "" });
                setPendingFeature(null);
                setPendingRoute(null);
                const p = location.pathname.toLowerCase();
                if (
                  p.startsWith("/login") ||
                  p.startsWith("/employee") ||
                  p.startsWith("/hr") ||
                  p.startsWith("/admin") ||
                  p === "/dashboard" ||
                  p === "/portal"
                ) {
                  navigate("/", { replace: true });
                }
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition"
            >
              <CloseIcon className="w-5 h-5" />
            </button>

            {/* Role Switcher Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => {
                  setLoginModal(prev => ({ ...prev, role: "Employee" }));
                  setLoginFeedback("");
                  if (location.pathname.toLowerCase().startsWith("/login")) {
                    navigate("/login/employee", { replace: true });
                  }
                }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
                  loginModal.role === "Employee" ? "bg-white text-[#7c3aed] shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Employee
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginModal(prev => ({ ...prev, role: "HR" }));
                  setLoginFeedback("");
                  if (location.pathname.toLowerCase().startsWith("/login")) {
                    navigate("/login/hr", { replace: true });
                  }
                }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
                  loginModal.role === "HR" ? "bg-white text-[#10b981] shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                HR Manager
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginModal(prev => ({ ...prev, role: "Admin" }));
                  setLoginFeedback("");
                  if (location.pathname.toLowerCase().startsWith("/login")) {
                    navigate("/login/admin", { replace: true });
                  }
                }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
                  loginModal.role === "Admin" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Admin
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

            {loginFeedback && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {loginFeedback}
              </div>
            )}

            <div className="text-center mb-6">
              <div className={`w-14 h-14 rounded-full mx-auto flex items-center justify-center text-white mb-3 shadow-md ${
                loginModal.role === "HR" ? "bg-[#10b981]" : (loginModal.role === "Admin" ? "bg-indigo-600" : "bg-[#7c3aed]")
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

            <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">
                  {loginModal.role === "HR" ? "HR Work Email" : (loginModal.role === "Admin" ? "Admin Work Email" : "Employee Work Email")}
                </label>
                <input
                  type="email"
                  required
                  pattern="^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$"
                  title="Enter a valid work email in user@company.domain format"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    if (loginFeedback) setLoginFeedback("");
                  }}
                  placeholder={
                    loginModal.role === "HR"
                      ? "e.g. hr@company.com"
                      : (loginModal.role === "Admin" ? "e.g. admin@company.com" : "e.g. user@company.com")
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm"
                />
                <p className="text-[11px] text-slate-400 mt-1">Format: user@company.domain</p>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm"
                />
              </div>

              <div className="flex items-center justify-end text-xs pt-0.5">
                <a href="#contact" className="text-purple-600 hover:text-purple-800 font-semibold hover:underline">
                  Need help signing in?
                </a>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className={`w-full py-3 rounded-xl text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 ${
                  isLoggingIn ? "opacity-75 cursor-not-allowed" : ""
                } ${
                  loginModal.role === "HR"
                    ? "bg-[#10b981] hover:bg-[#059669]"
                    : (loginModal.role === "Admin" ? "bg-indigo-600 hover:bg-indigo-700" : "bg-[#7c3aed] hover:bg-[#6b16dd]")
                }`}
              >
                {isLoggingIn ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>Sign In to {loginModal.role} Portal</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#110b37] text-white px-5 py-3 rounded-2xl shadow-2xl border border-purple-500/30 flex items-center gap-3 animate-in slide-in-from-bottom duration-300">
          <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm shadow">
            ✓
          </div>
          <div className="text-xs sm:text-sm font-semibold">{toastMessage}</div>
        </div>
      )}
    </div>
  );
}
