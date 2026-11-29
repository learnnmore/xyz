import React from "react";

export const Button = ({ children, variant = "default", ...props }) => {
  const baseStyle = "px-4 py-2 rounded font-medium";
  const variants = {
    default: "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer",
    outline: "border border-blue-600 text-blue-600 hover:bg-blue-100",
    ghost: "text-blue-600 hover:underline",
  };

  return (
    <button className={`${baseStyle} ${variants[variant]}`} {...props}>
      {children}
    </button>
  );
};
