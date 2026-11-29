import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const ActiveDropdown = ({
  dropdownOpen,
  statusOptions,
  setActiveStatus,
  setDropdownOpen,
  activeStatus,
  setShowModal,
}) => {
  return (
    <AnimatePresence>
      {dropdownOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="absolute right-0 mt-2 w-60 bg-gray-700 rounded shadow-lg z-50 p-2"
        >
          {statusOptions.map((option) => (
            <div
              key={option.label}
              onClick={() => {
                setActiveStatus(option.label);
                setDropdownOpen(false);
              }}
              className={`px-4 py-2 text-sm flex items-center space-x-2 cursor-pointer rounded hover:bg-gray-600 ${
                activeStatus === option.label ? "bg-gray-600" : ""
              }`}
            >
              <span className={`w-3 h-3 rounded-full ${option.color}`}></span>
              <span>{option.label}</span>
            </div>
          ))}

          <div className="mt-3 border-t border-gray-600 pt-3">
            <button
              onClick={() => setShowModal(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 px-3 py-2 text-sm rounded flex items-center justify-center space-x-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span>Add Status</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ActiveDropdown;
