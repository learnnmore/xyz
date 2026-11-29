import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import SidebarLayout from "../../layout/SidebarLayout";
import JsonFormBuilder from "@ui/JsonFormBuilder";
import { motion } from "framer-motion";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";

export default function Payroll() {
  const [payrollHistory, setPayrollHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("create");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const itemsPerPage = 6;

  const fetchPayrollData = async () => {
    try {
      const response = await axiosInstanceManager.get("/country/all-payroll");
      if (Array.isArray(response.data.data)) {
        setPayrollHistory(response.data.data);
      }
    } catch (error) {
      console.log(error.message);
      notifyError("Error fetching payroll data:");
    }
  };

  useEffect(() => {
    fetchPayrollData();
  }, []);

  const handleDeleteHistory = async (payrollId) => {
    try {
      const { data } = await axiosInstanceManager.delete(
        `/country/delete-payroll-records/${payrollId}`
      );

      if (data.success) {
        setPayrollHistory((prev) =>
          prev.filter((entry) => entry.payrollId !== payrollId)
        );
        notifySuccess(data.message);
      }
    } catch (error) {
      notifyError(error.message, "Failed to delete payroll");
    }
  };

  const totalPages = Math.ceil(payrollHistory.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = payrollHistory.slice(indexOfFirstItem, indexOfLastItem);

  const goToPage = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <SidebarLayout>
      <div className="h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white py-6 px-4 font-sans overflow-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h1 className="text-4xl font-extrabold flex items-center justify-center gap-3">
            <Calendar className="text-3xl" /> Payroll Management
          </h1>
          <p className="text-gray-400 mt-2">
            Manage and generate employee payrolls
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 bg-sidebar-dark border border-gray-700 shadow-lg rounded-2xl">
          <div className="flex rounded-2xl">
            {["create", "history"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-center font-medium transition ${
                  activeTab === tab
                    ? "bg-[#0c1221] text-white"
                    : "bg-[#111827] text-gray-400 hover:bg-[#13161e]"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <motion.div
            className="p-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {activeTab === "create" && (
              <div className="space-y-6">
                <JsonFormBuilder />
              </div>
            )}

            {activeTab === "history" && (
              <motion.div
                className="max-w-6xl mx-auto bg-sidebar-dark rounded-2xl shadow-lg border border-gray-700 overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <table className="min-w-full text-left">
                  <thead className="bg-gray-900">
                    <tr>
                      <th className="px-6 py-3 text-sm text-gray-400">Name</th>
                      <th className="px-6 py-3 text-sm text-gray-400">
                        Employee ID
                      </th>
                      <th className="px-6 py-3 text-sm text-gray-400">
                        Country
                      </th>
                      <th className="px-6 py-3 text-sm text-gray-400">
                        Final Salary
                      </th>
                      <th className="px-6 py-3 text-sm text-gray-400">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems.length > 0 ? (
                      currentItems.map((entry) => (
                        <tr
                          key={entry.employeeId + entry.finalSalary}
                          className="border-b border-gray-700"
                        >
                          <td className="px-6 py-4 text-white">
                            {entry.employeeName}
                          </td>
                          <td className="px-6 py-4 text-white">
                            {entry.employeeId}
                          </td>
                          <td className="px-6 py-4 text-white">
                            {entry.country}
                          </td>
                          <td className="px-6 py-4 text-white">
                            {entry.finalSalary}
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() =>
                                handleDeleteHistory(entry.payrollId)
                              }
                              className="px-4 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="5"
                          className="px-6 py-6 text-center text-gray-400"
                        >
                          No payroll history available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div className="flex mb-5 justify-center items-center mt-6 gap-2 text-white">
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-1 rounded ${
                      currentPage === 1
                        ? "bg-gray-600 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    Prev
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => goToPage(page)}
                        className={`px-3 py-1 rounded ${
                          currentPage === page
                            ? "bg-yellow-500 text-black"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 rounded ${
                      currentPage === totalPages
                        ? "bg-gray-600 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }`}
                  >
                    Next
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </SidebarLayout>
  );
}
