import React, { useEffect, useState } from "react";
import { data, Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";

import { useSearchParams } from "react-router-dom";
import { notifyError, notifySuccess } from "../../components/ui/reusable/toast";
import { useDispatch } from "react-redux";
import axiosInstanceManager from "../../components/ui/reusable/axiosInstanceManager";
import socket from "../../utils/socket";
import { setManagerProfile } from "../../redux/managerSlice";

const ManagerLogin = () => {
  const [searchParams] = useSearchParams();
  // const managerId = searchParams.get("employeeId");

  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);

  let navigate = useNavigate();
  const [managerId, setManagerId] = useState("");
  //   useEffect(() => {
  //     const fetchData = async () => {
  //       try {
  //         let response = await axiosInstanceEmploye.post("/fetch-employee", { id: employeeUserId });
  //         if (response.status === 200) {
  //           setEmployeeId(response.data.jobInfo?.employeeId);
  //         }
  //       } catch (error) {
  //         console.error("Failed to fetch employee:", error);
  //       }
  //     };

  //     if (employeeUserId) {
  //       fetchData();
  //     }
  //   }, [employeeUserId]);

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false); // 👈 loading state
  // const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axiosInstanceManager.post(
        "/manager/manager-login",
        { managerId, password },
        { withCredentials: true }
      );

      if (res.status === 200) {
        notifySuccess("Manager login successfully");
        const userId = res.data.user._id;
        dispatch(setManagerProfile(res.data.user));

        if (socket.connected) {
          socket.emit("register_user", userId);
          console.log("User joined socket room:", userId);
        } else {
          socket.on("connect", () => {
            socket.emit("register_user", userId);
            console.log(
              "Socket connect hone ke baad user joined socket room:",
              userId
            );
          });
        }
        navigate("/manager-profile");
      }
    } catch (error) {
      notifyError("login falied");
      console.log(error);
      setLoading(false);
    }

    // try {
    //   const response = await axiosInstanceEmploye.post("/login", { employeeId, password },{withCredentials:true});
    //   console.log(response.data);
    //   notifySuccess("Login successful");
    //   navigate(`/employee-profile/${response.data.user._id}`,{state:response.data.accessToken}); // Optional
    // } catch (error) {
    //   console.error("Login error", error);
    //   notifyError(error.response?.data?.message || "Login failed");
    // } finally {
    //   setLoading(false);
    //   setPassword("");
    //
  };

  return (
    <div className="h-screen bg-box-dark flex flex-col md:flex-row items-center justify-center px-4">
      {/* Left side heading - visible on medium screens and up */}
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
              className="w-12 h-12 rounded-full border-2 mr-2  border-gray-700"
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
          Next-Gen Payroll and People Intelligence.
        </motion.p>
      </div>

      {/* Right side login form */}
      <motion.header
        className="w-full md:w-1/2 flex justify-center"
        initial={{ opacity: 0, x: +60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-sidebar-dark p-8 rounded-2xl shadow-md shadow-amber-50/30 border border-gray-800 text-white space-y-6 "
        >
          <div className="text-center">
            <h1 className="text-3xl font-bold">
              <span className="text-blue-500">BGTPeople</span>
            </h1>
            <p className="text-lg mt-1 text-gray-400">
              HR Login — Welcome back!
            </p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="HR Id"
              className="w-full px-4 py-3 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              required
            />

            <span className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full px-4 py-3 pr-2 rounded-lg bg-[#111] text-white border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-100/60"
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
            disabled={!managerId || !password || loading}
            className={`w-full py-3 rounded-lg font-semibold transition duration-200 ${
              !managerId || !password || loading
                ? "bg-gray-700 cursor-not-allowed text-gray-400"
                : "bg-red-500 hover:bg-red-600 text-white"
            }`}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <div className="text-sm text-center space-y-1">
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

export default ManagerLogin;
