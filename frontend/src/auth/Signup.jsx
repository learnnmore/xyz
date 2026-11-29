import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import axiosInstance from "../components/ui/reusable/axiosInstance";

export default function SignUp() {
  const navigate = useNavigate();
  const [role, setRole] = useState("company");
  const [loading, setLoading] = useState(false);
  const [logo, setLogo] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    companyCode: "",
    companyName: "",
    superAdminCode: "",
    role: "company",
  });

  const [passwordStrength, setPasswordStrength] = useState("");
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [canSubmit, setCanSubmit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const strength = getPasswordStrength(formData.password);
    setPasswordStrength(strength);
  }, [formData.password]);

  useEffect(() => {
    const match = formData.password === formData.confirmPassword;
    setPasswordMatch(match);

    const isStrongEnough =
      passwordStrength === "Medium" || passwordStrength === "Strong";
    setCanSubmit(match && isStrongEnough);
  }, [formData.password, formData.confirmPassword, passwordStrength]);

  const getPasswordStrength = (password) => {
    if (password.length < 6) return "Weak";
    const strongRegex = new RegExp(
      "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&]).{8,}$"
    );
    const mediumRegex = new RegExp(
      "^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[A-Z])(?=.*\\d))|((?=.*[a-z])(?=.*\\d))).{6,}$"
    );

    if (strongRegex.test(password)) return "Strong";
    if (mediumRegex.test(password)) return "Medium";
    return "Weak";
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    setRole(selectedRole);
    setFormData((prev) => ({
      ...prev,
      role: selectedRole,
      companyName: "",
      companyCode: "",
      superAdminCode: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    // Company must upload logo
    if (formData.role === "company" && !logo) {
      toast.error("Please upload your company logo.");
      return;
    }

    // Required field validation
    if (
      formData.role === "company" &&
      (!formData.companyName || !formData.companyCode)
    ) {
      toast.error("Company Name and ID are required!");
      return;
    }

    if (formData.role === "super_admin" && !formData.superAdminCode) {
      toast.error("Please enter Super Admin ID !");
      return;
    }

    // Prepare FormData
    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("password", formData.password);
    formDataToSend.append("confirmPassword", formData.confirmPassword);
    formDataToSend.append("role", formData.role);

    if (formData.role === "company") {
      formDataToSend.append("companyName", formData.companyName);
      formDataToSend.append("companyCode", formData.companyCode);
      formDataToSend.append("logo", logo); // append file
    } else if (formData.role === "super_admin") {
      formDataToSend.append("superAdminCode", formData.superAdminCode);
    }

    setLoading(true);
    try {
      const { data } = await axiosInstance.post(
        "/admin/admin-register",
        formDataToSend,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (data.success) {
        toast.success(data.message);
        navigate("/otp-page");
      } else {
        toast.error(data.error || "Something went wrong!");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0d0d0d] via-[#272626] to-[#193256]">
      <motion.header
        className="text-center mb-10"
        initial={{ opacity: 0, x: +60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <div className="bg-[#1a1a1a] w-full p-8 rounded-xl shadow-md shadow-amber-50/30 max-w-md">
          <div className=" text-center items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-white text-center">
              <span className="text-blue-600">👤 BGT-People</span>
            </h2>
            <p className="text-lg mt-1 text-gray-400"> Please signup</p>

            {/* <h2 className="text-2xl font-bold text-white">Signup</h2> */}
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              onChange={handleChange}
              value={formData.name}
              className="w-full px-4 py-3 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleChange}
              value={formData.email}
              className="w-full px-4 py-3 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                onChange={handleChange}
                value={formData.password}
                className="w-full px-4 py-3 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-white text-sm"
              >
                {showPassword ? "🙈" : "👁"}
              </span>
            </div>

            {formData.password && (
              <p
                className={`text-sm ${
                  passwordStrength === "Weak"
                    ? "text-red-500"
                    : passwordStrength === "Medium"
                    ? "text-yellow-500"
                    : "text-green-500"
                }`}
              >
                Strength: {passwordStrength}
              </p>
            )}

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                onChange={handleChange}
                value={formData.confirmPassword}
                className="w-full px-4 py-3 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
              />
              <span
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-white text-sm"
              >
                {showConfirmPassword ? "🙈" : "👁"}
              </span>
            </div>

            {!passwordMatch && formData.confirmPassword.length > 0 && (
              <p className="text-red-500 text-sm">Passwords do not match.</p>
            )}

            <div className="flex items-center gap-4 text-white">
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  name="role"
                  value="company"
                  checked={role === "company"}
                  onChange={handleRoleChange}
                />
                Company
              </label>
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  name="role"
                  value="super_admin"
                  checked={role === "super_admin"}
                  onChange={handleRoleChange}
                />
                Admin
              </label>
            </div>

            {role === "super_admin" && (
              <input
                type="text"
                name="superAdminCode"
                placeholder="Admin / ID"
                onChange={handleChange}
                value={formData.superAdminCode}
                className="w-full px-4 py-3 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
              />
            )}

            {role === "company" && (
              <div>
                <input
                  type="text"
                  name="companyName"
                  placeholder="Company Name"
                  onChange={handleChange}
                  value={formData.companyName}
                  className="w-full px-4 py-2 rounded bg-black text-white border border-gray-700 focus:outline-none"
                />

                <input
                  type="text"
                  name="companyCode"
                  placeholder="Company Id"
                  onChange={handleChange}
                  value={formData.companyCode}
                  className="w-full px-4 py-2 mt-4 rounded bg-black text-white border border-gray-700 focus:outline-none"
                />

                <input
                  type="file"
                  name="logo"
                  accept="image/*"
                  onChange={(e) => setLogo(e.target.files[0])}
                  className="w-full px-4 py-2 mt-4 rounded bg-black text-white border border-gray-700 focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={!canSubmit || loading}
              className={`w-full py-3 rounded-lg font-semibold transition duration-200 ${
                canSubmit && !loading
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-gray-700 cursor-not-allowed text-gray-400"
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-t-white border-l-white border-r-white border-b-transparent rounded-full animate-spin"></span>
                  Processing...
                </div>
              ) : (
                "Register"
              )}
            </button>

            <p className="text-center text-sm text-white mt-2">
              Already have an account?{" "}
              <Link to="/login" className="text-red-500 hover:underline">
                Login
              </Link>
            </p>
          </form>
        </div>
      </motion.header>
    </div>
  );
}
