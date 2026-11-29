import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@ui/Dialog";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import axiosInstanceEmployee from "@ui/reusable/axiosInstanceEmployee";
import { useSelector } from "react-redux";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";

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

// Skeleton loader for edit profile form
const EditProfileSkeleton = () => (
  <div className="flex mt-8 flex-col min-h-screen sm:p-6 text-white mb-8 animate-pulse">
    <h2 className="text-2xl font-semibold mb-6 text-center text-gray-300">
      Edit Your Profile
    </h2>
    <div className="bg-gradient-to-br from-[#0b0e14] via-[#11161c] to-[#12192a] p-6 rounded-2xl shadow-xl sm:max-w-4xl w-11/12 mx-auto sm:w-full border border-gray-700">
      <div className="mb-6 text-center">
        <div className="w-24 h-24 rounded-full mx-auto mb-3 bg-gray-700 shimmer" />
        <div className="h-4 w-32 mx-auto bg-gray-700 shimmer rounded mb-2" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300 mb-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-8 w-full bg-gray-700 shimmer rounded mb-2" />
        ))}
      </div>
      <div className="h-4 w-32 bg-gray-700 shimmer rounded mb-4" />
      <div className="flex justify-end mt-6 space-x-4">
        <div className="h-10 w-24 bg-gray-700 shimmer rounded" />
        <div className="h-10 w-24 bg-gray-700 shimmer rounded" />
      </div>
    </div>
  </div>
);

const EmployeeEditProfile = () => {
  const [editMode, setEditMode] = useState(false);
  const employeeDetails = useSelector((state) => state.employee.profile);

  const [employee, setEmployee] = useState({
    name: employeeDetails?.name,
    email: employeeDetails?.email,

    phoneNumber: employeeDetails?.phoneNumber,
    address: {
      street: employeeDetails?.address?.street || "",
      city: employeeDetails?.address?.city || "",
      state: employeeDetails?.address?.state || "",
      pincode: employeeDetails?.address?.pincode || "",
    },
  });
  const [pic, setPic] = useState(employeeDetails?.profileImage);
  const [file, setFile] = useState(null);
  const [loader, setLoader] = useState(false);

  useEffect(() => {
    console.log("");
  }, [pic, employee, loader]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit =async () => {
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
      const response = await axiosInstanceEmployee.put(
        "/onboarding/emp-change-password",{currentPassword, newPassword, confirmNewPassword},{withCredentials: true})

        if (response.status === 200) {
          notifySuccess("Password changed successfully.");
        }
    } catch (error) {
      notifyError("Error changing password " );
    }
  
    setIsPreviewOpen(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    setError("");
  };

  useEffect(() => {
    console.log("Edit mode changed to:", editMode);
  }, [editMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name in employee.address) {
      setEmployee({
        ...employee,
        address: {
          ...employee.address,
          [name]: value, // Update the specific field in the address object
        },
      });
    } else {
      setEmployee({
        ...employee,
        [name]: value,
      });
    }
  };

  const handleEdit = () => setEditMode(true);
  const handleCancel = () => setEditMode(false);

  const handleSave = async (e) => {
    e.preventDefault();

    if (
      !employee.name ||
      !employee.email ||
      !employee.phoneNumber ||
      !employee.address
    ) {
      notifyError("All fields are required.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", employee.name);
      formData.append("email", employee.email);
      formData.append("phoneNumber", employee.phoneNumber);
      formData.append(
        "address",
        JSON.stringify({
          street: employee.address.street.trim(),
          city: employee.address.city?.trim(),
          state: employee.address.state?.trim(),
          pincode: employee.address.pincode?.trim(),
        })
      );

      if (file) {
        formData.append("profileImage", file);
      }

      setLoader(true);
      // Send request to backend
      const response = await axiosInstanceEmployee.put(
        "/onboarding/update-employee-profile",
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      // Handle response
      console.log("Profile updated!", response.data);
      setPic(response.data.data.profileImage.url);
      notifySuccess("updated");
    } catch (err) {
     
      notifyError("Error updating profile: ");
    } finally {
      setEditMode(false);
      setLoader(false);
    }

  };

  const changePassword = () => (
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

  function profile() {
    return (
      <div className="flex mt-8 flex-col min-h-screen sm:p-6  text-white mb-8">
        <h2 className="text-2xl font-semibold mb-6 text-center text-gray-300">
           Edit Your Profile
        </h2>

        <form
          onSubmit={handleSave}
          className="bg-gradient-to-br  from-[#0b0e14] via-[#11161c] to-[#12192a] p-6 rounded-2xl shadow-xl sm:max-w-4xl w-11/12 mx-auto sm:w-full border border-gray-700"
        >
          {/* Profile Image Upload */}
       { editMode &&  <div className="mb-6 text-center">
            <img
              src={pic}
              alt="Profile"
              className="w-24 h-24 rounded-full mx-auto mb-3 border-2 border-blue-500"
            />
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={!editMode}
              className="block mx-auto text-sm text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
            />
          </div>
  }

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
            <div>
              <label className="block mb-1 text-gray-400">Full Name</label>
              <input
                type="text"
                name="name"
                value={employee.name}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                disabled={!editMode}
              />
            </div>

            <div>
              <label className="block mb-1 text-gray-400">Email</label>
              <input
                type="email"
                name="email"
                value={employee.email}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                disabled={!editMode}
              />
            </div>

            <div>
              <label className="block mb-1 text-gray-400">Phone Number</label>
              <input
                type="text"
                name="phoneNumber"
                value={employee.phoneNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                disabled={!editMode}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block mb-1 text-gray-400">Street Address</label>
              <input
                type="text"
                name="street"
                value={employee?.address?.street}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                disabled={!editMode}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block mb-1 text-gray-400">City</label>
              <input
                type="text"
                name="city"
                value={employee.address.city}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                disabled={!editMode}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block mb-1 text-gray-400">State</label>
              <input
                type="text"
                name="state"
                value={employee.address.state}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                disabled={!editMode}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block mb-1 text-gray-400">Pincode</label>
              <input
                type="text"
                name="pincode"
                value={employee.address.pincode}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white"
                disabled={!editMode}
              />
            </div>
          </div>

          {/* Password Change */}
          <div
            className="mt-4 text-sm text-blue-500 hover:underline cursor-pointer text-left"
            onClick={() => setIsPreviewOpen(true)}
          >
            Change Password
          </div>
          {changePassword()}

          {/* Buttons */}
          <div className="flex justify-end mt-6 space-x-4">
            {!editMode ? (
              <button
                type="button"
                onClick={handleEdit}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Edit
              </button>
            ) : (
              <div className="flex space-x-4">
                <button
                  type="submit"
                  className={`px-4 py-2  ${
                    loader
                      ? "bg-green-300 cursor-not-allowed"
                      : "bg-green-600 cursor-pointer "
                  } text-white rounded hover:bg-green-700`}
                >
                  {!loader ? "save" : "saving"}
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
      </div>
    );
  }

  return (
    <>
      <style>{shimmerStyle}</style>
      <SidebarLayoutEmployee role={"employee"}>
        {loader ? <EditProfileSkeleton /> : profile()}
      </SidebarLayoutEmployee>
    </>
  );
};

export default EmployeeEditProfile;
