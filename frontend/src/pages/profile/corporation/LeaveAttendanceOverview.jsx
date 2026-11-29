import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  FaCalendarAlt,
  FaClock,
  FaUserClock,
  FaCheckCircle,
} from "react-icons/fa";
import SidbarForCompany from "../../layout/SidbarForCompany";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";

const LeaveAttendanceOverview = () => {
  const [leaveStats, setLeaveStats] = useState({});
  const [attendanceStats, setAttendanceStats] = useState({
    date: "",
    departmentWiseAttendance: [],
  });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const observerRef = useRef();

  const fetchAttendanceSummary = async (pageNo) => {
    setLoading(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      const res = await axiosInstance.get(
        `/company/dept-wise-attendance?date=${today}&page=${pageNo}&limit=4`
      );

      const { data } = res.data;

      const combined = [
        ...(data.employees.data || []),
        ...(data.managers.data || []),
      ];

      const departmentWise = combined.map((item) => ({
        department: item.department,
        present: item.present,
        absent: item.absent,
      }));

      setAttendanceStats((prev) => ({
        date: data.date,
        departmentWiseAttendance: [
          ...prev.departmentWiseAttendance,
          ...departmentWise,
        ],
      }));

      const empHasMore = data.employees.currentPage < data.employees.totalPages;
      const mgrHasMore = data.managers.currentPage < data.managers.totalPages;

      if (!empHasMore && !mgrHasMore) setHasMore(false);
    } catch (error) {
      console.error("Attendance fetch error:", error?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceSummary(page);
  }, [page]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage((prev) => prev + 1);
        }
      },
      {
        threshold: 1.0,
      }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [hasMore, loading]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const { data } = await axiosInstance.get("/company/monthly-report");
        setLeaveStats(data.data || []);
        console.log(data);
      } catch (error) {
        const message = error?.resposne?.data?.message;
        console.log(message);
      }
    };
    fetchEmployees();
  }, []);

  return (
    <SidbarForCompany>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-sidebar-box border border-gray-700 rounded-2xl p-6 text-white shadow-xl w-full"
      >
        <h2 className="text-2xl font-bold mb-6">
          📩 Leave & Attendance Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-box-dark rounded-xl p-4 flex items-center gap-4 border border-gray-600">
            <FaCalendarAlt className="text-blue-400 text-3xl" />
            <div>
              <p className="text-gray-400 text-sm">Total Leaves (This Month)</p>
              <h3 className="text-lg font-semibold">
                {leaveStats.totalLeaveRequests}
              </h3>
            </div>
          </div>
          <div className="bg-box-dark rounded-xl p-4 flex items-center gap-4 border border-gray-600">
            <FaClock className="text-yellow-400 text-3xl" />
            <div>
              <p className="text-gray-400 text-sm">Late Entries</p>
              <h3 className="text-lg font-semibold">
                {leaveStats.totalLateEntries}
              </h3>
            </div>
          </div>
          <div className=" rounded-xl p-4 flex items-center gap-4 border border-gray-600">
            <FaUserClock className="text-red-400 text-3xl" />
            <div>
              <p className="text-gray-400 text-sm">Total Absents</p>
              <h3 className="text-lg font-semibold">
                {leaveStats.totalAbsents}
              </h3>
            </div>
          </div>
          bg-box-dark
        </div>

        {/* Department-Wise Breakdown */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span role="img" aria-label="chart">
              📊
            </span>
            Department-wise Attendance
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            {attendanceStats?.departmentWiseAttendance?.map((dept, idx) => (
              <div
                key={idx}
                className="bg-gradient-to-br from-[#1f2937] to-[#111827] border border-gray-700 rounded-2xl p-5 shadow-md hover:scale-[1.02] transition-transform"
              >
                <div className="mb-2 text-lg font-bold text-white capitalize">
                  {dept.department}
                </div>
                <div className="flex justify-between text-sm">
                  <div className="text-green-400 font-medium">✅ Present</div>
                  <div className="text-green-300 font-semibold">
                    {dept.present}
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <div className="text-red-400 font-medium">❌ Absent</div>
                  <div className="text-red-300 font-semibold">
                    {dept.absent}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {loading && (
            <div className="flex justify-center mt-6">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          <div ref={observerRef} className="h-10"></div>
        </div>

        <div>
          <h3 className="text-xl font-semibold mb-4">
            📝 Leave Approval Requests
          </h3>
          <div className="space-y-3">
            {leaveStats?.leaveRequests?.map((req, idx) => (
              <div
                key={idx}
                className="bg-box-dark border border-gray-700 rounded-lg px-4 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-white">{req.name}</p>
                  <p className="text-sm text-gray-400">
                    {req.reason} •{" "}
                    {new Date(req.fromDate).toLocaleDateString("en-GB")} to{" "}
                    {new Date(req.toDate).toLocaleDateString("en-GB")}
                  </p>
                </div>
                {/* <div className="flex gap-2">
                  <button className="bg-green-600 hover:bg-green-700 text-sm px-3 py-1 rounded-full">
                    <FaCheckCircle />
                    {req?.status}
                  </button>
                  <button className="bg-red-600 hover:bg-red-700 text-sm px-3 py-1 rounded-full">
                    ✖
                  </button>
                </div> */}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </SidbarForCompany>
  );
};

export default LeaveAttendanceOverview;
