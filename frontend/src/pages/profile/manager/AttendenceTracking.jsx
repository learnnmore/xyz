import React, { useEffect, useState } from "react";
import SidebarLayout from "../../layout/SidebarLayout";
import { Calendar } from "lucide-react";
import { motion } from "framer-motion";


import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import usePagination from "../../../hooks/usePagination";
import PaginationControls from "../../../components/ui/PaginationControls";

export default function AttendanceTracking() {
  const [date, setDate] = useState(()=>{
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localDate = new Date(today.getTime() - offset * 60 * 1000);
    return localDate.toISOString().split("T")[0];
  }
  );

  const [employeeFilter, setEmployeeFilter] = useState("All Employees");
  const [selectedAttendance, setSelectedAttendance] = useState(null);

  const [attendanceData, setAttendanceData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [originalDataList, setOriginalDataList] = useState([]);

 



  const [loading, setLoading] = useState(true);

  const statusOptions = ["present", "absent"];

  const handleStatusChange = (id, newStatus) => {
    setAttendanceData((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, status: newStatus } : emp))
    );
  };

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        const res = await axiosInstanceManager.get("/manager/all-emp-attendance");
        const result = res.data.teamAttendanceHistory;
        
       
        const transformedData = result.flatMap((employee) =>
          employee.attendanceHistory.map((entry) => ({
            id: `${employee.employeeId}-${entry.date}`,
            name: employee.employeeName,
            date: entry.date,
            status: entry.status,
          }))
        );
     
  
        setAttendanceData(transformedData);
        setOriginalData(transformedData);
        setOriginalDataList(result);

      } catch (error) {
        notifyError(error.message);
      } finally {
        setLoading(false);
      }
    };
  
    fetchAttendance();
  }, []);
  
  const filteredData = attendanceData.filter(
    (item) =>
      (employeeFilter === "All Employees" || item.name === employeeFilter) &&
      (!date || item.date === date)
  );

   const {
    currentPage,
    totalPages,
    nextPage,
    prevPage,
    paginatedData,
  } = usePagination(filteredData, 5);

  // const filteredData = attendanceData.filter((item) => {
  //   const matchesEmployee =
  //     employeeFilter === "All Employees" ||
  //     item.name.toLowerCase().includes(employeeFilter.toLowerCase());
  //   const matchesDate = !date || item.date === date;
  
  //   return matchesEmployee && matchesDate;
  // });
  

  const allEmployeeNames = [
    "All Employees",
    ...new Set(attendanceData.map((e) => e.name)),
  ];

  const handleUpdateAttendance = async (emp) => {
    try {
      const employeeId = emp.id.split("-")[0]; 
      const date = emp.date;
      const status = emp.status;
  
      const { data } = await axiosInstanceManager.put(
        `/manager/update-attendance/${employeeId}/${date}`,
        {
          status,
        }
      );
  
      if (data.success) {
        notifySuccess(data.message);
  
        setOriginalData((prev) =>
          prev.map((e) => (e.id === emp.id ? { ...e, status } : e))
        );
      } else {
        notifyError(data.error || "Something went wrong");
      }
    } catch (error) {
      console.error(
        "Update failed",
        error.response?.data?.message || error.message
      );
      notifyError(error.response?.data?.message || "Update failed");
    }
  };

  const handleViewDetails = (emp) => {
    // Extract employeeId and date
    const employeeId = emp.id.split("-")[0];
    const date = emp.date;
  
    // Find from original fetched data
    const foundEmployee = originalDataList.find((e) => e.employeeId === employeeId);
    if (foundEmployee) {
      const attendanceRecord = foundEmployee.attendanceHistory.find((att) => att.date === date);
      if (attendanceRecord) {
        setSelectedAttendance({
          name: foundEmployee.employeeName,
          date: attendanceRecord.date,
          status: attendanceRecord.status,
          remarks: attendanceRecord.remarks,
          workingHours: attendanceRecord.workingHours,
          checkInCheckOut: attendanceRecord.checkInCheckOut,
        });
      }
    }
  };
  


  const AttendanceModal = ({ selectedAttendance, setSelectedAttendance, allData }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 3;
  
    if (!selectedAttendance) return null;
  
    const totalPages = Math.ceil(selectedAttendance.checkInCheckOut.length / recordsPerPage);
    const startIndex = (currentPage - 1) * recordsPerPage;
    const paginatedData = selectedAttendance.checkInCheckOut.slice(startIndex, startIndex + recordsPerPage);
  
    return (
      <div className="fixed inset-0 bg-black/90  bg-opacity-70 flex items-center justify-center z-50 transition-opacity duration-300">
        <div className="bg-box-dark text-gray-200 rounded-lg p-6 max-w-2xl w-full relative shadow-lg">
          <button
            onClick={() => setSelectedAttendance(null)}
            className="absolute top-4 right-4 text-blue-600 hover:text-black cursor-pointer"
          >
            ✖
          </button>
  
          <h2 className="text-xl font-bold mb-2">{selectedAttendance.name}</h2>
          <p className="mb-2"><strong>Date:</strong> {selectedAttendance.date}</p>
          <p className="mb-2"><strong>Status:</strong> {selectedAttendance.status}</p>
          <p className="mb-2"><strong>Remarks:</strong> {selectedAttendance.remarks}</p>
          <p className="mb-4"><strong>Total Working Hours:</strong> {selectedAttendance.workingHours} hrs</p>
  
          <h3 className="font-semibold mb-2">Check-in & Check-out Details:</h3>
          {paginatedData.map((entry, idx) => (
            <div key={idx} className="border p-2 rounded mb-2 bg-box-dark text-white">
              <p><strong>Check-In Time:</strong> {new Date(entry.checkIn).toLocaleString()}</p>
              <p><strong>Check-In Location:</strong> 
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(entry.checkInLocation.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 underline"
                >
                  {entry.checkInLocation.address}
                </a>
              </p>
              <p><strong>Check-Out Time:</strong> {entry.checkOut ? new Date(entry.checkOut).toLocaleString() : "N/A"}</p>
              <p><strong>Check-Out Location:</strong> {entry.checkOutLocation?.address || "N/A"}</p>
            </div>
          ))}
  
          {/* Pagination Controls */}
        
  
        </div>
      </div>
    );
  };
  

  return (
    <SidebarLayout>
      <div className="h-full bg-gradient-to-br from-black via-[#111827] to-black text-white sm:p-6 font-sans overflow-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h1 className="text-4xl font-extrabold flex items-center justify-center gap-3">
            <Calendar className="text-3xl" /> Attendance Tracking
          </h1>
          <p className="text-gray-400 mt-2">
            Filter and update attendance records
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="bg-box-dark p-4 rounded-2xl shadow-lg border border-gray-700">
            <label className="block mb-2 text-gray-400">Filter by Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-sidebar-dark text-white p-2 rounded-lg border border-gray-600"
            />
          </div>
          <div className="bg-box-dark p-4 rounded-2xl shadow-lg border border-gray-700">
            <label className="block mb-2 text-gray-400">
              Filter by Employee
            </label>
            <select
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
              className="w-full bg-sidebar-dark text-white p-2 rounded-lg border border-gray-600"
            >
              {allEmployeeNames.map((name, i) => (
                <option  className="bg-sidebar-dark text-black font-semibold" key={i} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="bg-box-dark p-4 rounded-2xl shadow-lg border border-gray-700">
            <label className="block mb-2 text-gray-400">
              Import Attendance (CSV)
            </label>
            <input
              type="file"
              accept=".csv"
              className="w-full bg-sidebar-dark text-white p-2 rounded-lg border border-gray-600"
            />
          </div>
        </motion.div>

        {/* Table */}
        <motion.div
          className="max-w-6xl mx-auto bg-boxr-dark rounded-2xl shadow-lg border border-gray-700 overflow-x-scroll md:overflow-hidden "
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <table className="md:min-w-full text-left overflow-x-auto">
            <thead className="bg-sidebar-dark">
              <tr>
                <th className="px-4 py-3 text-sm text-gray-400">Date</th>
                <th className="px-4 py-3 text-sm text-gray-400">Employee</th>
                <th className="px-4 py-3 text-sm text-gray-400">Status</th>
          
               
                <th className="px-4 py-3 text-sm text-gray-400">Report</th>
                {/* Action column */}
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((emp) => {
                const original = originalData.find((e) => e.id === emp?.id);
                const isModified = original && emp.status !== original.status;

                return (
                  <tr key={emp?.id} className="border-b border-gray-700">
                    <td className="px-4 py-4 text-white">{emp?.date}</td>
                    <td className="px-4 py-4 text-white">{emp?.name}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          emp?.status === "present"
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                  
                    <td className="px-4 py-4">
                    <button
  onClick={() => handleViewDetails(emp)}
  className="bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition"
>
  View
</button>
 </td>

                  </tr>
                );
              })}

              {filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-6 text-center text-gray-400"
                  >
                    No attendance data found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </motion.div>

        {/* Pagination */}
        <motion.div
          className="flex justify-center space-x-3 mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
         {totalPages > 1 && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          nextPage={nextPage}
          prevPage={prevPage}
        />
      )}
        </motion.div>
      </div>



  <AttendanceModal 
  selectedAttendance={selectedAttendance} 
  setSelectedAttendance={setSelectedAttendance} 
  allData={originalDataList} 
  />

    </SidebarLayout>
  );
}
