import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import axios from "axios";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";

const statusStyles = {
  Present: "bg-green-800 text-green-300",
  Absent: "bg-red-800 text-red-300",
  Remote: "bg-yellow-800 text-yellow-300",
};

const getMonthOptions = () => {
  const options = [];
  const now = new Date();
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), i, 1);
    options.push({
      label: format(date, "MMMM yyyy"),
      value: `${date.getFullYear()}-${String(i + 1).padStart(2, "0")}`,
    });
  }
  return options;
};

// Add shimmer effect for skeleton loader
const shimmerStyle = `
  .shimmer {
    position: relative;
    overflow: hidden;
  }
  .shimmer::after {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(90deg, rgba(55,65,81,0) 0%, rgba(255,255,255,0.13) 50%, rgba(55,65,81,0) 100%);
    animation: shimmer-move 1.2s infinite;
  }
  @keyframes shimmer-move {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;

// Skeleton loader for attendance page
const AttendanceSkeleton = () => (
  <div>
    {/* Summary Cards Skeleton */}
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 animate-pulse">
      {[1,2,3].map((_,i) => (
        <div key={i} className="bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 shadow-xl rounded-2xl p-6 text-center backdrop-blur-sm">
          <div className="h-4 w-32 mx-auto bg-gray-700 shimmer rounded mb-4" />
          <div className="h-10 w-16 mx-auto bg-gray-700 shimmer rounded" />
        </div>
      ))}
    </div>
    {/* Table Skeleton */}
    <div className="overflow-x-auto bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 rounded-2xl shadow-lg animate-pulse">
      <table className="min-w-full text-sm">
        <thead className="bg-gradient-to-br from-[#0e1219] via-[#0c1014] to-[#12192a] text-gray-300">
          <tr>
            <th className="px-4 py-2 text-left">Date</th>
            <th className="px-4 py-2 text-left">Status</th>
            <th className="px-4 py-2 text-left">Working Hours</th>
            <th className="px-4 py-2 text-left">Remarks</th>
          </tr>
        </thead>
        <tbody>
          {[...Array(5)].map((_,i) => (
            <tr key={i}>
              <td className="px-4 py-2"><div className="h-4 w-24 bg-gray-700 shimmer rounded" /></td>
              <td className="px-4 py-2"><div className="h-4 w-20 bg-gray-700 shimmer rounded" /></td>
              <td className="px-4 py-2"><div className="h-4 w-16 bg-gray-700 shimmer rounded" /></td>
              <td className="px-4 py-2"><div className="h-4 w-28 bg-gray-700 shimmer rounded" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default function AttendanceEmployee() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1); // Reset to first page on filter change
  }, [fromDate, toDate, selectedMonth]);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstanceEmployee.get(
          `/attendance/all-attendance`,
          {
            withCredentials: true,
          }
        );
        setAttendanceData(data.attendanceHistory || []);
      } catch (error) {
        console.error("");
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  // ✅ Filter logic
  const filtered = attendanceData.filter((item) => {
    const itemDate = new Date(item.date);
    if (fromDate && toDate) {
      return itemDate >= new Date(fromDate) && itemDate <= new Date(toDate);
    }
    if (selectedMonth) {
      const [year, month] = selectedMonth.split("-");
      return (
        itemDate.getFullYear() === parseInt(year) &&
        itemDate.getMonth() === parseInt(month) - 1
      );
    }
    return true;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginatedData = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const handlePrev = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handleNext = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));

  const totalDaysWorked = filtered.filter(
    (item) => item.status === "present" && item.workingHours > 1
  ).length;
  const totalLeaves = filtered.filter(
    (item) => item.status === "absent"
  ).length;
  const lateMarks = filtered.filter((item) =>
    item.checkInCheckOut?.some(
      (log) => log.checkIn && new Date(log.checkIn).getHours() > 10
    )
  ).length;

  return (
    <>
      <style>{shimmerStyle}</style>
      <SidebarLayoutEmployee>
        <div className="p-2 sm:p-6 text-white">
          <h2 className="text-2xl font-bold mb-6 text-gray-300 mt-4">
            My Attendance
          </h2>

          {/* Filter Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Filter by Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setFromDate("");
                  setToDate("");
                }}
                className="w-full bg-transparent border border-gray-600 p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option className="bg-gray-900" value="">
                  Select Month
                </option>
                {getMonthOptions().map((opt) => (
                  <option
                    className="bg-gray-900"
                    key={opt.value}
                    value={opt.value}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                From
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setSelectedMonth("");
                }}
                className="w-full bg-transparent border border-gray-600 p-2 rounded-lg text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                To
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setSelectedMonth("");
                }}
                className="w-full bg-transparent border border-gray-600 p-2 rounded-lg text-sm text-white"
              />
            </div>
          </div>

          {loading ? <AttendanceSkeleton /> : (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 shadow-xl rounded-2xl p-6 text-center backdrop-blur-sm">
                  <h4 className="text-gray-400 text-sm font-medium mb-2">
                    Total Days Worked
                  </h4>
                  <p className="text-3xl font-semibold text-green-400">
                    {totalDaysWorked}
                  </p>
                </div>
                <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 shadow-xl rounded-2xl p-6 text-center backdrop-blur-sm">
                  <h4 className="text-gray-400 text-sm font-medium mb-2">
                    Total Leaves
                  </h4>
                  <p className="text-3xl font-semibold text-red-400">{totalLeaves}</p>
                </div>
                <div className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 shadow-xl rounded-2xl p-6 text-center backdrop-blur-sm">
                  <h4 className="text-gray-400 text-sm font-medium mb-2">
                    Late Marks
                  </h4>
                  <p className="text-3xl font-semibold text-yellow-300">
                    {lateMarks}
                  </p>
                </div>
              </div>

              {/* Attendance Table */}
              <div className="overflow-x-auto bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] border border-gray-700 rounded-2xl shadow-lg">
                <table className="min-w-full text-sm">
                  <thead className="bg-gradient-to-br  from-[#0e1219] via-[#0c1014] to-[#12192a] text-gray-300">
                    <tr>
                      <th className="px-4 py-2 text-left">Date</th>
                      <th className="px-4 py-2 text-left">Status</th>
                      <th className="px-4 py-2 text-left">Working Hours</th>
                      <th className="px-4 py-2 text-left">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center py-4 text-gray-500">
                          No records found for selected date range.
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map(({ date, status, workingHours }, index) => (
                        <tr
                          key={index}
                          className="border-t border-gray-700 hover:bg-[#292929]"
                        >
                          <td className="px-4 py-2">
                            {format(new Date(date), "yyyy-MM-dd")}
                          </td>
                          <td className="px-4 py-2">
                            {status ? (
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[status]}`}
                              >
                                {status}
                              </span>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td className="px-4 py-2">{workingHours || "-"}</td>
                          <td className="px-4 py-2">
                            {status === "Remote"
                              ? "Remote Work"
                              : status === "Absent"
                              ? "Not Available"
                              : "-"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6">
                  <button
                    onClick={handlePrev}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
                  >
                    Prev
                  </button>
                  <span className="text-gray-400 text-sm">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={handleNext}
                    disabled={currentPage === totalPages}
                    className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </SidebarLayoutEmployee>
    </>
  );
}
