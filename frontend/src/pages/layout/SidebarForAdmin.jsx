import { useState } from "react";
import { Menu, X, Home, Wallet, CalendarCheck, Bell, PlaneTakeoff, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";

export default function SidebarForAdmin({ children}) {


 
  const [isOpen, setIsOpen] = useState(false);


  return (
    <div className="flex bg-sidebar-dark h-full  md:h-screen md:overflow-y-auto text-white">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: 0 }}
        animate={{ x: isOpen || window.innerWidth >= 768 ? 0 : -300 }}
        transition={{ duration: 0.3 }}
        className={`bg-sidebar-dark
 shadow-2xl border-r border-gray-700 p-6 w-72 fixed md:static top-0 left-0 h-screen z-50 transition-transform`}
      >
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl flex gap-4 items-center font-extrabold text-blue-600 sm:ml-2">
            
          <img
            src={"photo2.png"}
            alt="Profile"
            className="w-12 h-12 rounded-full border-2 border-gray-700"
          />
            BGTPeople</h1>

          <button className="md:hidden" onClick={() => setIsOpen(false)}>
            <X className="text-white" />
          </button>
        </div>

        {/* Profile */}
        <div className="ml-4 flex items-center gap-4 mb-8">
          <img
            src={employee?.
              profileImage
              }
            alt="Profile"
            className="w-12 h-12 rounded-full border border-gray-500"
          />
          <div>
            <p className="font-semibold text-base">{employee?.name}</p>
            <p className="text-sm text-gray-400">Employee</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 text-sm font-medium">
          {[
            { to: `/employee-profile`, label: "🏢 Employee Profile" },
            { to: `/employee-edit-profile`, label: "✏️ Edit Profile" },
            { to: `/employee-dashboard`, label: <><Home size={18} /> Dashboard</> },
            { to: `/employee-payroll`, label: <><Wallet size={18} /> Payroll</> },
            { to: `/employee-attendence` ,label: <><CalendarCheck size={18} /> Attendance</> },
            // { to: `/employee-notification`, label: <><Bell size={18} /> Notifications</> },
            { to: `/employee-leave`, label: <><PlaneTakeoff size={18} /> Leave Request</> },
            { to: "/employee-logout", label: <><LogOut size={18} /> Logout</> },
          ].map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-xl transition-all 
                ${isActive
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                  : "hover:bg-[#2a2a2a] text-gray-300"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </motion.aside>

      {/* Content */}
      <main className="flex-1 px-4 md:px-6 w-full min-h-screen overflow-y-auto pt-4 md:pt-6">
        {/* Mobile Topbar */}
        <div className="md:hidden flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-500">BGTPeople</h2>
          <button onClick={() => setIsOpen(true)} className="text-white">
            <Menu />
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
