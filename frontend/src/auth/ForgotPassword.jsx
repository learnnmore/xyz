import { useState } from "react";
import axiosInstance from "../components/ui/reusable/axiosInstance";
import { notifyError, notifySuccess } from "../components/ui/reusable/toast";
import { ImSpinner2 } from "react-icons/im";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await axiosInstance.post(
        "/admin/forgot-password",
        { email },
        { withCredentials: true }
      );
      if (data.success) {
        notifySuccess(data.message);
        setEmail("");
        navigate("/email-sent-success");
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      notifyError(message);
      console.log(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-black flex flex-col md:flex-row items-center justify-center px-4">
      {/* Left Side - Hero Section (Desktop only) */}
      <div className="hidden md:flex flex-col items-start justify-center w-1/2 px-10 space-y-6 text-white">
        <motion.h1
          initial={{ x: -80, opacity: 0 }}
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
            <p> Forgot Your Password?</p>
          </div>
        </motion.h1>
        <motion.p
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 20, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="text-lg text-gray-400 max-w-md"
        >
          No worries! We'll help you recover access to your account.
        </motion.p>
      </div>

      {/* Right Side - Form Section */}
      <motion.div
        className="w-full max-w-xl bg-sidebar-dark p-8 rounded-2xl shadow-md shadow-amber-50/30 border border-gray-800 text-white space-y-6"
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <h2 className="text-center text-3xl font-bold text-blue-500">
          🔐 Forgot Password
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Enter your registered email"
            className="w-full px-4 py-3 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full flex items-center justify-center py-3 rounded-lg font-semibold transition duration-200 ${
              loading
                ? "bg-gray-700 cursor-not-allowed text-gray-400"
                : "bg-red-500 hover:bg-red-600 text-white"
            }`}
          >
            {loading ? (
              <ImSpinner2 className="animate-spin h-5 w-5" />
            ) : (
              "Send Reset Link"
            )}
          </button>
        </form>

        <p className="text-sm text-gray-400 text-center">
          Remembered your password?{" "}
          <a href="/login" className="text-red-500 hover:underline">
            Back to Login
          </a>
        </p>
      </motion.div>
    </div>
  );
}
