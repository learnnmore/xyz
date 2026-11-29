import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@ui/Dialog";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiLogOut,
  FiSettings,
} from "react-icons/fi";
import { MdSecurity, MdOutlineNotificationsActive } from "react-icons/md";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import { useDispatch, useSelector } from "react-redux";
import {
  clearCompanyProfile,
  setCompanyProfile,
} from "../../../redux/companySlice";
import axios from "axios";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import { Repeat2 } from "lucide-react";

const CompanyProfileSettings = ({ onToggle }) => {
  const [adminProfile, setAdminProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  const profileData = useSelector((state) => state.company.profile);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setError("All fields are required.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password should be at least 6 characters.");
      return;
    }

    setError(""); // clear previous errors
    setLoading(true);

    try {
      const { data } = await axios.put(
        "/change-password",
        {
          currentPassword,
          newPassword,
          confirmNewPassword,
        },
        { withCredentials: true }
      );

      if (data.success) {
        notifySuccess(data.message || "Password changed successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setIsPreviewOpen(false);
      }
    } catch (error) {
      const message = error.response?.data?.message || "Something went wrong";
      notifyError(message);
    } finally {
      setLoading(false);
    }
  };

  function changePassword() {
    return (
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="bg-[#1f1f1f] border border-gray-700 text-white">
          <DialogHeader>
            <DialogTitle className="text-blue-400">Change Password</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <input
              type="password"
              placeholder="Current Password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-white rounded-md"
            />
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-white rounded-md"
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              className="w-full px-3 py-2 bg-gray-900 border border-gray-700 text-white rounded-md"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>

          <div className="mt-6 space-y-3">
            <button
              onClick={handleSubmit}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md"
            >
              Submit
            </button>
            <button
              onClick={() => setIsPreviewOpen(false)}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-md"
            >
              Cancel
            </button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axiosInstance.get("/company/get-profile", {
          withCredentials: true,
        });
        dispatch(setCompanyProfile(data?.admin));
        setAdminProfile(data.admin);
      } catch (error) {
        console.log(error.message);
      }
    };

    fetchProfile();
  }, [dispatch]);

  const [isOpen, setIsOpen] = useState(false);
  const [managerQuery, setManagerQuery] = useState("");
  const [employeeQuery, setEmployeeQuery] = useState("");
  const [managerResults, setManagerResults] = useState([]);
  const [employeeResults, setEmployeeResults] = useState([]);
  const [fromManager, setFromManager] = useState(null);
  const [toManager, setToManager] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (!managerQuery.trim()) return setManagerResults([]);

      try {
        const res = await axiosInstance.get(
          `/company/search-manager?query=${managerQuery}`
        );
        setManagerResults(res.data.data);
      } catch (error) {
        console.error("Manager search error", error);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [managerQuery]);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (!employeeQuery.trim()) return setEmployeeResults([]);
      if (!fromManager) return;

      try {
        const res = await axiosInstance.get(
          `/company/search-employee?query=${employeeQuery}&fromManagerId=${fromManager._id}`
        );
        setEmployeeResults(res.data.data);
      } catch (error) {
        console.error("Employee search error", error);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [employeeQuery, fromManager]);

  const handleManagerSearch = async (e) => {
    setManagerQuery(e.target.value);
  };

  const handleEmployeeSearch = async (e) => {
    setEmployeeQuery(e.target.value);
  };

  const handleSelectManager = (manager) => {
    if (!fromManager) setFromManager(manager);
    else setToManager(manager);
    setManagerQuery("");
    setManagerResults([]);
  };

  const handleSelectEmployee = (emp) => {
    setSelectedEmployee(emp);
    setEmployeeQuery("");
    setEmployeeResults([]);
  };

  const handleToggle = () => {
    const newValue = !isOpen;
    setIsOpen(newValue);
  };

  const handleTransferSubmit = async () => {
    if (!fromManager?._id || !toManager?._id || !selectedEmployee?._id) {
      notifyError(
        "Please select a valid From Manager, To Manager, and Employee."
      );
      return;
    }
    setIsLoading(true);

    try {
      const { data } = await axiosInstance.post("/company/transfer-emp", {
        fromManagerId: fromManager._id,
        toManagerId: toManager._id,
        employeeId: selectedEmployee._id,
      });

      if (data.success) {
        notifySuccess(data.message);
        setIsOpen(false);

        setFromManager(null);
        setToManager(null);
        setSelectedEmployee(null);
        setManagerQuery("");
        setEmployeeQuery("");
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      notifyError(message);
      console.log(message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { data } = await axiosInstance.post("/admin/logout-admin", {
        withCredentials: true,
      });

      if (data.success) {
        notifySuccess("logout successfully");
        dispatch(clearCompanyProfile());
        navigate("/login");
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.log(message);
      notifyError(message);
    }
  };

  const handleLogoutAllSessions = async () => {
    try {
      const { data } = await axiosInstance.post(
        "/admin/logout-all-session",
        null,
        {
          withCredentials: true,
        }
      );
      if (data.success) {
        notifySuccess(data.message);
        dispatch(clearCompanyProfile());
        navigate("/");
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      notifyError(message);
      console.log(message);
    }
  };
  return (
    <SidbarForCompany>
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-box-dark border border-gray-700 rounded-2xl p-6 text-white shadow-xl w-full"
      >
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          ⚙️ Profile & Settings
        </h2>

        {/* Company Admin Profile Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center gap-4">
            <FiUser className="text-blue-400 text-3xl" />
            <div>
              <p className="text-sm text-gray-400">Name</p>
              <p className="font-medium">{adminProfile?.name}</p>
            </div>
          </div>

          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center gap-4">
            <FiMail className="text-green-400 text-3xl" />
            <div>
              <p className="text-sm text-gray-400">Email</p>
              <p className="font-medium">{adminProfile?.email}</p>
            </div>
          </div>

          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center gap-4">
            <FiPhone className="text-yellow-400 text-3xl" />
            <div>
              <p className="text-sm text-gray-400">Phone</p>
              <p className="font-medium">{adminProfile?.contact}</p>
            </div>
          </div>
        </div>

        {/* Settings Section */}
        <div className="space-y-6">
          {/* Change Password */}
          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FiLock className="text-purple-400 text-2xl" />
              <div>
                <p className="font-medium">Change Password</p>
                <p className="text-sm text-gray-400">
                  Update your account password
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsPreviewOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-1 rounded-full text-sm cursor-pointer"
            >
              Update
            </button>
          </div>
          {changePassword()}

          {/* 2FA / Security Questions */}
          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <MdSecurity className="text-red-400 text-2xl" />
              <div>
                <p className="font-medium">2FA / Security Questions</p>
                <p className="text-sm text-gray-400">Enhance login security</p>
              </div>
            </div>
            <NavLink to="/company-setting/two-factor-choice">
              <button className="bg-red-600 cursor-pointer hover:bg-red-700 px-4 py-1 rounded-full text-sm">
                Configure
              </button>
            </NavLink>
          </div>

          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <MdSecurity className="text-red-400 text-2xl" />
              <div>
                <p className="font-medium">Resign </p>
                <p className="text-sm text-gray-400">
                  Approve or reject resign
                </p>
              </div>
            </div>
            <NavLink to="/company-setting/resign-page">
              <button className="bg-red-600 cursor-pointer hover:bg-red-700 px-4 py-1 rounded-full text-sm">
                proceed
              </button>
            </NavLink>
          </div>

          {/* Notification Preferences */}
          {/* <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <MdOutlineNotificationsActive className="text-yellow-400 text-2xl" />
              <div>
                <p className="font-medium">Notification Preferences</p>
                <p className="text-sm text-gray-400">Email & in-app alerts</p>
              </div>
            </div>
            <button className="bg-yellow-600 hover:bg-yellow-700 px-4 py-1 rounded-full text-sm cursor-pointer">
              Manage
            </button>
          </div> */}

          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FiLogOut className="text-gray-400 text-2xl" />
              <div>
                <p className="font-medium">Leave policy</p>
                <p className="text-sm text-gray-400">
                  Update your leave policy
                </p>
              </div>
            </div>

            <Link to="/company-setting/edit-leave-policy">
              <button className="bg-gray-600  hover:bg-gray-700 px-4 py-1 rounded-full text-sm cursor-pointer">
                Edit leave details
              </button>
            </Link>
          </div>

          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Repeat2 className="text-gray-400 w-6 h-6" />
              <div>
                <p className="font-medium">Transfer Employee</p>
                <p className="text-sm text-gray-400">
                  Move employee to another manager
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="transferToggle"
                className="flex items-center cursor-pointer"
              >
                <div className="relative">
                  <input
                    id="transferToggle"
                    type="checkbox"
                    className="sr-only"
                    checked={isOpen}
                    onChange={handleToggle}
                  />
                  <div className="w-10 h-5 bg-gray-600 rounded-full shadow-inner"></div>
                  <div
                    className={`absolute w-5 h-5 bg-blue-500 bottom-0 rounded-full shadow-md transform transition-transform duration-300 ${
                      isOpen ? "translate-x-5" : "translate-x-0"
                    }`}
                  ></div>
                </div>
              </label>
            </div>

            {isOpen && (
              <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                <div className="bg-[#1e1e2f] p-10 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto relative">
                  <button
                    className="absolute cursor-pointer top-4 right-4 text-gray-400 hover:text-white text-xl"
                    onClick={() => setIsOpen(false)}
                  >
                    ✕
                  </button>

                  <h2 className="text-2xl font-bold mb-2 text-blue-400">
                    Transfer Employee Between Managers
                  </h2>
                  <p className="text-gray-400 mb-6">
                    Use the search fields below to find and transfer an employee
                    from one manager to another.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="block mb-2 text-sm font-semibold text-gray-300">
                        Search Manager
                      </label>
                      <input
                        type="text"
                        placeholder="Enter manager name, email, or ID"
                        className="w-full p-3 bg-[#2c2f48] border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={handleManagerSearch}
                        value={managerQuery}
                      />
                      {managerResults.length > 0 && (
                        <div className="absolute z-50 mt-1 w-full bg-[#2c2f48] border border-gray-700 rounded-md shadow-md max-h-40 overflow-y-auto">
                          {managerResults.map((manager) => (
                            <div
                              key={manager._id}
                              className="p-3 hover:bg-[#3a3d5c] text-white cursor-pointer text-sm"
                              onClick={() => handleSelectManager(manager)}
                            >
                              {manager.name} - {manager.email}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="relative">
                      <label className="block mb-2 text-sm font-semibold text-gray-300">
                        Search Employee
                      </label>
                      <input
                        type="text"
                        placeholder="Enter employee name, email, or ID"
                        className="w-full p-3 bg-[#2c2f48] border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onChange={handleEmployeeSearch}
                        value={employeeQuery}
                      />
                      {employeeResults.length > 0 && (
                        <div className="absolute z-50 mt-1 w-full bg-[#2c2f48] border border-gray-700 rounded-md shadow-md max-h-40 overflow-y-auto">
                          {employeeResults.map((emp) => (
                            <div
                              key={emp._id}
                              className="p-3 hover:bg-[#3a3d5c] text-white cursor-pointer text-sm"
                              onClick={() => handleSelectEmployee(emp)}
                            >
                              {emp.name} - {emp.email}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-8 p-5 bg-[#282c3f] border border-gray-700 rounded-xl">
                    <h3 className="text-lg font-semibold text-white mb-4">
                      Selected Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-300">
                      <div>
                        <span className="text-gray-400 block mb-1">
                          From Manager:
                        </span>
                        <span className="font-medium">
                          {fromManager?.name || "N/A"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block mb-1">
                          To Manager:
                        </span>
                        <span className="font-medium">
                          {toManager?.name || "N/A"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block mb-1">
                          Employee:
                        </span>
                        <span className="font-medium">
                          {selectedEmployee?.name || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={handleTransferSubmit}
                      disabled={isLoading}
                      className={`flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition duration-300 ${
                        isLoading
                          ? "opacity-60 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                    >
                      {isLoading && (
                        <svg
                          className="animate-spin h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                          ></path>
                        </svg>
                      )}
                      {isLoading ? "Transferring..." : "Submit Transfer"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Logout Button */}
          {/* <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FiLogOut className="text-gray-400 text-2xl" />
              <div>
                <p className="font-medium">Logout</p>
                <p className="text-sm text-gray-400">Securely sign out</p>
              </div>
            </div>

            <button
              className="bg-gray-600 hover:bg-gray-700 px-4 py-1 rounded-full text-sm cursor-pointer"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div> */}

          <div className="space-y-4">
            {/* Current Logout */}
            <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <FiLogOut className="text-gray-400 text-2xl" />
                <div>
                  <p className="font-medium">Logout</p>
                  <p className="text-sm text-gray-400">Securely sign out</p>
                </div>
              </div>

              <button
                className="bg-gray-600 hover:bg-gray-700 px-4 py-1 rounded-full text-sm cursor-pointer"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>

            {/* New Logout All Sessions */}
            <div className="bg-box-dark-light border border-red-600 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <FiLogOut className="text-red-400 text-2xl" />
                <div>
                  <p className="font-medium text-red-400">
                    Logout All Sessions
                  </p>
                  <p className="text-sm text-gray-400">
                    Force logout from all devices
                  </p>
                </div>
              </div>

              <button
                className="bg-red-600 hover:bg-red-700 px-4 py-1 rounded-full text-sm cursor-pointer text-white"
                onClick={handleLogoutAllSessions}
              >
                Logout All
              </button>
            </div>
          </div>

          <div className="bg-box-dark-light border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FiLogOut className="text-gray-400 text-2xl" />
              <div>
                <p className="font-medium">Plan</p>
                <p className="text-sm text-gray-400">Current plan</p>
              </div>
            </div>

            <Link to="/company-setting/plan">
              <button className="bg-gray-600 hover:bg-gray-700 px-4 py-1 rounded-full text-sm cursor-pointer">
                view plan
              </button>
            </Link>
          </div>
        </div>
      </motion.div>
    </SidbarForCompany>
  );
};

export default CompanyProfileSettings;
