// src/components/ui/Badge.jsx
import React from "react";
import clsx from "clsx";

const Badge = ({ children, variant = "default", className = "" }) => {
  const variants = {
    default: "bg-gray-700 text-white",
    success: "bg-green-600 text-white",
    warning: "bg-yellow-600 text-black",
    danger: "bg-red-600 text-white",
    info: "bg-blue-600 text-white",
  };

  return (
    <span
      className={clsx(
        "inline-block px-2 py-1 rounded-full text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
};

export default Badge;
