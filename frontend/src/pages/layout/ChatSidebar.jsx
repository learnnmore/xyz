import React, { useState, useRef, useEffect } from "react";
import {
  Home,
  CalendarCheck,
  Wallet,
  Bell,
  PlaneTakeoff,
  Settings,
  Menu,
  X,
  User,
  Edit,
  ChevronRight,
  ChevronLeft,
  LayoutDashboard,
  ClipboardCheck,
  Banknote,
  Pencil,
  ClipboardList,
  CalendarDays,
  Users,
  Plane,
  Wallet2,
  User2,
  Settings2,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const ChatSidebar = ({ children, role = "employee", link = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const location = useLocation();
  const sidebarRef = useRef();

  // Role-based nav items
  const managerNavItems = [
    { to: "/manager-profile", label: "Profile", icon: <User2 size={18} /> },
    { to: "/manager-edit-profile", label: "Edit Profile", icon: <Pencil size={18} /> },
    { to: "/manager-dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { to: "/manager-attendence", label: "Attendance", icon: <ClipboardCheck size={18} /> },
    { to: "/manager-payroll", label: "Payroll", icon: <Banknote size={18} /> },
    
    { to: "/manager-onboard-type", label: "Onboard", icon: <Wallet2 size={18} /> },
    ...(link === "complete-employee" ? [
      { to: "/complete-employee", label: "Pending Onboarding", icon: <ClipboardList size={18} /> },
    ] : []),
    { to: "/manager-calendar", label: "Calendar", icon: <CalendarDays size={18} /> },
    { to: "/manager-task", label: "Task", icon: <ClipboardList size={18} /> },
    { to: "/employees-details", label: "Employees", icon: <Users size={18} /> },
    { to: "/manager-leave", label: "Leave Requests", icon: <Plane size={18} /> },
    { to: "/manager-settings", label: "Settings", icon: <Settings2 size={18} /> },
  ];

  const employeeNavItems = [
    { to: `/employee-profile`, label: "Employee Profile", icon: <User size={18} /> },
    { to: `/employee-edit-profile`, label: "Edit Profile", icon: <Edit size={18} /> },
    { to: `/employee-dashboard`, label: "Dashboard", icon: <Home size={18} /> },
    { to: `/employee-payroll`, label: "Payslip", icon: <Wallet size={18} /> },
    { to: `/employee-attendence`, label: "Attendance", icon: <CalendarCheck size={18} /> },
    { to: `/employee-task`, label: "Task", icon: <CalendarCheck size={18} /> },
    { to: `/employee-calendar`, label: "Calendar", icon: <CalendarCheck size={18} /> },
    { to: `/employee-notification`, label: "Notifications", icon: <Bell size={18} /> },
    { to: `/employee-leave`, label: "Leave Request", icon: <PlaneTakeoff size={18} /> },
    { to: `/employee-setting`, label: "Settings", icon: <Settings size={18} /> },
  ];

  const navItems = role === "manager" ? managerNavItems : employeeNavItems;

  // Close sidebar when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setIsOpen(false);
        setIsExpanded(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div className="relative w-full">
      {/* Top bar */}
      <div className="w-full bg-gray-800 text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="text-lg text-blue-500 font-bold">BGTPeople</div>
        <button className="md:hidden" onClick={() => setIsOpen(true)}>
          <Menu size={24} />
        </button>
        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-4 ml-6">
          {navItems.map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`group flex items-center gap-2 text-sm px-3 py-2 rounded transition relative ${
                location.pathname === to
                  ? "bg-gray-800 text-white"
                  : "hover:bg-gray-800 text-gray-300"
              }`}
            >
              {icon}
              <span className="absolute -ml-5 mt-16 z-50 rounded-lg whitespace-nowrap opacity-0  translate-x-[-10px] pointer-events-none group-hover:opacity-100 bg-gray-900 text-white p-2  group-hover:translate-x-0 transition-all duration-700 ease-in-out">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div
        ref={sidebarRef}
        className={`fixed right-0 top-1/2 -translate-y-1/2 bg-gray-700 z-50 shadow-lg transform transition-all duration-300 ease-in-out md:hidden
        ${isOpen ? (isExpanded ? "w-64" : "w-16") : "translate-x-full"}
        h-fit rounded-l-xl`}
      >
        {/* Expand / Collapse Button */}
        {isOpen && (
          <button
            className="absolute left-0 -translate-x-full top-1/2 -translate-y-1/2 bg-gray-700 py-1 pl-1 rounded-l-xl text-gray-300 hover:text-white"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
          >
            {isExpanded ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        )}

        {/* Close Button */}
        <div className="flex justify-end px-2 pt-2">
          <button
            className="text-gray-300 hover:text-white p-1 rounded"
            onClick={() => {
              setIsOpen(false);
              setIsExpanded(false);
            }}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Mobile Nav */}
        <nav className="flex flex-col items-start gap-2 px-2 py-4">
          {navItems.map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => {
                setIsOpen(false);
                setIsExpanded(false);
              }}
              className={`flex items-center gap-3 w-full text-sm px-3 py-2 rounded transition
                ${
                  location.pathname === to
                    ? "bg-gray-800 text-white"
                    : "hover:bg-gray-800 text-gray-300"
                }`}
            >
              {icon}
              {isExpanded && <span className="whitespace-nowrap">{label}</span>}
            </Link>
          ))}
        </nav>
      </div>

      {/* Main Page Content */}
      <div className="z-40">{children}</div>
    </div>
  );
};

export default ChatSidebar;
