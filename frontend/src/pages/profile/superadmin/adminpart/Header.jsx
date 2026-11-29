// import React, { useState } from "react";
// import AdminTable from "./AdminTable";
// import AdminModal from "./AdminModal";
// import SuspendAdminModal from "./SuspendAdminModal";
// import ResetPasswordModal from "./ResetPasswordModal";
// import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";
// import axiosInstance from "../../../../components/ui/reusable/axiosInstance";
// import { useEffect } from "react";

// const Header = () => {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);
//   const [isResetModalOpen, setIsResetModalOpen] = useState(false);
//   const [selectedAdmin, setSelectedAdmin] = useState(null);

//   const [admins, setAdmins] = useState([]);

//   console.log(admins);

//   const fetchAllAdmins = async () => {
//     try {
//       const { data } = await axiosInstance.get("/admin/all-super-admin", {
//         withCredentials: true,
//       });

//       if (data.success) {
//         setAdmins(
//           data.data.map((admin, index) => ({
//             id: admin._id || index,
//             name: admin.name,
//             email: admin.email,
//             role: admin.role,
//             status: admin.status,
//           }))
//         );
//       } else {
//         console.error("Failed to fetch admins");
//       }
//     } catch (error) {
//       console.error("Error fetching admins:", error);
//     }
//   };

//   useEffect(() => {
//     fetchAllAdmins();
//   }, []);

//   const handleAdmin = (newAdmin) => {
//     const updatedAdmins = [...admins, { id: admins.length + 1, ...newAdmin }];
//     setAdmins(updatedAdmins);
//   };

//   const handleSuspendClick = (admin) => {
//     setSelectedAdmin(admin);
//     setIsSuspendModalOpen(true);
//   };

//   const confirmSuspend = () => {
//     setAdmins((prev) =>
//       prev.map((a) =>
//         a.id === selectedAdmin.id ? { ...a, status: "Suspended" } : a
//       )
//     );
//     setIsSuspendModalOpen(false);
//     setSelectedAdmin(null);
//   };

//   const handleResetClick = (admin) => {
//     setSelectedAdmin(admin);
//     setIsResetModalOpen(true);
//   };

//   const handleResetConfirm = (email) => {
//     console.log("Reset link sent to:", email);
//     setIsResetModalOpen(false);
//     setSelectedAdmin(null);
//   };

//   return (
//     <SidebarLayoutAdmin>
//       <div className="h-svh bg-gray-800 text-white p-6">
//         <div className="flex items-center justify-between mb-6">
//           <h1 className="text-3xl font-bold">Admin User Management</h1>
//           <button
//             onClick={() => setIsModalOpen(true)}
//             className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-all text-sm"
//           >
//             + Add Admin
//           </button>
//         </div>

//         <AdminTable
//           data={admins}
//           onSuspendClick={handleSuspendClick}
//           onResetClick={handleResetClick}
//         />

//         <AdminModal
//           isOpen={isModalOpen}
//           onClose={() => setIsModalOpen(false)}
//           onSave={handleAdmin}
//         />

//         <SuspendAdminModal
//           isOpen={isSuspendModalOpen}
//           onClose={() => setIsSuspendModalOpen(false)}
//           onConfirm={confirmSuspend}
//           adminName={selectedAdmin?.name}
//         />

//         <ResetPasswordModal
//           isOpen={isResetModalOpen}
//           onClose={() => setIsResetModalOpen(false)}
//           onSend={handleResetConfirm}
//           adminEmail={selectedAdmin?.email}
//         />
//       </div>
//     </SidebarLayoutAdmin>
//   );
// };

// export default Header;

import {
  HiOutlineBriefcase,
  HiOutlineUserGroup,
  HiOutlineOfficeBuilding,
  HiOutlineX,
  HiOutlineChartBar,
  HiOutlineExclamation,
  HiOutlineChevronRight,
  HiOutlineCalendar,
  HiOutlineArrowSmUp,
  HiOutlineArrowSmDown,
} from "react-icons/hi";
import SidebarLayoutAdmin from "../../../layout/SidebarLayoutAdmin";
import { useState } from "react";
import { useEffect } from "react";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";
import CompanyGrowthChart from "./CompanyGrowthChart";
import CompanyActivityChart from "./CompanyActivityChart";

const StatCard = ({ title, value, icon, trend, trendType }) => {
  return (
    <div className="card fluffy-border">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-gray-400 font-medium">{title}</h3>
        <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold mb-1">{value}</p>
          {trend && (
            <div
              className={`flex items-center text-sm ${
                trendType === "increase" ? "text-green-400" : "text-red-400"
              }`}
            >
              {trendType === "increase" ? (
                <HiOutlineArrowSmUp />
              ) : (
                <HiOutlineArrowSmDown />
              )}
              <span>{trend}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Header = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [inactiveCompanies, setInactiveCompanies] = useState([]);
  const [growthStats, setGrowthStats] = useState([]);
  const [activityStats, setActivityStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const { data } = await axiosInstance.get("/company/analytics");
        setGrowthStats(data.data.growthStats);
        setActivityStats(data.data.activityStats);
      } catch (error) {
        console.error("Failed to fetch chart data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  useEffect(() => {
    const fetchInactiveCompanies = async () => {
      try {
        const { data } = await axiosInstance.get("/company/Inactive-companies");
        setInactiveCompanies(data.data);
      } catch (error) {
        console.error(error.message);
      }
    };

    fetchInactiveCompanies();
  }, []);

  useEffect(() => {
    const fetchRecentCompanies = async () => {
      try {
        const { data } = await axiosInstance.get("/company/recent-companies");
        setCompanies(data.data);
      } catch (error) {
        console.error(error.message);
      }
    };

    fetchRecentCompanies();
  }, []);
  useEffect(() => {
    console.log("component render");
    const fetchDashboard = async () => {
      try {
        const { data } = await axiosInstance.get("/company/dashboard-stats");
        console.log(data);
        setDashboardData(data.data);
      } catch (error) {
        console.error(error.message);
      }
    };

    fetchDashboard();
  }, []);

  console.log(dashboardData);
  // const dashboardData = {
  //   overview: {
  //     companies: {
  //       total: 5,
  //       active: 4,
  //       trend: "+12%",
  //       trendType: "increase",
  //     },
  //     users: {
  //       total: 546,
  //       active: 523,
  //       trend: "+3.4%",
  //       trendType: "increase",
  //     },
  //     departments: {
  //       total: 28,
  //       trend: "+5%",
  //       trendType: "increase",
  //     },
  //     registrations: {
  //       pending: 2,
  //       trend: "-25%",
  //       trendType: "decrease",
  //     },
  //   },
  //   companyGrowth: [75, 125, 225, 175, 125, 225, 175, 275, 375, 250, 375, 475],
  //   monthlyActivity: [12, 19, 15, 22, 18, 25, 30, 35, 25, 38, 42, 45],
  //   recentCompanies: [
  //     {
  //       id: 1,
  //       name: "TechCorp Solutions",
  //       logo: "https://ui-avatars.com/api/?name=TS&background=0D8ABC&color=fff&size=40",
  //       status: "active",
  //       employeeCount: 156,
  //       registeredDate: "2023-05-15T10:30:00",
  //     },
  //     {
  //       id: 2,
  //       name: "Global Innovations Inc.",
  //       logo: "https://ui-avatars.com/api/?name=GI&background=27AE60&color=fff&size=40",
  //       status: "active",
  //       employeeCount: 98,
  //       registeredDate: "2023-04-30T14:45:00",
  //     },
  //     {
  //       id: 3,
  //       name: "Creative Digital Agency",
  //       logo: "https://ui-avatars.com/api/?name=CD&background=8E44AD&color=fff&size=40",
  //       status: "inactive",
  //       employeeCount: 37,
  //       registeredDate: "2023-04-05T09:15:00",
  //     },
  //   ],
  //   pendingApprovals: [
  //     {
  //       id: 4,
  //       name: "Sunrise Technologies",
  //       logo: "https://ui-avatars.com/api/?name=ST&background=F39C12&color=fff&size=40",
  //       contactEmail: "admin@sunrisetech.com",
  //       contactPhone: "+1 (555) 789-3210",
  //       submittedDate: "2023-05-17T14:25:00",
  //     },
  //     {
  //       id: 5,
  //       name: "Blue Ocean Consulting",
  //       logo: "https://ui-avatars.com/api/?name=BO&background=3498DB&color=fff&size=40",
  //       contactEmail: "contact@blueocean.co",
  //       contactPhone: "+1 (555) 456-7890",
  //       submittedDate: "2023-05-18T09:10:00",
  //     },
  //   ],
  //   recentActivities: [
  //     {
  //       id: 1,
  //       action: "New company registered",
  //       company: "TechCorp Solutions",
  //       time: "2 hours ago",
  //       icon: <HiOutlineOfficeBuilding className="text-blue-500" />,
  //     },
  //     {
  //       id: 2,
  //       action: "New manager added",
  //       company: "Global Innovations Inc.",
  //       time: "5 hours ago",
  //       icon: <HiOutlineUserGroup className="text-green-500" />,
  //     },
  //     {
  //       id: 3,
  //       action: "Company status changed to inactive",
  //       company: "Creative Digital Agency",
  //       time: "1 day ago",
  //       icon: <HiOutlineX className="text-red-500" />,
  //     },
  //     {
  //       id: 4,
  //       action: "Company profile updated",
  //       company: "TechCorp Solutions",
  //       time: "2 days ago",
  //       icon: <HiOutlineBriefcase className="text-purple-500" />,
  //     },
  //     {
  //       id: 5,
  //       action: "API key generated",
  //       company: "Global Innovations Inc.",
  //       time: "2 days ago",
  //       icon: <HiOutlineKey className="text-yellow-500" />,
  //     },
  //   ],
  // };
  return (
    <SidebarLayoutAdmin>
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>

          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1 text-gray-400">
              <HiOutlineCalendar />
              <span>Last updated: {new Date().toLocaleString()}</span>
            </div>
            <button className="btn btn-primary flex items-center gap-1">
              <HiOutlineChartBar size={16} />
              <span>Generate Reports</span>
            </button>
          </div>
        </div>

        {/* Statistics Summary */}
        {dashboardData && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="Total Companies"
              value={dashboardData.overview?.companies?.total || 0}
              icon={<HiOutlineBriefcase className="text-secondary" size={24} />}
              trend={dashboardData.overview?.companies?.trend}
              trendType={dashboardData.overview?.companies?.trendType}
            />
            <StatCard
              title="Total Managers"
              value={dashboardData.overview?.managers?.total || 0}
              icon={<HiOutlineUserGroup className="text-secondary" size={24} />}
              trend={dashboardData.overview?.managers?.trend}
              trendType={dashboardData.overview?.managers?.trendType}
            />
            <StatCard
              title="Total Employees"
              value={dashboardData.overview?.employees?.total || 0}
              icon={
                <HiOutlineOfficeBuilding className="text-secondary" size={24} />
              }
              trend={dashboardData.overview?.employees?.trend}
              trendType={dashboardData.overview?.employees?.trendType}
            />
            <StatCard
              title="Total Departments"
              value={dashboardData.overview?.departments?.total || 0}
              icon={
                <HiOutlineExclamation className="text-secondary" size={24} />
              }
              trend={dashboardData.overview?.departments?.trend || "0%"}
              trendType={
                dashboardData.overview?.departments?.trendType || "neutral"
              }
            />
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {loading ? (
            <p className="text-gray-400 text-center col-span-2">
              Loading charts...
            </p>
          ) : (
            <>
              <div className="card">
                <h3 className="text-xl font-bold mb-4 pb-2 border-b border-gray-700">
                  Company Growth
                </h3>
                <div className="h-64 bg-primary-light rounded-lg p-2">
                  <CompanyGrowthChart data={growthStats} />
                </div>
              </div>

              <div className="card">
                <h3 className="text-xl font-bold mb-4 pb-2 border-b border-gray-700">
                  Monthly Activity
                </h3>
                <div className="h-64 bg-primary-light rounded-lg p-2">
                  <CompanyActivityChart data={activityStats} />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Recent Companies & Pending Approvals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="card">
            {" "}
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-700">
              <h3 className="text-xl font-bold">Recent Companies</h3>
              <a
                href="/companies"
                className="text-secondary hover:underline flex items-center text-sm"
              >
                View All <HiOutlineChevronRight className="ml-1" />
              </a>
            </div>
            <div className="space-y-4">
              {companies.map((company, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-primary-light rounded-lg hover:bg-primary transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        company.image ||
                        `https://ui-avatars.com/api/?name=${company.companyName}`
                      }
                      alt={`${company.companyName} logo`}
                      className="w-10 h-10 rounded-lg"
                    />
                    <div>
                      <h4 className="font-medium">{company.companyName}</h4>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>{company.employeeCount} employees</span>
                        <span>•</span>
                        <span>{company.managerCount} managers</span>
                        <span>•</span>
                        <span>Registered {company.createdAt}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      company.status === "active"
                        ? "badge-active"
                        : "badge-inactive"
                    }`}
                  >
                    {company.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-700">
              <h3 className="text-xl font-bold">Inactive Companies</h3>
              <span className="badge bg-red-100 text-red-800">
                {inactiveCompanies.length} Inactive
              </span>
            </div>

            <div className="space-y-4">
              {inactiveCompanies.map((company, index) => (
                <div
                  key={index}
                  className="p-4 bg-primary-light rounded-lg transition-colors hover:bg-primary"
                >
                  <div className="flex items-start sm:items-center gap-3 mb-3 flex-col sm:flex-row">
                    <img
                      src={
                        company.image ||
                        "https://ui-avatars.com/api/?name=C&background=555&color=fff"
                      }
                      alt={`${company.companyName} logo`}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="font-medium text-base">
                        {company.companyName}
                      </h4>
                      <p className="text-xs text-gray-400">
                        Registered on {company.createdAt}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-1 gap-x-4 text-sm mt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                      <span className="text-gray-400">Email:</span>
                      <span className="break-all">
                        {company.email || "N/A"}
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1">
                      <span className="text-gray-400">Phone:</span>
                      <span>{company.contactPhone || "N/A"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        {/* <div className="card">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-700">
            <h3 className="text-xl font-bold">Recent Activities</h3>
            <a
              href="/reports"
              className="text-secondary hover:underline flex items-center text-sm"
            >
              View All Activities <HiOutlineChevronRight className="ml-1" />
            </a>
          </div>

          <div className="space-y-4">
            {dashboardData.recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-4 p-3 hover:bg-primary-light rounded-lg transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  {activity.icon}
                </div>

                <div className="flex-1">
                  <p>{activity.action}</p>
                  <p className="text-sm text-gray-400">{activity.company}</p>
                </div>

                <div className="text-sm text-gray-400">{activity.time}</div>
              </div>
            ))}
          </div>
        </div> */}
      </div>
    </SidebarLayoutAdmin>
  );
};

export default Header;
