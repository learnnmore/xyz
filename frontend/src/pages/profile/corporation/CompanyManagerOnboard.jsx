import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Input } from "@ui/Input";
import { Button } from "@ui/Button";
import { UserPlus, Pencil, Trash2, EyeOff, Eye } from "lucide-react";
import SidbarForCompany from "@layout/SidbarForCompany";
import { data, useNavigate } from "react-router-dom";

import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";

export default function CompanyManagerOnboard() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    department: "",
    domain: "",
    password: "",
    confirmPassword: "",
    managerId: "",
    location: "",
  });

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("new");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const [selectedManagerEmployees, setSelectedManagerEmployees] = useState([]);
  const [viewingManagerName, setViewingManagerName] = useState("");
  const [showEmployeesModal, setShowEmployeesModal] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");
  const [employeeCurrentPage, setEmployeeCurrentPage] = useState(1);
  const [employeeTotalPages, setEmployeeTotalPages] = useState(1);
  const [viewingManagerId, setViewingManagerId] = useState("");

  useEffect(() => {
  const delayDebounce = setTimeout(() => {
    const fetchManagers = async () => {
      try {
        const res = await axiosInstance.get(
          `/company/manager-employee-details?page=${currentPage}&search=${search}`,
          { withCredentials: true }
        );

        if (res.data.success) {
          setManagers(res.data.data);
          setTotalPages(res.data.pagination.totalPages);
        }
      } catch (error) {
        const message = error?.response?.data?.message;
        console.error(message);
      }
    };

    fetchManagers();
  }, 500); 

  return () => clearTimeout(delayDebounce);
}, [search, currentPage]);

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "password") {
      evaluatePasswordStrength(value);
    }
  };

  const evaluatePasswordStrength = (password) => {
    let strength = "Weak";
    if (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[\d]/.test(password) &&
      /[@$!%*?&#]/.test(password)
    ) {
      strength = "Strong";
    } else if (password.length >= 6 && /[\d]/.test(password)) {
      strength = "Medium";
    }
    setPasswordStrength(strength);
  };

  const generateUserId = async () => {
    try {
      const { data } = await axiosInstance.get("/company/generate-id");

      if (data.success) {
        const generatedId = data.id;

        setFormData((prev) => ({
          ...prev,
          managerId: generatedId,
        }));
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
      notifyError(message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      notifyError("Passwords do not match.");
      return;
    }

    if (passwordStrength === "Weak") {
      notifyError("Password is too weak.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await axiosInstance.post(
        "/company/manager-onboarding",
        formData,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        notifySuccess("Manager onboarded successfully");
        navigate(0);
      }
    } catch (error) {
      const message = error?.response?.data?.message || "Something went wrong.";
      notifyError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // const navigate = useNavigate();
  // let editManager = () => {
  //   navigate("/company-onboard/edit-manager");
  // };

  const handleViewEmployees = async (managerId, managerName, page = 1) => {
    try {
      const res = await axiosInstance.get(
        `/company/employee-under-manager/${managerId}?page=${page}`,
        { withCredentials: true }
      );

      if (res.data.success) {
        setSelectedManagerEmployees(res.data.data);
        setViewingManagerId(managerId);
        setViewingManagerName(managerName);
        setEmployeeCurrentPage(res.data.pagination.currentPage);
        setEmployeeTotalPages(res.data.pagination.totalPages);
        setShowEmployeesModal(true);
      } else {
        notifyError("Failed to fetch employees");
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
      notifyError(message);
    }
  };

  return (
    <SidbarForCompany>
      <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white p-6 space-y-12">
        <div className="flex justify-center gap-4 mb-6">
          <Button
            onClick={() => setActiveTab("new")}
            className={`px-6 py-2 cursor-pointer rounded-lg ${
              activeTab === "new" ? "bg-blue-600" : "bg-gray-700"
            }`}
          >
            New Onboarding
          </Button>
          <Button
            onClick={() => setActiveTab("existing")}
            className={`px-6 py-2 cursor-pointer rounded-lg ${
              activeTab === "existing" ? "bg-blue-600" : "bg-gray-700"
            }`}
          >
            Existing Managers
          </Button>
        </div>

        {activeTab === "new" && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl mx-auto bg-sidebar-dark p-8 rounded-2xl shadow-xl border border-gray-700"
          >
            <h2 className="text-3xl font-bold text-center flex items-center justify-center gap-2 mb-6">
              <UserPlus className="w-7 h-7 text-blue-400" /> Onboard Manager
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Input
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  className="bg-[#111827] outline-none  border border-gray-600 text-white"
                  required
                />
                <Input
                  name="email"
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                  className="bg-[#111827] border outline-none border-gray-600 text-white"
                  required
                />
                <Input
                  name="phoneNumber"
                  placeholder="Phone Number"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="bg-[#111827] outline-none border border-gray-600 text-white"
                  required
                />
                <div className="relative w-full">
                  <Input
                    name="managerId"
                    placeholder="Manager ID"
                    value={formData.managerId}
                    onChange={handleChange}
                    className="bg-[#111827] outline-none border border-gray-600 text-white pr-24"
                    required
                  />
                  <button
                    type="button"
                    onClick={generateUserId}
                    className="absolute top-1/2 -translate-y-1/2 right-2 bg-blue-600 text-white cursor-pointer px-3 py-1 rounded text-sm hover:bg-blue-700 transition"
                  >
                    Generate
                  </button>
                </div>
                <Input
                  name="department"
                  placeholder="Department"
                  value={formData.department}
                  onChange={handleChange}
                  className="bg-[#111827] outline-none border border-gray-600 text-white"
                />
                <Input
                  name="domain"
                  placeholder="Domain"
                  value={formData.role}
                  onChange={handleChange}
                  className="bg-[#111827] outline-none border border-gray-600 text-white"
                />

                <div className="relative w-full">
                  <Input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="bg-[#111827] outline-none border border-gray-600 text-white pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute cursor-pointer top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-white transition"
                  >
                    {showPassword ? (
                      <EyeOff className="text-black" size={18} />
                    ) : (
                      <Eye size={18} className="text-black" />
                    )}
                  </button>
                </div>

                <div className="relative w-full">
                  <Input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm Password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="bg-[#111827] outline-none border border-gray-600 text-white pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute cursor-pointer top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-white transition"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} className="text-black" />
                    ) : (
                      <Eye size={18} className="text-black" />
                    )}
                  </button>
                </div>

                <Input
                  name="location"
                  type="text"
                  placeholder="Location"
                  value={formData.location}
                  onChange={handleChange}
                  className="bg-[#111827] outline-none border border-gray-600 text-white"
                />
              </div>

              {formData.password && (
                <p
                  className={`text-sm mt-1 ${
                    passwordStrength === "Strong"
                      ? "text-green-400"
                      : passwordStrength === "Medium"
                      ? "text-yellow-400"
                      : "text-red-400"
                  }`}
                >
                  Strength: {passwordStrength}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className={`w-full text-white py-2 px-4 cursor-pointer rounded-lg transition duration-300 ${
                  loading
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {loading ? "Adding..." : "Add Manager"}
              </Button>
            </form>
          </motion.div>
        )}

        {activeTab === "existing" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-sidebar-dark p-8 rounded-2xl shadow-xl border border-gray-700"
          >
            <h2 className="text-2xl font-bold mb-4">👥 Existing Managers</h2>

            <div className="mb-6">
              <Input
                placeholder="Search manager by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-[#111827] border border-gray-600 text-white"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full bg-[#111827] text-left border border-gray-700 rounded-lg">
                <thead className="text-sm text-gray-300 border-b border-gray-700">
                  <tr>
                    <th className="py-3 px-4">Manager Email</th>
                    <th className="py-3 px-4">Manager Name</th>
                    <th className="py-3 px-4">Total Employees</th>
                    <th className="py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {managers.length > 0 ? (
                    managers.map((manager) => (
                      <tr
                        key={manager?.manager?.id}
                        className="border-b border-gray-800 hover:bg-[#2c2c2c] transition"
                      >
                        <td className="py-3 px-4">{manager?.manager?.email}</td>
                        <td className="py-3 px-4">{manager?.manager?.name}</td>
                        <td className="py-3 px-4">{manager?.employeeCount}</td>
                        <td className="py-3 px-4 flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              handleViewEmployees(
                                manager?.manager?.id,
                                manager?.manager?.name
                              )
                            }
                            className="text-blue-400 cursor-pointer hover:text-blue-600"
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-4 px-4 text-center text-gray-500"
                      >
                        No managers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Section */}
            <div className="mt-6 flex justify-center items-center flex-wrap gap-2">
              <Button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="bg-gray-700 cursor-pointer text-white px-3 py-1 rounded"
              >
                Prev
              </Button>

              {[...Array(totalPages)].map((_, index) => {
                const page = index + 1;
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 cursor-pointer rounded border transition ${
                      currentPage === page
                        ? "bg-blue-600 text-white border-blue-700"
                        : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <Button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="bg-gray-700 cursor-pointer text-white px-3 py-1 rounded"
              >
                Next
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      {showEmployeesModal && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
        >
          <div className="bg-box-dark p-6 rounded-xl border border-gray-700 shadow-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-white">
                Employees under {viewingManagerName}
              </h3>
              <Button
                onClick={() => setShowEmployeesModal(false)}
                className="bg-red-500 cursor-pointer hover:bg-red-600 text-white p-2 rounded"
              >
                Close
              </Button>
            </div>

            {selectedManagerEmployees.length > 0 ? (
              <>
                <table className="min-w-full bg-[#111827] text-left border border-gray-700 rounded-lg">
                  <thead className="text-sm text-gray-300 border-b border-gray-700">
                    <tr>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Department</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedManagerEmployees.map((emp) => (
                      <tr
                        key={emp._id}
                        className="border-b border-gray-800 hover:bg-[#2c2c2c] transition"
                      >
                        <td className="py-3 px-4">{emp.jobInfo?.name}</td>
                        <td className="py-3 px-4">{emp.jobInfo?.email}</td>
                        <td className="py-3 px-4">
                          {emp.personalInfo?.phoneNumber || "-"}
                        </td>
                        <td className="py-3 px-4">{emp.jobInfo?.department}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-6 flex flex-wrap justify-center items-center gap-2">
                  <button
                    disabled={employeeCurrentPage === 1}
                    onClick={() =>
                      handleViewEmployees(
                        viewingManagerId,
                        viewingManagerName,
                        employeeCurrentPage - 1
                      )
                    }
                    className="bg-gray-700 cursor-pointer text-white px-3 py-1 rounded disabled:opacity-50"
                  >
                    Prev
                  </button>

                  {Array.from(
                    { length: employeeTotalPages },
                    (_, idx) => idx + 1
                  ).map((num) => (
                    <button
                      key={num}
                      onClick={() =>
                        handleViewEmployees(
                          viewingManagerId,
                          viewingManagerName,
                          num
                        )
                      }
                      className={`px-3 py-1 cursor-pointer rounded ${
                        num === employeeCurrentPage
                          ? "bg-blue-600 text-white font-semibold"
                          : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                      }`}
                    >
                      {num}
                    </button>
                  ))}

                  <button
                    disabled={employeeCurrentPage === employeeTotalPages}
                    onClick={() =>
                      handleViewEmployees(
                        viewingManagerId,
                        viewingManagerName,
                        employeeCurrentPage + 1
                      )
                    }
                    className="bg-gray-700 cursor-pointer text-white px-3 py-1 rounded disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </>
            ) : (
              <p className="text-gray-400">
                No employees found for this manager.
              </p>
            )}
          </div>
        </motion.div>
      )}
    </SidbarForCompany>
  );
}
