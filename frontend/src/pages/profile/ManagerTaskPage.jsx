import React, { useEffect, useState } from "react";
import SidebarLayout from "../layout/SidebarLayout";
import axiosInstanceManager from "../../components/ui/reusable/axiosInstanceManager";
import { Link } from "react-router-dom";
import { notifyError, notifySuccess } from "../../components/ui/reusable/toast";

const ManagerTaskPage = () => {
  const [taskSummaries, setTaskSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterDate, setFilterDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams();
        queryParams.append("page", page);
        queryParams.append("limit", 10);
        if (filterDate) queryParams.append("date", filterDate);
        if (searchTerm.trim()) queryParams.append("search", searchTerm.trim());
        if (selectedStatus) queryParams.append("status", selectedStatus);
        const res = await axiosInstanceManager.get(
          `/taskSummary/team-task?${queryParams.toString()}`
        );
        setTaskSummaries(res.data.data);
        setTotalPages(Math.ceil(res.data.total / 10));
      } catch (error) {
        console.log("");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [page, filterDate, searchTerm, selectedStatus]);

  const statusUpdateHandler = async (summaryId, taskIndex, status) => {
    try {
      const { data } = await axiosInstanceManager.put(
        "/taskSummary/task-summary/update-status",
        {
          summaryId,
          taskIndex,
          status,
        }
      );
      if (data.success) {
        notifySuccess(data.message);
        const refreshed = await axiosInstanceManager.get(
          `/taskSummary/team-task?page=${page}&limit=10`
        );
        setTaskSummaries(refreshed.data.data);
      }
    } catch (error) {
      const message = error?.response?.data?.message;

      notifyError(message);
    }
  };

  return (
    <SidebarLayout>
      <div className="bg-box-dark p-4 sm:p-6 rounded-xl shadow text-white max-w-full">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4 flex-wrap">
          <h2 className="text-xl font-bold text-gray-300 whitespace-nowrap">
            Employee Task Summary
          </h2>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            {/* Search Input */}
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Employee..."
              className="bg-box-dark text-white border border-gray-700 focus:border-gray-500 focus:ring-2 focus:ring-blue-500/30 p-2 rounded-md text-sm transition w-full sm:w-48 outline-none"
            />

            {/* Date Filter */}
            <input
              type="date"
              value={filterDate}
              onChange={(e) => {
                setFilterDate(e.target.value);
                setPage(1);
              }}
              className="date-dark"
            />

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPage(1);
              }}
              className="bg-box-dark text-white border border-gray-700 p-2 rounded-md text-sm"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In-Progress">In-Progress</option>
              <option value="Completed">Completed</option>
              <option value="Review">Review</option>
              <option value="Blocked">Blocked</option>
              <option value="Waiting-Feedback">Waiting-Feedback</option>
            </select>
          </div>
        </div>

        {/* 🔁 Table / Data Display */}
        {loading ? (
          <div className="flex justify-center items-center min-h-[120px]">
            <p className="text-gray-300 animate-pulse">Loading...</p>
          </div>
        ) : taskSummaries.length === 0 ? (
          <div className="flex justify-center items-center min-h-[120px]">
            <p className="text-gray-400">No task summaries found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-800">
            <table className="min-w-[600px] w-full text-sm ">
              <thead>
                <tr className="text-gray-300  text-left border-b border-gray-700 bg-box-dark">
                  <th className="py-2 pr-4 font-semibold pl-3">Employee</th>
                  <th className="py-2 pr-4 font-semibold">Email</th>
                  <th className="py-2 pr-4 font-semibold">Date</th>
                  <th className="py-2 pr-4 font-semibold">Project</th>
                  <th className="py-2 pr-4 font-semibold">Status</th>
                  <th className="py-2 pr-4 font-semibold">Update Status</th>
                  <th className="py-2 pr-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {taskSummaries.map((summary) =>
                  summary.tasks.map((task, index) => (
                    <tr
                      key={`${summary._id}-${index}`}
                      className="border-b border-gray-700 hover:bg-[#1e293b] transition"
                    >
                      <td className="py-3 pr-4 flex items-center pl-2 gap-3 min-w-[160px]">
                        <img
                          src={
                            summary.employeeId?.profileImage?.url ||
                            "/photo4.png"
                          }
                          alt={summary.employeeId?.jobInfo?.name}
                          className="w-8 h-8 rounded-full object-cover border border-gray-600 shadow-sm"
                        />
                        <span className="truncate max-w-[100px]">
                          {summary.employeeId?.jobInfo?.name}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-gray-300 min-w-[180px] truncate max-w-[160px]">
                        {summary.employeeId?.jobInfo?.email}
                      </td>
                      <td className="py-3 pr-4 text-gray-400 min-w-[110px]">
                        {new Date(summary.date).toLocaleDateString()}
                      </td>
                      <td className="py-3 pr-4 min-w-[120px]">
                        {task.projectName || "-"}
                      </td>
                      <td className="py-3 pr-4 text-yellow-400 font-medium">
                        {task.status}
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          defaultValue={task.status}
                          onChange={(e) =>
                            statusUpdateHandler(
                              summary._id,
                              index,
                              e.target.value
                            )
                          }
                          className="bg-gray-800 text-white border border-gray-600 px-2 py-1 rounded text-sm"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In-Progress">In-Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Review">Review</option>
                          <option value="Blocked">Blocked</option>
                          <option value="Waiting-Feedback">
                            Waiting-Feedback
                          </option>
                        </select>
                      </td>
                      <td className="py-3 pr-4 min-w-[120px]">
                        <Link
                          to={`/manager-task/task-details-page/${summary._id}`}
                          className="bg-blue-500/30 cursor-pointer hover:bg-blue-700 text-white px-4 py-1 rounded text-xs font-semibold shadow-sm transition"
                        >
                          Task Details
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* 📄 Pagination */}
            <div className="flex flex-wrap justify-center mt-4 gap-2 px-2 pb-2">
              <button
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded bg-gray-700 text-white text-sm disabled:opacity-50 hover:bg-gray-600 transition"
              >
                Prev
              </button>

              <button
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={page === totalPages}
                className="px-3 py-1 rounded bg-gray-700 text-white text-sm disabled:opacity-50 hover:bg-gray-600 transition"
              >
                Next
              </button>
            </div>
            <div className="flex flex-wrap justify-center mt-4 gap-2 px-2 pb-2">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`px-3 py-1 rounded text-sm font-medium border border-transparent transition focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
                    page === i + 1
                      ? "bg-blue-600 text-white shadow"
                      : "bg-gray-600 text-gray-200 hover:bg-gray-500"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
};

export default ManagerTaskPage;
