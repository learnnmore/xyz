import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { notifyError, notifySuccess } from "../components/ui/reusable/toast";
import axiosInstance from "../components/ui/reusable/axiosInstance";
import { ImSpinner2 } from "react-icons/im";
import { Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";

export default function ResetPassword() {
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");
  const [passwordMatch, setPasswordMatch] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setPasswordMatch(password === confirmPassword && password.length > 0);

    const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    const medium = /^(?=.*[a-zA-Z])(?=.*\d).{6,}$/;

    if (strong.test(password)) setPasswordStrength("strong");
    else if (medium.test(password)) setPasswordStrength("medium");
    else if (password.length > 0) setPasswordStrength("weak");
    else setPasswordStrength("");
  }, [password, confirmPassword]);

  const handleReset = async (e) => {
    e.preventDefault();
    if (!passwordMatch) {
      notifyError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await axiosInstance.patch(
        "/admin/new-password",
        {
          newPassword: password,
          confirmNewPassword: confirmPassword,
        },
        { withCredentials: true }
      );

      if (data.success) {
        notifySuccess("Password reset successful!");
        setPassword("");
        setConfirmPassword("");
        navigate("/login");
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      notifyError(message);
      console.error("Reset error:", message);
    } finally {
      setLoading(false);
    }
  };

  const strengthColors = {
    weak: "text-red-500",
    medium: "text-yellow-500",
    strong: "text-green-500",
  };

  return (
    <div className="h-screen bg-box-dark flex flex-col md:flex-row items-center justify-center px-4">
      <div className="hidden md:flex flex-col items-start justify-center w-1/2 px-10 space-y-6 text-white">
        <motion.h1
          initial={{ x: -90, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-5xl font-extrabold text-blue-500"
        >
          <div className="flex items-center gap-3">
            <img
              src={"/photo2.png"}
              alt="Logo"
              className="w-12 h-12 rounded-full border-2 border-gray-700"
            />
            <p> Secure Reset with BGTPeople</p>
          </div>
        </motion.h1>
        <motion.p
          initial={{ x: -90, opacity: 0 }}
          animate={{ x: 30, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="text-lg text-gray-400 max-w-md"
        >
          Keep your account protected. Choose a strong and memorable password.
        </motion.p>
      </div>

      <motion.div
        className="w-full max-w-xl bg-sidebar-dark p-8 rounded-2xl shadow-md shadow-amber-50/30 border border-gray-800 text-white space-y-6"
        initial={{ opacity: 0, x: +60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <h2 className="text-center text-3xl font-bold text-blue-500">
          🔒 Reset Password
        </h2>

        <form onSubmit={handleReset} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              className="w-full px-4 py-3 pr-10 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-white"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              className="w-full px-4 py-3 pr-10 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-white"
              tabIndex={-1}
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {passwordStrength && (
            <p className={`text-sm ${strengthColors[passwordStrength]}`}>
              Strength: {passwordStrength}
            </p>
          )}

          {confirmPassword.length > 0 && (
            <p
              className={`text-sm ${
                passwordMatch ? "text-green-500" : "text-red-500"
              }`}
            >
              {passwordMatch
                ? "Passwords match ✅"
                : "Passwords do not match ❌"}
            </p>
          )}

          <button
            type="submit"
            disabled={
              !(passwordMatch && passwordStrength === "strong") || loading
            }
            className={`w-full flex items-center justify-center py-3 rounded-lg font-semibold transition duration-200 ${
              passwordMatch && passwordStrength === "strong"
                ? "bg-red-500 hover:bg-red-600 text-white"
                : "bg-gray-700 cursor-not-allowed text-gray-400"
            }`}
          >
            {loading ? (
              <ImSpinner2 className="animate-spin h-5 w-5" />
            ) : (
              "Reset Password"
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
