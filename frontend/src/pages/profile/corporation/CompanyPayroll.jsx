import React, { useEffect, useState } from "react";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { motion } from "framer-motion";
import { FaMoneyBillWave, FaDownload, FaCog } from "react-icons/fa";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import PayrollSettings from "./PayrollSetting";
import { notifyError } from "../../../components/ui/reusable/toast";

const CompanyPayroll = () => {
  const [payrollData, setPayrollData] = useState([]);
  const [isOpen, setOpen] = useState(false);
  const [filters, setFilters] = useState({ manager: "", department: "", date: "" });
  const [totalFinalSalary, setTotalFinalSalary] = useState(0);

  const fetchPayroll = async () => {
    try {
      const { data } = await axiosInstance.get("/company/all-payrolls");
     
      setPayrollData(data.data || []); // Setting payrolls
      setTotalFinalSalary(data.totalFinalSalary || 0); // Total Salary from backend
    } catch (error) {
      notifyError("Payroll fetch error:", error);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  useEffect(()=>{
    console.log("")
  },[payrollData])

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSetting = () => {
    setOpen(!isOpen);
  };

  const filteredPayroll = payrollData.filter((entry) => {
    let payrollMonth = "";
    if (entry?.date && !isNaN(new Date(entry.date))) {
      payrollMonth = new Date(entry.date).toISOString().slice(0, 7); // yyyy-mm
    }
    
    return (
      (filters.manager === "" || entry.managerId?.name === filters.manager) &&
      (filters.department === "" || entry.employeeId?.jobInfo?.department === filters.department) &&
      (filters.date === "" || payrollMonth === filters.date)
    );
  });
  

  const downloadCSV = () => {
    const csv = [
      ["Employee", "Manager", "Department", "Date", "Final Salary"],
      ...filteredPayroll.map((entry) => [
        entry.employeeId?.jobInfo?.name || "N/A",
        entry.managerId?.name || "N/A",
        entry.employeeId?.jobInfo?.department || "N/A",
        new Date(entry.date).toLocaleDateString(),
        entry.finalSalary || 0,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "payroll_report.csv";
    a.click();
  };

  return (
    <SidbarForCompany>
      {!isOpen && (
        <div className="bg-gradient-to-br from-black via-gray-900 to-black min-h-screen text-white px-4 py-8 font-sans">
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-10"
          >
            <h1 className="text-4xl font-extrabold flex items-center justify-center gap-3">
              <FaMoneyBillWave className="text-3xl" /> Payroll Summary
            </h1>
            <p className="text-gray-400">Monthly payroll overview and management</p>
          </motion.div>

          <div className="max-w-7xl mx-auto space-y-6">
            {/* Filters + Download */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap gap-4 items-center justify-between bg-[#1f1f1f] p-4 rounded-xl border border-gray-700"
            >
              <div className="flex gap-4 flex-wrap">
                <select
                  name="manager"
                  onChange={handleFilterChange}
                  className="bg-[#2a2a2a] text-white px-4 py-2 rounded-md border border-gray-600"
                >
                  <option value="">All Managers</option>
                  {/* Dynamic Manager Options */}
                  {Array.from(new Set(payrollData.map(p => p.managerId?.name).filter(Boolean))).map((manager, idx) => (
                    <option key={idx} value={manager}>
                      {manager}
                    </option>
                  ))}
                </select>

                <select
                  name="department"
                  onChange={handleFilterChange}
                  className="bg-[#2a2a2a] text-white px-4 py-2 rounded-md border border-gray-600"
                >
                  <option value="">All Departments</option>
                  {/* Dynamic Department Options */}
                  {Array.from(new Set(payrollData.map(p => p.employeeId?.jobInfo?.department).filter(Boolean))).map((dept, idx) => (
                    <option key={idx} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>

                <input
                  type="month"
                  name="date"
                  onChange={handleFilterChange}
                  className="bg-[#2a2a2a] text-white px-4 py-2 rounded-md border border-gray-600"
                />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={downloadCSV}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm"
                >
                  <FaDownload /> Download CSV
                </button>
                <button
                  onClick={handleSetting}
                  className="flex items-center gap-2 bg-gray-700 hover:bg-gray-800 px-4 py-2 rounded-md text-sm"
                >
                  <FaCog /> Payroll Settings
                </button>
              </div>
            </motion.div>

            {/* Summary Cards */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              <div className="bg-[#1f1f1f] p-6 rounded-xl border border-gray-700">
                <h2 className="text-lg font-semibold text-gray-300">Total Salary Disbursed</h2>
                <p className="text-2xl font-bold text-white mt-2">
                  ₹ {totalFinalSalary.toLocaleString()}
                </p>
              </div>
              <div className="bg-[#1f1f1f] p-6 rounded-xl border border-gray-700">
                <h2 className="text-lg font-semibold text-gray-300">Pay Cycle</h2>
                <p className="text-white mt-2">1st - 30th of every month</p>
              </div>
              <div className="bg-[#1f1f1f] p-6 rounded-xl border border-gray-700">
                <h2 className="text-lg font-semibold text-gray-300">Bonuses & Deductions</h2>
                <p className="text-white mt-2">Managed via Payroll Settings</p>
              </div>
            </motion.div>

            {/* Payroll Table */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="overflow-x-auto bg-[#1f1f1f] border border-gray-700 rounded-xl"
            >
              <table className="min-w-full table-auto text-left text-sm text-white">
                <thead className="bg-[#2a2a2a] text-gray-300 uppercase">
                  <tr>
                    <th className="px-6 py-3">Employee</th>
                    <th className="px-6 py-3">Manager</th>
                    <th className="px-6 py-3">Department</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Final Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayroll.length > 0 ? (
                    filteredPayroll.map((entry, idx) => (
                      <tr
                        key={idx}
                        className="border-b border-gray-700 hover:bg-[#2a2a2a] transition-colors"
                      >
                        <td className="px-6 py-4">{entry.employeeId?.jobInfo?.name || "N/A"}</td>
                        <td className="px-6 py-4">{entry.managerId?.name || "N/A"}</td>
                        <td className="px-6 py-4">{entry.employeeId?.jobInfo?.department || "N/A"}</td>
                        <td className="px-6 py-4">{new Date(entry.date).toLocaleDateString()}</td>
                        <td className="px-6 py-4">₹ {entry.finalSalary?.toLocaleString() || 0}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 text-center text-gray-400">
                        No payroll data available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </motion.div>
          </div>
        </div>
      )}

      {isOpen && <PayrollSettings isOpen={isOpen} setOpen={setOpen} />}
    </SidbarForCompany>
  );
};

export default CompanyPayroll;
