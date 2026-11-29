import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaUsers, FaDownload, FaEye } from "react-icons/fa";
import SidbarForCompany from "../../layout/SidbarForCompany";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import { notifyError } from "../../../components/ui/reusable/toast";
import PaginationControls from "../../../components/ui/PaginationControls";

const CompaniesEmployee = () => {
  const [managersList, setManagersList] = useState([]);
  const [departmentsList, setDepartmentsList] = useState([]);

  const [employees, setEmployees] = useState([]);
  const [filters, setFilters] = useState({
    manager: "",
    department: "",
    status: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const queryParams = new URLSearchParams({
          page: currentPage,
          ...(filters.manager && { managerName: filters.manager }),
          ...(filters.department && { department: filters.department }),
          ...(filters.status && { status: filters.status }),
        }).toString();

        const { data } = await axiosInstance.get(
          `/company/employee-details-manager?${queryParams}`,
          { withCredentials: true }
        );

        if (data.success) {
          const employeesData = data.data || [];
          setEmployees(employeesData);
          setTotalPages(data.pagination.totalPages);

          const uniqueManagers = [
            ...new Set(
              employeesData
                .map((e) => e.onboardedByManager)
                .filter((name) => !!name)
            ),
          ];
          setManagersList(uniqueManagers);

          const uniqueDepartments = [
            ...new Set(
              employeesData
                .map((e) => e.employeeDepartment)
                .filter((dept) => !!dept)
            ),
          ];
          setDepartmentsList(uniqueDepartments);
        }
      } catch (error) {
        notifyError("Fetch error:", error);
      }
    };

    fetchEmployees();
  }, [filters, currentPage]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
    setCurrentPage(1);
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const downloadCSV = () => {
    const csv = [
      ["Name", "Email", "Manager", "Department", "Status"],
      ...employees.map((emp) => [
        emp.employeeName,
        emp.employeeEmail,
        emp.onboardedByManager,
        emp.employeeDepartment,
        emp.status,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "employees.csv";
    a.click();
  };

  return (
    <SidbarForCompany>
      <div className="bg-gradient-to-br from-black via-gray-900 to-black min-h-screen text-white px-4 py-8 font-sans">
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl font-extrabold flex items-center justify-center gap-3">
            <FaUsers className="text-3xl" /> Employees
          </h1>
          <p className="text-gray-400">All employees across managers</p>
        </motion.div>

        <div className="max-w-7xl mx-auto space-y-6">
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
                {managersList.map((manager, index) => (
                  <option key={index} value={manager}>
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
                {departmentsList.map((dept, index) => (
                  <option key={index} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>

              <select
                name="status"
                onChange={handleFilterChange}
                className="bg-[#2a2a2a] text-white px-4 py-2 rounded-md border border-gray-600"
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button
              onClick={downloadCSV}
              className="flex items-center cursor-pointer gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md text-sm"
            >
              <FaDownload /> Download CSV
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="overflow-x-auto bg-sidebar-box border border-gray-700 rounded-xl shadow-lg"
          >
            <table className="min-w-full text-sm text-left text-white">
              <thead className="bg-gray-800 text-gray-300">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Manager</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {employees.length > 0 ? (
                  employees.map((emp, index) => (
                    <tr key={index} className="border-t border-gray-700">
                      <td className="px-6 py-4">{emp?.employeeName}</td>
                      <td className="px-6 py-4">{emp?.employeeEmail}</td>
                      <td className="px-6 py-4">{emp?.onboardedByManager}</td>
                      <td className="px-6 py-4">{emp?.employeeDepartment}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            emp?.status === "Active"
                              ? "bg-green-600 text-white"
                              : "bg-red-600 text-white"
                          }`}
                        >
                          {emp?.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          className="flex items-center cursor-pointer gap-1 text-blue-500 hover:underline text-sm"
                          onClick={() => {
                            setSelectedEmployee(emp);
                            setShowModal(true);
                          }}
                        >
                          <FaEye /> View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-6 text-gray-400">
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {showModal && selectedEmployee && (
              <div className="fixed inset-0 bg-black/90 bg-opacity-50 flex justify-center items-center z-50">
                <div className="bg-sidebar-dark rounded-xl shadow-lg p-6 w-[90%] max-w-md relative">
                  <button
                    className="absolute top-3 right-3 text-gray-500 hover:text-red-600 text-lg font-bold"
                    onClick={() => setShowModal(false)}
                  >
                    ✕
                  </button>
                  <h2 className="text-xl font-semibold text-white mb-4">
                    Employee Details
                  </h2>
                  <div className="space-y-2 text-sm text-white">
                    <p>
                      <strong>Name:</strong> {selectedEmployee.employeeName}
                    </p>
                    <p>
                      <strong>Email:</strong> {selectedEmployee.employeeEmail}
                    </p>
                    <p>
                      <strong>Department:</strong>{" "}
                      {selectedEmployee.employeeDepartment}
                    </p>
                    <p>
                      <strong>Status:</strong>
                      <span
                        className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                          selectedEmployee.status === "Active"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {selectedEmployee.status}
                      </span>
                    </p>
                    <p>
                      <strong>Onboarded By:</strong>{" "}
                      {selectedEmployee.onboardedByManager}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-center mt-6 mb-4">
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                nextPage={nextPage}
                prevPage={prevPage}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </SidbarForCompany>
  );
};

export default CompaniesEmployee;
