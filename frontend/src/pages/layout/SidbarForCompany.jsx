import { useEffect, useState } from "react";
import { Menu, X, UserPlus } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Home,
  Wallet,
  CalendarCheck,
  Bell,
  PlaneTakeoff,
  Settings,
  Briefcase,
} from "lucide-react";

export default function SidbarForCompany({
  children,
  role = "company",
  link = "none",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);

  const navigate = useNavigate();
  const companyDetails = useSelector((state) => state.company.profile);

  //   useEffect(() => {
  //     const fetchProfile = async () => {
  //       try {
  //         const { data } = await axiosInstance.get("/company/get-profile");
  //         setAdminProfile(data.admin);
  //       } catch (error) {
  //         console.error("Profile fetch error:", error);
  //       }
  //     };
  //     fetchProfile();
  //   }, []);

  //   console.log(adminProfile);

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-300
     ${
       isActive
         ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
         : "text-gray-400 hover:text-white hover:bg-gray-700"
     }`;

  return (
    <div className="flex bg-sidebar-dark text-white h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`bg-sidebar-dark w-72 p-6 shadow-2xl transition-transform duration-300 z-50 fixed md:static top-0 left-0 h-screen
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl flex gap-4 items-center font-extrabold text-blue-600 sm:ml-2">
            <img
              src={`${companyDetails?.image?.url}`}
              alt="Profile"
              className="w-12 h-12 rounded-full border-2 border-gray-700"
            />
            {companyDetails?.companyName}
          </h1>

          <button className="md:hidden" onClick={() => setIsOpen(false)}>
            <X className="text-white" />
          </button>
        </div>

        {/* Profile Section */}
        <div className="flex items-center gap-4 ml-4 mb-8">
          {/* <img
            src={`${companyDetails?.image?.url}` || "/photo2.png"}
            alt="Profile"
            className="w-12 h-12 rounded-full border-2 border-gray-700"
          /> */}
          <div>
            <p className="font-semibold ml-4 text-white">
              {companyDetails?.name || "Name"}
            </p>
            <p className="text-sm text-gray-400 ml-6 capitalize">
              {adminProfile?.role || role}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 text-sm font-medium">
          <NavLink to="/company-profile" className={linkClasses}>
            🏢 Company Profile
          </NavLink>

          <NavLink to="/company-edit-profile" className={linkClasses}>
            ✏️ Edit Profile
          </NavLink>

          <NavLink to="/company-dashboard" className={linkClasses}>
            <Home size={18} /> Dashboard
          </NavLink>

          <NavLink to="/company-payroll" className={linkClasses}>
            <Wallet size={18} /> Payroll
          </NavLink>

          <NavLink to="/company-onboard" className={linkClasses}>
            <Wallet size={18} /> Onboard
          </NavLink>

          {link === "complete-employee" && (
            <NavLink to={`/${link}`} className={linkClasses}>
              Pending Onboarding
            </NavLink>
          )}

          <NavLink to="/company-employees" className={linkClasses}>
            <CalendarCheck size={18} /> Employees.
          </NavLink>

          {/* <NavLink to="/company-notification" className={linkClasses}>
            <Bell size={18} /> Notifications
          </NavLink> */}

          <NavLink to="/company-manager" className={linkClasses}>
            <Bell size={18} /> Managers
          </NavLink>

          <NavLink to="/company-leave-attendence" className={linkClasses}>
            <PlaneTakeoff size={18} /> Leave & Attendence
          </NavLink>

          <NavLink to="/company-calendar" className={linkClasses}>
            <CalendarCheck size={18} /> Calendar
          </NavLink>

          <NavLink to="/company-project-management" className={linkClasses}>
            <Briefcase size={18} /> Project Management
          </NavLink>

          {/* <NavLink to="/company-project-assignment" className={linkClasses}>
            <UserPlus size={18} /> Project Assignment
          </NavLink> */}

          <NavLink
            to="/company-setting"
            className={linkClasses}
            style={{ cursor: "pointer" }}
          >
            <Settings size={18} />
            setting
          </NavLink>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-2 p-6 overflow-y-auto">
        {/* Mobile Topbar */}
        <div className="md:hidden flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">BGTPeople</h2>
          <button onClick={() => setIsOpen(true)}>
            <Menu className="text-white" />
          </button>
        </div>

        {/* <div className="bg-[#1f1f1f] rounded-2xl shadow-lg p-6 border border-red-700"> */}
        {children}
        {/* </div> */}
      </main>
    </div>
  );
}
