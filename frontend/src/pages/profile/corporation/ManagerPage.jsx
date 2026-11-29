import React, { useEffect, useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { FaUserTie, FaSearch, FaFilter, FaPlus } from "react-icons/fa";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { Link } from "react-router-dom";

const ManagerPage = () => {
  const [managers, setManagers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const observerRef = useRef();
  const lockRef = useRef(false);

  const fetchManagerDetails = async (pageNo = 1) => {
    if (loading || !hasMore || lockRef.current) return;

    lockRef.current = true;
    setLoading(true);

    try {
      const { data } = await axiosInstance.get(
        `/company/manager-employee-details?page=${pageNo}&search=${searchQuery}&department=${filterDept}`
      );

      const newManagers = data.data || [];

      if (pageNo === 1) {
        setManagers(newManagers);
      } else {
        setManagers((prev) => [...prev, ...newManagers]);
      }

      setHasMore(newManagers.length > 0);
    } catch (error) {
      console.log("Error fetching manager details:", error);
    } finally {
      setLoading(false);
      lockRef.current = false;
    }
  };

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchManagerDetails(1);
  }, [searchQuery, filterDept]);

  useEffect(() => {
    if (page > 1) fetchManagerDetails(page);
  }, [page]);

  const lastCardRef = useCallback(
    (node) => {
      if (loading) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage((prev) => prev + 1);
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [hasMore, loading]
  );

  return (
    <SidbarForCompany>
      <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white p-6 font-sans">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h1 className="text-4xl font-extrabold flex items-center justify-center gap-3">
            <FaUserTie className="text-3xl" /> Manager Overview
          </h1>
          <p className="text-gray-400 mt-2">
            List of company managers and their team stats
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
            <div className="flex items-center gap-2 w-full sm:w-1/2">
              <FaSearch className="text-gray-400" />
              <input
                type="text"
                placeholder="Search manager..."
                className="w-full bg-sidebar-dark text-white px-3 py-2 rounded-lg border border-gray-600 focus:outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-1/3">
              <FaFilter className="text-gray-400" />
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className="w-full bg-sidebar-dark text-white px-3 py-2 rounded-lg border border-gray-600"
              >
                <option value="">All Departments</option>
                <option value="HR">HR</option>
                <option value="Tech">Tech</option>
                <option value="Sales">Sales</option>
              </select>
            </div>
            <Link to={"/company-onboard"}>
              {" "}
              <button className="bg-blue-600 cursor-pointer hover:bg-blue-700 transition px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold">
                <FaPlus /> Add Manager
              </button>
            </Link>
          </div>

          {/* Manager Cards */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {managers.map((mgr, idx) => {
              const isLast = idx === managers.length - 1;

              return (
                <motion.div
                  ref={isLast ? lastCardRef : null}
                  key={`${mgr.manager._id}-${idx}`}
                  className="bg-sidebar-dark border border-gray-700 rounded-xl p-5 shadow-lg"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <h2 className="text-lg font-bold text-blue-100">
                    {mgr.manager.name}
                  </h2>
                  <p className="text-gray-400 text-sm">
                    {mgr.manager.department}
                  </p>
                  <p className="text-gray-400 text-sm">
                    Email: {mgr.manager.email}
                  </p>
                  <div className="mt-4 text-sm space-y-1">
                    <p className="text-white font-medium">
                      Employees: {mgr.employeeCount}
                    </p>
                    <p className="text-gray-400">
                      Leaves this month: {mgr.leaveRequestCount}
                    </p>
                    <p className="text-gray-400">
                      Attendance: {mgr.averageAttendanceRate}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Spinner */}
          {loading && (
            <div className="flex justify-center items-center mt-8">
              <div className="h-10 w-10 border-4 border-gray-600 border-t-blue-500 rounded-full animate-spin"></div>
            </div>
          )}

          {/* End Message */}
          {!hasMore && managers.length > 0 && (
            <div className="text-center mt-6 text-gray-600">
              All managers loaded
            </div>
          )}
        </div>
      </div>
    </SidbarForCompany>
  );
};

export default ManagerPage;
