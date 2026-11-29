import { useState } from "react";
import {
  Menu,
  X,
  Home,
  CreditCard,
  BarChart2,
  Headset,
  FileText,
  Users,
  PackageCheck,
  LogOut,
  Building,
  Settings,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axiosInstance from "../../components/ui/reusable/axiosInstance";
import { notifyError, notifySuccess } from "../../components/ui/reusable/toast";

export default function SidebarLayoutAdmin({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const { data } = await axiosInstance.post("/admin/logout-admin");
      if (data.success) {
        notifySuccess(data.message);
        navigate("/");
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      notifyError(message);
      console.error(message);
    }
  };

  const links = [
    {
      to: "/admin-header",
      label: (
        <>
          <Home size={18} /> Dashboard
        </>
      ),
    },
    {
      to: "/admin-company",
      label: (
        <>
          <Building size={18} /> Company
        </>
      ),
    },
    {
      to: "/admin-payment",
      label: (
        <>
          <CreditCard size={18} /> Payment
        </>
      ),
    },
    {
      to: "/admin-report",
      label: (
        <>
          <BarChart2 size={18} /> Reports
        </>
      ),
    },
    {
      to: "/admin-support",
      label: (
        <>
          <Headset size={18} /> Support
        </>
      ),
    },
    {
      to: "/admin-billing",
      label: (
        <>
          <FileText size={18} /> Billing
        </>
      ),
    },
    {
      to: "/admin-bill-history",
      label: (
        <>
          <FileText size={18} /> Bill History
        </>
      ),
    },
    {
      to: "/admin-user-management",
      label: (
        <>
          <Users size={18} /> User Management
        </>
      ),
    },
    {
      to: "/admin-plan",
      label: (
        <>
          <PackageCheck size={18} /> Plans
        </>
      ),
    },
    {
      to: "/admin-settings",
      label: (
        <>
          <Settings size={18} className="mr-2" /> Settings
        </>
      ),
    },
  ];

  return (
    <div className="flex bg-gradient-to-br from-black via-[#111827] to-black h-full md:h-screen md:overflow-y-auto text-white">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: 0 }}
        animate={{ x: isOpen || window.innerWidth >= 768 ? 0 : -300 }}
        transition={{ duration: 0.3 }}
        className="bg-sidebar-dark shadow-2xl border-r border-gray-700 p-6 w-72 fixed md:static top-0 left-0 h-screen z-50 transition-transform"
      >
        {/* Logo and toggle */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl flex gap-3 items-center font-extrabold text-blue-600">
            <img
              src="/photo2.png"
              alt="Admin"
              className="w-12 h-12 rounded-full border-2 border-gray-700"
            />
            BGTPeople Admin
          </h1>
          <button className="md:hidden" onClick={() => setIsOpen(false)}>
            <X className="text-white" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 text-sm font-medium mt-4">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                    : "hover:bg-[#2a2a2a] text-gray-300"
                }`
              }
            >
              {label}
            </NavLink>
          ))}

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center cursor-pointer gap-2 px-4 py-2 rounded-xl hover:bg-[#2a2a2a] text-gray-300 w-full text-left"
          >
            <LogOut size={18} /> Logout
          </button>
        </nav>
      </motion.aside>

      {/* Content */}
      <main className="flex-1 px-4 md:px-6 w-full min-h-screen overflow-y-auto pt-4 md:pt-6">
        {/* Mobile Topbar */}
        <div className="md:hidden flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-500">BGTPeople Admin</h2>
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
