import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiLock, FiLogOut, FiAlertTriangle } from "react-icons/fi";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@ui/Dialog";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import { Link, useNavigate } from "react-router-dom";

const EmployeeSettings = () => {
  const navigate = useNavigate();
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async () => {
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

    try {
      setLoading(true);
      setError("");
      const { data } = await axiosInstance.put(
        "/employee/change-password",
        { currentPassword, newPassword, confirmNewPassword },
        { withCredentials: true }
      );
      if (data.success) {
        notifySuccess(data.message || "Password changed successfully!");
        setIsChangePasswordOpen(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      }
    } catch (error) {
      notifyError(error.response?.data?.message || "Error changing password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayoutEmployee>
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-box-dark border border-gray-700 rounded-2xl p-6 text-white shadow-xl w-full"
      >
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          ⚙️ Settings
        </h2>

        <div className="space-y-6">
          {/* Change Password */}
          {/* <div className="bg-sidebar-dark border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FiLock className="text-purple-400 text-2xl" />
              <div>
                <p className="font-medium">Change Password</p>
                <p className="text-sm text-gray-400">Update your password</p>
              </div>
            </div>
            <button
              onClick={() => setIsChangePasswordOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-1 rounded-full text-sm"
            >
              Update
            </button>
          </div> */}

          {/* Resign Option */}
          <div className="bg-sidebar-dark border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FiAlertTriangle className="text-red-500 text-2xl" />
              <div>
                <p className="font-medium">Resign</p>
                <p className="text-sm text-gray-400">
                  Permanently leave the company
                </p>
              </div>
            </div>
            <Link to="/employee-setting/employee-resignation">
              <button className="bg-red-600 hover:bg-red-700 px-4 py-1 rounded-full text-sm">
                Resign
              </button>
            </Link>
          </div>

          <div className="bg-sidebar-dark border border-gray-600 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <FiLogOut className="text-yellow-500 text-2xl" />
              <div>
                <p className="font-medium">Logout</p>
                <p className="text-sm text-gray-400">Session out</p>
              </div>
            </div>
            <Link to="/employee-logout">
              <button className="bg-yellow-600 hover:bg-yellow-700 px-4 py-1 rounded-full text-sm cursor-pointer">
                Logout
              </button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Change Password Dialog */}
      <Dialog
        open={isChangePasswordOpen}
        onOpenChange={setIsChangePasswordOpen}
      >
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
              onClick={handlePasswordChange}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md"
              disabled={loading}
            >
              Submit
            </button>
            <button
              onClick={() => setIsChangePasswordOpen(false)}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-md"
            >
              Cancel
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resign Confirmation Dialog */}
    </SidebarLayoutEmployee>
  );
};

export default EmployeeSettings;
