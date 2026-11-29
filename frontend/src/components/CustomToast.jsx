import React, { useEffect, useState } from "react";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationCircle,
} from "react-icons/fa";

const iconStyles = {
  success: "text-blue-500",
  error: "text-red-500",
  warning: "text-yellow-500",
};

const CustomToast = ({ type = "success", message, onClose }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
    return () => setShow(false);
  }, []);

  let icon;
  switch (type) {
    case "success":
      icon = (
        <FaCheckCircle
          className={`${iconStyles.success} drop-shadow-md`}
          size={30}
        />
      );
      break;
    case "error":
      icon = (
        <FaTimesCircle
          className={`${iconStyles.error} drop-shadow-md`}
          size={30}
        />
      );
      break;
    case "warning":
      icon = (
        <FaExclamationCircle
          className={`${iconStyles.warning} drop-shadow-md`}
          size={30}
        />
      );
      break;
    default:
      icon = (
        <FaCheckCircle
          className={`${iconStyles.success} drop-shadow-md`}
          size={30}
        />
      );
  }

  return (
    <div
      className={`
        fixed top-6 left-1/2 -translate-x-1/2
        max-w-[90vw]
        bg-gradient-to-br from-gray-900 to-gray-800
        text-white
        rounded-2xl
        shadow-[0_15px_40px_rgba(0,0,0,0.5)]
        flex items-center gap-5
        py-4 px-6
        font-sans
        pointer-events-auto
        whitespace-normal break-words
        border border-gray-700
        transform transition-all duration-500 ease-out
        ${
          show
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 -translate-y-10 scale-90"
        }
      `}
      role="alert"
      aria-live="assertive"
    >
      <div>{icon}</div>
      <div className="flex-1 text-base font-semibold">{message}</div>
      <button
        onClick={onClose}
        className="
          text-gray-400 hover:text-red-400
          hover:scale-110
          transition-transform duration-300
          focus:outline-none
          text-3xl
          leading-none
          select-none
        "
        aria-label="Close notification"
      >
        &times;
      </button>
    </div>
  );
};

export default CustomToast;
