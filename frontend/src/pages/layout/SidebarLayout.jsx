import { useState } from "react";
import {
  Menu,
  Settings2,
  X,
  LayoutDashboard,
  Wallet2,
  CalendarDays,
  ClipboardList,
  Plane,
  LogOut,
  User2,
  Pencil,
  Users,
  ClipboardCheck,
  Banknote,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { notifyError, notifySuccess } from "../../components/ui/reusable/toast";
import { clearManagerProfile } from "../../redux/managerSlice";
import axiosInstanceManager from "../../components/ui/reusable/axiosInstanceManager";
import ManagerChatbot from "../chatbot/ManagerChatbot";

export default function SidebarLayout({ children, link }) {
  const [isOpen, setIsOpen] = useState(false);
  const managerDetails = useSelector((state) => state.manager.profile);
  const employeesData = useSelector((state) => state.manager.employees);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    // Your logout logic
  };

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300
     ${
       isActive
         ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
         : "text-gray-400 hover:text-white hover:bg-gray-700"
     }`;

  return (
    <div className="flex bg-gradient-to-br from-black via-[#111827] to-black h-full md:h-screen md:overflow-y-auto text-white">
      {/* Sidebar */}
      <aside
        className={`bg-sidebar-dark w-82 p-6 shadow-2xl transition-transform duration-300 z-50 fixed md:static top-0 left-0 h-screen
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl flex gap-4 items-center font-extrabold text-blue-600 sm:ml-2">
            <img
              src={`${managerDetails?.companyId?.image?.url}`}
              alt="Profile"
              className="w-14 h-14 rounded-full border-2 border-gray-700"
            />
            {managerDetails?.companyId?.companyName}
          </h1>

          <button className="md:hidden" onClick={() => setIsOpen(false)}>
            <X className="text-white" />
          </button>
        </div>

        {/* Profile Section */}
        <div className="flex items-center gap-4 mb-8">
          <img
            src={
              managerDetails?.managerProfile?.url || "https://i.pravatar.cc/60"
            }
            alt="Profile"
            className="w-12 h-12 rounded-full border-2 border-gray-700"
          />
          <div>
            <p className="font-semibold text-white">
              {managerDetails?.name || "Name"}
            </p>
            <p className="text-sm text-gray-400 capitalize">
              {managerDetails?.department}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 text-sm font-medium">
          <NavLink to="/manager-profile" className={linkClasses}>
            <User2 size={18} /> Profile
          </NavLink>

          <NavLink to="/manager-edit-profile" className={linkClasses}>
            <Pencil size={18} /> Edit Profile
          </NavLink>

          <NavLink to="/manager-dashboard" className={linkClasses}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>

          <NavLink to="/manager-attendence" className={linkClasses}>
            <ClipboardCheck size={18} /> Attendance
          </NavLink>

          <NavLink to="/manager-payroll" className={linkClasses}>
            <Banknote size={18} /> Payroll
          </NavLink>

          <NavLink to="/manager-project" className={linkClasses}>
            <Banknote size={18} /> Project
          </NavLink>

          {/* <NavLink to="/chat" className={linkClasses}>
            <Banknote size={18} /> Chat
          </NavLink> */}

          <NavLink to="/manager-onboard-type" className={linkClasses}>
            <Wallet2 size={18} /> Onboard
          </NavLink>

          {link === "complete-employee" && (
            <NavLink to={`/${link}`} className={linkClasses}>
              <ClipboardList size={18} /> Pending Onboarding
            </NavLink>
          )}

          <NavLink to="/manager-calendar" className={linkClasses}>
            <CalendarDays size={18} /> Calendar
          </NavLink>

          <NavLink to="/manager-task" className={linkClasses}>
            <ClipboardList size={18} /> Task Summary
          </NavLink>

          <NavLink to="/employees-details" className={linkClasses}>
            <Users size={18} /> Employees
          </NavLink>

          <NavLink to="/manager-leave" className={linkClasses}>
            <Plane size={18} /> Leave Requests
          </NavLink>

          <NavLink to="/manager-settings" className={linkClasses}>
            <Settings2 size={18} /> Settings
          </NavLink>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-2 p-6 overflow-y-auto">
        <div className="md:hidden flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">BGTPeople</h2>
          <button onClick={() => setIsOpen(true)}>
            <Menu className="text-white" />
          </button>
        </div>

        {children}
        <ManagerChatbot
          manager={managerDetails}
          employeesData={employeesData}
        />
      </main>
    </div>
  );
}
