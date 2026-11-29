import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { notifyError, notifySuccess } from "../components/ui/reusable/toast";
import axiosInstance from "../components/ui/reusable/axiosInstance";

const OtpPage = () => {
  const navigate = useNavigate();
  const inputs = useRef([]);
  const [otp, setOtp] = useState(Array(8).fill(""));
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join("");

    if (code.length !== 8) {
      setMessage({
        type: "error",
        text: "Please enter a valid 8-character OTP",
      });
      return;
    }

    try {
      setLoading(true);

      const { data } = await axiosInstance.post(
        "/admin/activate-admin",
        { activation_code: code },
        { withCredentials: true }
      );

      if (data.success) {
        notifySuccess(data.message || "Registration successful!");
        setMessage({ type: "success", text: "OTP verified! Redirecting..." });
        setTimeout(() => navigate("/login"), 2000);
      } else {
        notifyError(data.error || "Something went wrong!");
      }
    } catch (err) {
      console.error("OTP Error:", err.response?.data || err.message);
      setMessage({
        type: "error",
        text: err.response?.data?.message || "OTP verification failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setResendLoading(true);
      // Replace this URL and payload with your actual resend endpoint.
      await axios .post("/admin/resend-otp", {}, { withCredentials: true });
      setMessage({ type: "success", text: "OTP resent successfully." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to resend OTP.",
      });
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-box-dark w-full max-w-md p-8 rounded-2xl shadow-lg shadow-blue-100/10 border border-gray-700"
      >
        {/* Logo + Title */}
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

        {/* Status Message */}
        {message.text && (
          <p
            className={`text-center mb-4 text-sm ${
              message.type === "error" ? "text-red-500" : "text-green-500"
            }`}
          >
            {message.text}
          </p>
        )}

        {/* OTP Inputs */}
        <div className="flex justify-center gap-2 mb-6" onPaste={handlePaste}>
          {otp.map((val, idx) => (
            <input
              key={idx}
              ref={(el) => (inputs.current[idx] = el)}
              type="text"
              maxLength={1}
              value={val}
              aria-label={`OTP character ${idx + 1}`}
              onChange={(e) => handleChange(e, idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="w-10 h-12 text-center text-lg bg-black text-white border border-gray-600 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          ))}
        </div>

        {/* Submit Button */}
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

        {/* Resend Link */}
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
  );
};

export default OtpPage;
