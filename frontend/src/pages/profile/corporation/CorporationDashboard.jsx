import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FaUsers,
  FaUserTie,
  FaMoneyBillWave,
  FaCalendarCheck,
  FaEnvelopeOpenText,
  FaPlus,
} from "react-icons/fa";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import { Link } from "react-router-dom";
import SidbarForCompany from "../../layout/SidbarForCompany";

const CorporationDashboard = () => {
  const [employeeCount, setEmployeeCount] = useState(0);
  const [managerCount, setManagerCount] = useState(0);
  const [payrollTotal, setPayrollTotal] = useState(0);
  const [attendanceRate, setAttendanceRate] = useState(0);
  const [leaveRequests, setLeaveRequests] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await axiosInstance.get("/company/dashboard");

        setEmployeeCount(res.data?.totalEmployees || 0);
        setManagerCount(res.data?.totalManagers || 0);
        setAttendanceRate(res.data?.totalAttendanceRate || 0);
        setLeaveRequests(res.data?.pendingLeaveRequests || 0);
        setPayrollTotal(15000);
      } catch (error) {
        console.error("");
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      label: "Total Employees",
      value: employeeCount,
      icon: <FaUsers className="text-blue-400" />,
    },
    {
      label: "Total Managers",
      value: managerCount,
      icon: <FaUserTie className="text-green-400" />,
    },
    // {
    //   label: "Monthly Payroll",
    //   value: `₹${payrollTotal}`,
    //   icon: <FaMoneyBillWave className="text-yellow-400" />,
    // },
    {
      label: "Attendance Rate",
      value: `${attendanceRate}%`,
      icon: <FaCalendarCheck className="text-purple-400" />,
    },
    {
      label: "Pending Leaves",
      value: leaveRequests,
      icon: <FaEnvelopeOpenText className="text-pink-400" />,
    },
  ];

  return (
    <>
      <SidbarForCompany>
        <div className="h-fit bg-gradient-to-br from-black via-[#111827] to-black text-white px-4 py-10">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <h1 className="text-4xl font-extrabold">Company Dashboard</h1>
            <p className="text-gray-400 mt-2">Overview of your organization</p>
          </motion.div>

          <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats.map((stat, idx) => (
              <motion.div
                key={idx}
                className="bg-box-dark border border-gray-700 rounded-2xl p-6 flex items-center gap-4 shadow-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="text-3xl">{stat.icon}</div>
                <div>
                  <p className="text-sm text-gray-400">{stat.label}</p>
                  <h2 className="text-2xl font-bold">{stat.value}</h2>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Quick Links */}
          <motion.div
            className="max-w-6xl mx-auto mt-10 bg-box-dark p-6 rounded-2xl border border-gray-700 shadow-lg"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-xl font-semibold mb-4 text-blue-100">
              Quick Actions
            </h2>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/company-onboard"
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-lg flex items-center gap-2 text-white transition"
              >
                <FaPlus /> Add Manager
              </Link>
              {/* <Link
              to="/company/onboard-employee"
              className="px-4 py-2 bg-green-700 hover:bg-green-800 rounded-lg flex items-center gap-2 text-white transition"
            >
              <FaPlus /> Onboard Employee
            </Link> */}
            </div>
          </motion.div>
        </div>
      </SidbarForCompany>
    </>
  );
};

export default CorporationDashboard;
