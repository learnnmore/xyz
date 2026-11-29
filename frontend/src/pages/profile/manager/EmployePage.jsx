import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SidebarLayout from "../../layout/SidebarLayout";
import { motion } from "framer-motion";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import { useDispatch } from "react-redux";
import { setManagerEmployees } from "@redux/managerSlice";
import { useSelector } from "react-redux";

const EmployePage = () => {
  const [search, setSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [sortOption, setSortOption] = useState("az");
  const [currentPage, setCurrentPage] = useState(1);
 

  const employeesPerPage = 6;

  const employees= useSelector((state)=>state.manager.employees);

  

 

  const departments = [
    "All",
    ...new Set(employees.map((emp) => emp.designation)),
  ];

  const filteredEmployees = employees
    .filter(
      (emp) =>
        emp.name.toLowerCase().includes(search.toLowerCase()) &&
        (selectedDepartment === "All" || emp.designation === selectedDepartment)
    )
    .sort((a, b) => {
      if (sortOption === "az") return a.name.localeCompare(b.name);
      if (sortOption === "za") return b.name.localeCompare(a.name);
      if (sortOption === "department")
        return a.designation.localeCompare(b.designation);
      return 0;
    });

  const totalPages = Math.ceil(filteredEmployees.length / employeesPerPage);
  const indexOfLast = currentPage * employeesPerPage;
  const indexOfFirst = indexOfLast - employeesPerPage;
  const currentEmployees = filteredEmployees.slice(indexOfFirst, indexOfLast);

  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };
  const totalEmployees = employees.length;
  const fieldWiseCount = employees.reduce((acc, emp) => {
    acc[emp.designation] = (acc[emp.designation] || 0) + 1;
    return acc;
  }, {});

  return (
    <SidebarLayout>
      <div className="min-h-screen bg-sidebar-dark text-white py-6 px-4 font-sans">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h1 className="text-4xl font-extrabold text-white">
            Employee Directory
          </h1>
          <p className="text-gray-400 mt-2">
            Search, filter, and view your team's details
          </p>
        </motion.div>

        {/* Summary */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <div className="bg-box-dark rounded-2xl shadow-lg border border-gray-700 p-6 mb-6">
            <p className="text-base font-semibold text-blue-100 mb-3">
              Total Employees: {totalEmployees}
            </p>
            <div className="flex flex-wrap gap-3">
              {Object.entries(fieldWiseCount).map(([role, count]) => (
                <span
                  key={role}
                  className="bg-blue-800/20 text-blue-200 text-sm px-3 py-1 rounded-full"
                >
                 {role}: {count}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <div className="bg-box-dark rounded-2xl shadow-lg border border-gray-700 p-6 flex flex-col md:flex-row items-center gap-4 mb-6">
            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-sidebar-dark text-white border border-gray-600 rounded-md px-4 py-2 w-full md:w-1/3 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
            />
            <select
              value={selectedDepartment}
              onChange={(e) => {
                setSelectedDepartment(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-sidebar-dark text-white border border-gray-600 rounded-md px-4 py-2 w-full md:w-1/4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {departments.map((dept, idx) => (
                <option className="bg-box-dark text-black" key={idx} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="bg-sidebar-dark text-white border border-gray-600 rounded-md px-4 py-2 w-full md:w-1/4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option className="bg-box-dark text-black" value="az">Sort A-Z</option>
              <option className="bg-box-dark text-black" value="za">Sort Z-A</option>
              <option className="bg-box-dark text-black" value="department">Sort by Department</option>
            </select>
          </div>
        </motion.div>

        {/* Employee Cards */}
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {currentEmployees.map((emp) => (
              <Link
                to={`/employees-details/employee-details`}
                key={emp?._id}
                state={{employee:emp}}
                className="bg-box-dark rounded-2xl shadow-lg border border-gray-700 hover:shadow-xl transition-all duration-200 p-5"
              >
                
                {/* <div className="flex items-start mb-3">
                  <img src={emp.profileImage} alt="" />
                  <h3 className="text-lg font-semibold text-white">
                    {emp?.name}
                  </h3>
                </div>
                <div className="flex flex-col justify-start items-start">
                  <p className="text-sm max-w-full text-gray-300 truncate">{emp?.email}</p>
                  <p className="text-xs text-gray-500">
                    {emp?.designation || "No Department"}
                  </p>
                </div> */}

<motion.div
      initial={{ opacity: 0, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      
      className="flex items-center gap-4 md:gap-8 bg-none p-4 rounded-xl shadow hover:shadow-lg transition-all"
   
    >
      
      <img
        src={emp.profileImage || "/th.webp"}
        alt="Employee Profile"
        className="w-16 h-16 rounded-full border-2 border-white object-cover"
      />
      <div >
        <h3 className="text-white font-semibold text-lg">{emp.name}</h3>
        <p className="text-gray-400">{emp.designation}</p>
        <p className="text-gray-500 text-xs my-1"> {emp.email}</p>
         
      </div>
    </motion.div>

              </Link>
            ))}
          </div>
        </motion.div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-10">
            <button
              onClick={goToPrevPage}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-4 py-2 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
            >
              <FaArrowLeft /> Prev
            </button>
            <span className="text-gray-400 text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-4 py-2 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
            >
              Next <FaArrowRight />
            </button>
          </div>
        )}

        {/* Empty State */}
        {filteredEmployees?.length === 0 && (
          <p className="text-center text-gray-500 mt-10">No employees found.</p>
        )}
      </div>
    </SidebarLayout>
  );
};

export default EmployePage;
