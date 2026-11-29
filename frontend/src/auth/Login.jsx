import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { notifySuccess, notifyError } from "../components/ui/reusable/toast";
import axiosInstance from "../components/ui/reusable/axiosInstance";
import { Eye, EyeOff } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      notifyError("Please fill in all fields");
      return;
    }
    setLoading(true);

    try {
      const { data } = await axiosInstance.post(
        "admin/login-admin",
        { email, password },
        { withCredentials: true }
      );

      if (data.success) {
        notifySuccess("Login successful");

        if (data.twoFactorRequired) {
          navigate("/company/2fa");
        } else {
          if (data?.user?.role === "super_admin") {
            navigate("/admin-header");
          } else {
            navigate("/company-profile");
          }
        }
      }
    } catch (error) {
      const message = error?.response?.data.message;
      console.log(message);
      notifyError(message);
    } finally {
      setLoading(false);
      setEmail("");
      setPassword("");
    }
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
            <p> Welcome to BGTPeople</p>
          </div>
        </motion.h1>
        <motion.p
          initial={{ x: -90, opacity: 0 }}
          animate={{ x: 30, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="text-lg text-gray-400 max-w-md"
        >
          Company login to manage employees, payroll, and more.
        </motion.p>
      </div>

      <motion.header
        className="text-center mb-10 lg:w-5/12"
        initial={{ opacity: 0, x: +60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <form
          onSubmit={handleLogin}
          className="w-full max-w-xl bg-sidebar-dark p-8 rounded-2xl shadow-md shadow-amber-50/30 border border-gray-800 text-white space-y-6 "
        >
          <div className="text-center">
            <h1 className="text-3xl font-bold">
              <span className="text-blue-600"> BGTPeople</span>
            </h1>
            <p className="text-lg mt-1 text-gray-400">
              Company login - Welcome back
            </p>
          </div>

          <div className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-3 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <span className="relative block">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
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
            </span>
          </div>

          <button
            type="submit"
            disabled={!email || !password || loading}
            className={`w-full py-3 rounded-lg font-semibold transition duration-200 ${
              !email || !password || loading
                ? "bg-gray-700 cursor-not-allowed text-gray-400"
                : "bg-red-500 hover:bg-red-600 text-white"
            }`}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <div className="text-sm text-center space-y-1">
            <p>
              Don’t have an account?{" "}
              <Link to="/signup" className="text-red-400 hover:underline">
                Sign Up
              </Link>
            </p>
            <p>
              <Link
                to="/forgot-password"
                className="text-blue-400 hover:underline"
              >
                Forgot password?
              </Link>
            </p>
          </div>
        </form>
      </motion.header>
    </div>
  );
};

export default Login;
