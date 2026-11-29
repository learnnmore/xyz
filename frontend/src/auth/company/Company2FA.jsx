import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { notifyError, notifySuccess } from "@ui/reusable/toast";
import axios from "axios";
import axiosInstance from "../../components/ui/reusable/axiosInstance";

const Company2FA = () => {
  const [otp, setOtp] = useState(Array(8).fill(""));
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(true);
  const inputs = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const countdown = setTimeout(() => setTimer((prev) => prev - 1), 1000);
      return () => clearTimeout(countdown);
    } else {
      setResendDisabled(false);
    }
  }, [timer]);

  const handleChange = (e, idx) => {
    const value = e.target.value.slice(0, 1);
    if (!/^[a-zA-Z0-9]?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[idx] = value;
    setOtp(newOtp);
    if (value && idx < 7) {
      inputs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowLeft" && idx > 0) {
      inputs.current[idx - 1]?.focus();
    } else if (e.key === "ArrowRight" && idx < 7) {
      inputs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData("text").slice(0, 8);
    if (!/^[a-zA-Z0-9]{1,8}$/.test(paste)) return;
    const newOtp = [...otp];
    paste.split("").forEach((char, i) => {
      newOtp[i] = char;
    });
    setOtp(newOtp);
    inputs.current[Math.min(paste.length - 1, 7)]?.focus();
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 8) {
      notifyError("Please enter an 8-digit OTP");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axiosInstance.post(
        "/admin/verify-two-fa",
        { otp: code },
        { withCredentials: true }
      );

      if (data.success) {
        notifySuccess("2FA verified!");
        navigate("/company-profile");
      } else {
        notifyError("Invalid OTP");
      }
    } catch (error) {
      notifyError("Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      const { data } = await axios.post(
        "http://localhost:8000/api/v1/2fa/resend",
        {},
        { withCredentials: true }
      );
      if (data.success) {
        notifySuccess("OTP resent!");
        setTimer(60);
        setResendDisabled(true);
        setOtp(Array(8).fill(""));
        inputs.current[0]?.focus();
      }
    } catch (error) {
      notifyError("Could not resend OTP");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d0d0d] via-[#272626] to-[#193256] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: +40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="w-full max-w-md bg-[#1a1a1a] p-8 rounded-2xl shadow-md shadow-amber-50/30 border border-gray-800 text-white space-y-6"
      >
        <div className="text-center gap-4">
          <h1 className="text-3xl font-bold">
            <span className="text-blue-600 flex justify-center gap-2">
              <img
                src={"/photo2.png"}
                alt="Profile"
                className="w-12 h-12 rounded-full border-2 border-gray-700"
              />{" "}
              BGTPeople
            </span>
          </h1>
          <p className="text-lg mt-1 text-gray-400">
            Enter the 8-digit OTP sent to your email
          </p>
        </div>

        <form onSubmit={handleVerifyOTP} className="space-y-6">
          <div className="flex justify-center gap-2" onPaste={handlePaste}>
            {otp.map((val, idx) => (
              <input
                key={idx}
                ref={(el) => (inputs.current[idx] = el)}
                type="text"
                maxLength={1}
                value={val}
                onChange={(e) => handleChange(e, idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className="w-10 h-12 text-center text-xl bg-black text-white border border-gray-700 rounded focus:outline-none focus:border-blue-400"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={otp.includes("") || loading}
            className={`w-full py-3 rounded-lg font-semibold transition duration-200 ${
              otp.includes("") || loading
                ? "bg-gray-700 cursor-not-allowed text-gray-400"
                : "bg-red-500 hover:bg-red-600 text-white"
            }`}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

          {/* <div className="text-sm text-center space-y-1">
            {resendDisabled ? (
              <p className="text-gray-400">
                Resend OTP in <span className="text-white">{timer}s</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResendOTP}
                className="text-blue-400 hover:underline"
              >
                Resend OTP
              </button>
            )}
          </div> */}
        </form>
      </motion.div>
    </div>
  );
};

export default Company2FA;
