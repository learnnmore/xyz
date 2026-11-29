/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { notifySuccess, notifyError } from "../components/ui/reusable/toast";
import { useSearchParams } from "react-router-dom";
import axiosInstanceEmployee from "../components/ui/reusable/axiosInstanceEmployee";
import socket from "../utils/socket";

const EmployeeLogin = () => {
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axiosInstanceEmployee.post(
        "/onboarding/emp-login",
        { employeeId, password },
        { withCredentials: true }
      );

      if (data.success) {
        const userId = data.user._id;
        if (socket.connected) {
          socket.emit("register_user", userId);
        } else {
          socket.on("connect", () => {
            socket.emit("register_user", userId);
          });
        }
        notifySuccess(data.message);
        navigate(`/employee-profile`);
      }
    } catch (error) {
      console.error("Login error", error);
      notifyError(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
      setPassword("");
    }
  };

  return (
    <div className="min-h-screen bg-box-dark flex flex-col md:flex-row items-center justify-center px-4 relative">
      {/* Mobile header */}
      <div className="absolute top-4 left-4 md:hidden flex items-center gap-2">
        <img
          src="/photo2.png"
          className="w-10 h-10 rounded-full border border-gray-600"
        />
        <p className="text-blue-500 font-semibold text-lg">BGTPeople</p>
      </div>

      {/* Desktop welcome left section */}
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
              alt="Profile"
              className="w-12 h-12 rounded-full border-2 mr-2 border-gray-700"
            />
            <p>
              <span className="text-blue-300"> </span> BGTPeople
            </p>
          </div>
        </motion.h1>
        <motion.p
          initial={{ x: -90, opacity: 0 }}
          animate={{ x: 30, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="text-lg text-gray-400 max-w-md"
        >
          Next-Gen Payroll and People Intelligence.
        </motion.p>
      </div>

      {/* Login Form */}
      <motion.form
        onSubmit={handleLogin}
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9 }}
        className="w-full max-w-md bg-sidebar-dark backdrop-blur-lg p-8 border-l-6 border-l-gray-700/60 border-t-5 border-t-gray-700/60 rounded-2xl border border-gray-800 shadow-sm shadow-slate-300/10 text-white space-y-6"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-400">Employee Login</h1>
          <p className="text-sm mt-1 text-gray-400">
            Access your dashboard below
          </p>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Employee ID"
            className="w-full px-4 py-3 rounded-lg bg-gray-900/60 text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            required
          />

          <span className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full px-4 py-3 pr-10 rounded-lg bg-gray-900/60 text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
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
          </span>
        </div>

        <button
          type="submit"
          disabled={!employeeId || !password || loading}
          className={`w-full py-3 rounded-lg font-semibold transition duration-200 ${
            !employeeId || !password || loading
              ? "bg-gray-700 cursor-not-allowed text-gray-400"
              : "bg-blue-600/50 hover:bg-blue-500/60 text-white"
          }`}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <div className="text-sm text-center space-y-1">
          <Link to="/forgot-password" className="text-blue-400 hover:underline">
            Forgot password?
          </Link>
        </div>

        {/* Static Social Icons */}
        {/* <div className="flex justify-center gap-5 pt-3 opacity-40">
          <img src="/google-icon.svg" alt="Google" className="w-6 h-6" />
          <img src="/linkedin-icon.svg" alt="LinkedIn" className="w-6 h-6" />
          <img src="/facebook-icon.svg" alt="Facebook" className="w-6 h-6" />
        </div> */}
      </motion.form>
    </div>
  );
};

export default EmployeeLogin;
