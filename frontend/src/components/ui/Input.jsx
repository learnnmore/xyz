import React from "react";

// export const Input = ({ className = "", ...props }) => {
//   return (
//     <input
//       className={`w-full px-4 py-3 bg-[#2a2a2a]  text-white border border-gray-700 rounded-xl shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-00 transition ${className}`}
//       {...props}
//     />
//   );
// };


export const Input = ({ label, name, value, onChange, type = "text", placeholder, dark = false }) => {
  const inputClass = dark
    ? "w-full bg-[#2a2a2a] border border-gray-600 px-4 py-2 rounded text-white placeholder:text-gray-400"
    : "w-full bg-white border border-gray-300 px-4 py-2 rounded text-black placeholder:text-gray-500";

  const labelClass = dark
    ? "block text-sm font-medium text-gray-300 mb-1"
    : "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder || label}
        className={inputClass}
      />
    </div>
  );
};
