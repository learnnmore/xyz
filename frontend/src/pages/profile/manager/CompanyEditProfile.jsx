import React, { useEffect, useState } from "react";
import SidebarLayout from "@layout/SidebarLayout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@ui/Dialog";
import { motion } from "framer-motion";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import { useSelector } from "react-redux";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";

const CompanyEditProfile = () => {
  const [editMode, setEditMode] = useState(false);
  const [managerProfile, setManagerProfile] = useState(null);
  const managerDetails = useSelector((state)=>state.manager.profile);
  const [manager, setManager] = useState({
    name: managerDetails?.name,
    email: managerDetails?.email,
    phoneNumber: managerDetails?.phoneNumber,
    department: managerDetails?.department,
    location: managerDetails?.location,
    image: managerDetails?.image,
  });

  useEffect(() => {
    console.log("edit mode updated");
  }, [editMode]);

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
  
    try {
      const { data } = await axiosInstanceManager.put("/manager/manager-change-password", {
        currentPassword,
        newPassword,
        confirmNewPassword,
      },{withCredentials: true});
  
      if (data.success) {
        notifySuccess("password changed successfully");
  
        setIsPreviewOpen(false);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setError("");
      }
    } catch (error) {
      console.error("Password change failed", error);
      const message = error.response?.data?.message || "Something went wrong!";
      setError(message);
      notifyError("unable to change password");
  
    }
  };
  

  const handleChange = (e) => {
    setManager({ ...manager, [e.target.name]: e.target.value });
  };
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setManagerProfile(file); 
      setManager({
        ...manager,
        image: file.name,
      });
    }
  };

  const handleEdit = () => setEditMode(!editMode);
  const handleCancel = () => setEditMode(false);
  const handleSave = async (e) => {
    e.preventDefault();
  
    const formData = new FormData();
    formData.append("name", manager.name);
    formData.append("email", manager.email);
    formData.append("phoneNumber", manager.phoneNumber);
    formData.append("department", manager.department);
    formData.append("location", manager.location);
  
    if (managerProfile) {
      formData.append("managerProfile", managerProfile); 
    }
  
    try {
      const { data } = await axiosInstanceManager.put("/manager/update-profile", formData);
  
      if (data.success) {
        notifySuccess(data.message);
        setEditMode(false);
      }
    } catch (error) {
     notifyError("Error updating profile:");
    }
  };

  const changePassword = () => (
    <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
      <DialogContent className="bg-box-dark border border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle>Change Password</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <input
            type="password"
            placeholder="Current Password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3 py-2 bg-[#2a2a2a] text-white border border-gray-700 rounded-md"
          />
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3 py-2 bg-[#2a2a2a] text-white border border-gray-700 rounded-md"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            className="w-full px-3 py-2 bg-[#2a2a2a] text-white border border-gray-700 rounded-md"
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
            className="w-full bg-gray-600 text-white py-2 rounded-md"
          >
            Cancel
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );

  return (
    <SidebarLayout role={"company"}>
      <div className="h-fit bg-box-dark text-white p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto w-full bg-box-dark border border-gray-700 shadow-lg rounded-2xl p-6"
        >
          <h2 className="text-2xl font-semibold text-center mb-6">
            Edit  Profile
          </h2>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="text-center">
              <input
                type="file"
                onChange={handleFileChange}
                className="text-sm text-white block mx-auto file:rounded-md file:bg-blue-600 file:text-white file:px-4 file:py-1 file:border-0 file:cursor-pointer"
                disabled={!editMode}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                // { label: "Manager Name", name: "name", type: "text" },
                { label: "Email", name: "email", type: "email" },
                // { label: "Industry Type", name: "industry", type: "select" },
                { label: "Contact Number", name: "phoneNumber", type: "text" },
                { label: "Department", name: "department", type: "text", full: true },
                { label: "Location", name: "location", type: "text", full: true },
              ].map(({ label, name, type, full }) => (
                <div key={name} className={full ? "md:col-span-2" : ""}>
                  <label className="block mb-1 text-sm font-medium">
                    {label}
                  </label>
                  
                    <input
                      type={type}
                      name={name}
                      value={manager[name]}
                      onChange={handleChange}
                      className="w-full px-3 py-2 bg-sidebar-dark text-white border border-gray-700 rounded-md"
                      disabled={!editMode}
                    />

                </div>
              ))}
            </div>

            <div
              className="text-sm text-blue-500 hover:underline cursor-pointer text-left"
              onClick={() => setIsPreviewOpen(true)}
            >
              Change Password
            </div>
            {changePassword()}

            <div className="flex justify-end space-x-4">
              {!editMode ? (
                <button
                  type="button"
                  onClick={handleEdit}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Edit
                </button>
              ) : (                  
                <div className="space-x-4">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </SidebarLayout>
  );
};

export default CompanyEditProfile;
