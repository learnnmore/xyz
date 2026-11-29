import React, { useRef, useState } from "react";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { motion } from "framer-motion";
import { notifySuccess, notifyError } from "@/components/ui/reusable/toast";
import axiosInstance from "@/components/ui/reusable/axiosInstance";
import { useSelector } from "react-redux";
import { X } from "lucide-react";

const CorporationEditProfile = () => {
  const [editMode, setEditMode] = useState(false);
  const companyDetails = useSelector((state) => state.company.profile);

  const [company, setCompany] = useState({
    name: companyDetails?.name || "",
    email: companyDetails?.email || "",
    contact: companyDetails?.contact || "",
    website: companyDetails?.website || "",
    address: companyDetails?.address || "",
    industry: companyDetails?.industry || "",
    state: companyDetails?.state || "",
    city: companyDetails?.city || "",
    pin: companyDetails?.pin || "",
    image: companyDetails?.image || null,
  });

  const [originalEmail, setOriginalEmail] = useState(
    companyDetails?.email || ""
  );
  const [companyLogo, setCompanyLogo] = useState(null);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState(Array(8).fill(""));
  const inputs = useRef([]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const handleChange = (e) => {
    setCompany({ ...company, [e.target.name]: e.target.value });
  };

  const handleEdit = () => setEditMode(true);

  const handleCancel = () => {
    setEditMode(false);
    setCompanyLogo(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCompanyLogo(file);
      setCompany({ ...company, image: file.name });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const emailChanged = company.email !== originalEmail;

    const showModal = await updateCompanyProfile(emailChanged);

    if (showModal) {
      setShowOtpModal(true);
    }
  };

  const updateCompanyProfile = async (emailChanged) => {
    const formData = new FormData();
    formData.append("name", company.name);
    formData.append("contact", company.contact);
    formData.append("website", company.website);
    formData.append("address", company.address);
    formData.append("industry", company.industry);
    formData.append("email", company.email);
    formData.append("state", company.state);
    formData.append("city", company.city);
    formData.append("pin", company.pin);

    if (companyLogo) {
      formData.append("image", companyLogo);
    }

    try {
      const { data } = await axiosInstance.put(
        "/company/update-profile",
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log(data)

      if (data.success) {
        notifySuccess(data.message);
        setEditMode(false);
        setCompanyLogo(null);
        setOriginalEmail(company.email);
        if (emailChanged) {
          setShowOtpModal(true);
        }
      }
    } catch (error) {
      console.error("Error updating corporation profile:", error);
      notifyError("Failed to update profile.");
    }

    return false;
  };

  const handleOtpChange = (e, idx) => {
    const value = e.target.value;
    if (!/^[0-9a-zA-Z]*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[idx] = value;
    setOtp(newOtp);
    if (value && idx < 7) inputs.current[idx + 1]?.focus();
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 8) {
      setMessage({ type: "error", text: "Please fill all 8 digits." });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const { data } = await axiosInstance.post(
        "/company/verify-mail-otp",
        { otp: enteredOtp },
        { withCredentials: true }
      );

      if (data.success) {
        notifySuccess(data.message || "Email updated successfully");
        setShowOtpModal(false);
        setOriginalEmail(data.updatedEmail);
        setEditMode(false);
        setCompanyLogo(null);
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      setMessage({ type: "error", text: message });
      notifyError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setResendLoading(true);
    setTimeout(() => {
      setResendLoading(false);
      setMessage({ type: "success", text: "OTP resent to your email." });
    }, 1500);
  };

  return (
    <SidbarForCompany>
      <div className="bg-sidebar-dark text-white p-6 h-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto w-full bg-box-dark border border-gray-700 shadow-lg rounded-2xl p-6"
        >
          <h2 className="text-2xl font-semibold text-center mb-6">
            Edit Corporation Profile
          </h2>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="text-center">
              <input
                type="file"
                onChange={handleFileChange}
                className="text-sm text-white block mx-auto file:rounded-md file:bg-blue-600 file:text-white file:px-4 file:py-1 file:border-0 file:cursor-pointer"
                disabled={!editMode}
              />
              {companyDetails?.image?.url && !companyLogo && (
                <img
                  src={companyDetails.image.url}
                  alt="Company Logo"
                  className="mx-auto mt-4 w-24 h-24 rounded-full object-cover border"
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: "Corporation Name", name: "name", type: "text" },
                { label: "Email", name: "email", type: "email" },
                { label: "Contact", name: "contact", type: "text" },
                { label: "Website", name: "website", type: "text" },
                { label: "Address", name: "address", type: "text" },
                { label: "Industry", name: "industry", type: "text" },
                { label: "State", name: "state", type: "text" },
                { label: "City", name: "city", type: "text" },
                { label: "Pin Code", name: "pin", type: "text" },
              ].map(({ label, name, type }) => (
                <div key={name}>
                  <label className="block mb-1 text-sm font-medium">
                    {label}
                  </label>
                  <input
                    type={type}
                    name={name}
                    value={company[name]}
                    onChange={handleChange}
                    disabled={!editMode}
                    className="w-full px-3 py-2 bg-gray-900 text-white border border-gray-700 rounded-md"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end space-x-4 pt-4">
              {!editMode ? (
                <button
                  type="button"
                  onClick={handleEdit}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Edit
                </button>
              ) : (
                <div className="flex space-x-2">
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
      {showOtpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <form
            onSubmit={handleOtpSubmit}
            className="relative bg-box-dark w-full max-w-md p-8 rounded-2xl shadow-lg shadow-blue-100/10 border border-gray-700"
          >
            <button
              type="button"
              onClick={() => setShowOtpModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center gap-1 mb-6">
              <img
                src="/photo2.png"
                alt="logo"
                className="w-14 h-14 rounded-full border border-gray-600"
              />
              <h2 className="text-white text-2xl font-bold tracking-wide">
                🔐 BGTPeople
              </h2>
            </div>

            <h3 className="text-white text-lg text-center font-medium mb-4">
              Enter 8-digit OTP
            </h3>
            <p className="text-sm text-gray-400 text-center mb-6">
              Enter the one-time password sent to your email.
            </p>

            {message.text && (
              <p
                className={`text-center mb-4 text-sm ${
                  message.type === "error" ? "text-red-500" : "text-green-500"
                }`}
              >
                {message.text}
              </p>
            )}

            <div className="flex justify-center gap-2 mb-6">
              {otp.map((val, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputs.current[idx] = el)}
                  type="text"
                  maxLength={1}
                  value={val}
                  onChange={(e) => handleOtpChange(e, idx)}
                  onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                  className="w-10 h-12 text-center text-lg bg-black text-white border border-gray-600 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={otp.includes("") || loading}
              className={`w-full py-2 rounded-lg font-semibold transition text-white ${
                otp.includes("") || loading
                  ? "bg-gray-600 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <p className="text-center text-sm text-white mt-4">
              Didn't receive the code?{" "}
              <button
                type="button"
                onClick={handleResend}
                disabled={resendLoading}
                className={`text-blue-400 hover:underline ${
                  resendLoading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {resendLoading ? "Resending..." : "Resend OTP"}
              </button>
            </p>
          </form>
        </div>
      )}
    </SidbarForCompany>
  );
};

export default CorporationEditProfile;
