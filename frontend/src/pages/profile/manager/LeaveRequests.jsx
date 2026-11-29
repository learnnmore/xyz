import SidebarLayout from "../../layout/SidebarLayout";
import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";

export default function LeaveRequests() {
  const [statusFilter, setStatusFilter] = useState("All");
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
const requestsPerPage = 1;

const filtered = useMemo(() => {
  if (statusFilter === "All") {
    return leaveRequests; 
  } else {
    return leaveRequests.filter((emp) =>
      emp.leaves.some(
        (leave) => leave.status.toLowerCase() === statusFilter.toLowerCase()
      )
    );
  }
}, [leaveRequests, statusFilter]);




const paginatedData = useMemo(() => {
  const startIndex = (currentPage - 1) * requestsPerPage;
  const endIndex = startIndex + requestsPerPage;
  return filtered.slice(startIndex, endIndex);
}, [filtered, currentPage]);


  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  useEffect(() => {
    const fetchLeaveRequests = async () => {
      try {
        const { data } = await axiosInstanceManager.get("/manager/all-emp-leaves");
        if (data.success) {
          setLeaveRequests(data.data);
        }
      } catch (error) {
        // notifyError("Error fetching leave requests:");
      } finally {
        setLoading(false);
      }
    };
    fetchLeaveRequests();
  }, []);



  const getStatusBadge = (status) => {
    const base = "px-3 py-1 text-xs font-semibold rounded-full";
    if (status === "Pending")
      return (
        <span className={`${base} bg-yellow-700/30 text-yellow-400`}>
          Pending
        </span>
      );
    if (status === "Approved")
      return (
        <span className={`${base} bg-green-700/30 text-green-400`}>
          Approved
        </span>
      );
    if (status === "Rejected")
      return (
        <span className={`${base} bg-red-700/30 text-red-400`}>Rejected</span>
      );
    return <span className={base}>{status}</span>;
  };

  const updateLeaveStatus = async (leaveId, status) => {
    try {
      const { data } = await axiosInstanceManager.patch(
        `/manager/${leaveId}/decision`,
        {
          status,
        }
      );
      
  
      if (data.success) {
        notifySuccess(data.message);
  
        // Update the leave status in the nested leaves array
        setLeaveRequests((prevRequests) =>
          prevRequests.map((emp) => ({
            ...emp,
            leaves: emp.leaves.map((req) =>
              req._id === leaveId
                ? { ...req, status: status, updatedAt: new Date().toISOString() }
                : req
            ),
          }))
        );
      } else {
        const errorMessage = data.message || "Something went wrong!";
        // notifyError(errorMessage);
      }
    } catch (error) {
      // console.error(error.message);
  
      // const errorMessage =
      //   error.response?.data?.message || "Something went wrong!";
      // notifyError(errorMessage);
    }
  };
  

  // if (loading) {
  //   return <div>Loading...</div>;
  // }

  return (
    <SidebarLayout role="admin">
      <div className="h-full bg-gradient-to-br from-black via-[#111827] to-black text-white p-6">
        {/* Header */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-4xl font-bold text-white">Leave Requests</h2>
          <p className="text-gray-400 mt-1">
            Manage and review all employee leave requests
          </p>
        </motion.div>

        {/* Filter */}
        <div className=" border border-gray-700 rounded-2xl p-6 mb-6 shadow-lg max-w-md mx-auto">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Filter by Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-box-dark text-white border border-gray-800 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option className="bg-box-dark text-black" value="All">All</option>
            <option className="bg-box-dark text-black" value="Pending">Pending</option>
            <option className="bg-box-dark text-black" value="Approved">Approved</option>
            <option className="bg-box-dark text-black" value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-gray-700 bg-box-dark shadow-lg">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800 text-gray-300 text-sm">
              <tr>
                <th className="py-3 px-4 text-left">Employee</th>
                <th className="py-3 px-4 text-left">Leave Type</th>
                <th className="py-3 px-4 text-left">Dates</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData?.length == 0 && <div className="ml-4 my-2">no leave data found</div>}
              {paginatedData.map((emp) =>
                emp.leaves.map((req, index) => (
                  <tr
                    key={req._id} // Leave request _id as the key
                    className="border-t border-gray-800 hover:bg-[#2a2a2a] transition"
                  >
                    {index === 0 && (
                      <td
                        rowSpan={emp.leaves.length}
                        className="py-3 px-4 text-white"
                      >
                        {emp.name}
                      </td>
                    )}
                    <td className="py-3 px-4 text-gray-300">{req.leaveType}</td>
                    <td className="py-3 px-4 text-gray-300">
                      {`${formatDate(req.fromDate)} to ${formatDate(
                        req.toDate
                      )}`}
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(req.status)}</td>
                    <td className="py-3 px-4 space-x-2">
                    { req.status == "Pending" ?
                    
                  (  <div className="flex space-x-4">
                    <button
                        onClick={() => updateLeaveStatus(req._id, "Approved")}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-sm cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => updateLeaveStatus(req._id, "Rejected")}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-sm cursor-pointer"
                      >
                        Reject
                      </button>
</div>):(<div>not allowed</div>)

                    }
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-8 flex justify-center">
          <nav className="flex items-center space-x-2">
          {Array.from({ length: Math.ceil(filtered.length / requestsPerPage) }, (_, i) => i + 1).map((page) => (
  <button
    key={page}
    onClick={() => setCurrentPage(page)}
    className={`w-9 h-9 text-sm rounded-full border ${
      page === currentPage
        ? "bg-blue-600 text-white border-blue-500"
        : "text-gray-400 border-gray-600 hover:bg-gray-700"
    }`}
  >
    {page}
  </button>
))}

          </nav>
        </div>
      </div>
    </SidebarLayout>
  );
}
