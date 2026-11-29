import React from "react";
import { motion } from "framer-motion";
import { Building2, CheckCircle } from "lucide-react";

const CompanyFinalResignation = ({ employeeName, manager, lastDay }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white flex items-center justify-center px-4 py-12">
      <motion.div
        className="max-w-lg w-full bg-box-dark border border-gray-700 rounded-3xl shadow-2xl p-8 backdrop-blur-lg"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="flex justify-center mb-4 text-green-400">
          <Building2 size={48} />
        </div>
        <h2 className="text-2xl font-semibold text-center mb-4">
          Final Resignation Received
        </h2>

        <p className="text-gray-300 mb-2">
          <strong>Employee:</strong> {employeeName}
        </p>
        <p className="text-gray-300 mb-2">
          <strong>Approved by:</strong> {manager}
        </p>
        <p className="text-gray-300 mb-4">
          <strong>Last Working Day:</strong>{" "}
          <span className="text-red-400">{lastDay}</span>
        </p>

        <div className="bg-green-500/10 border border-green-400 text-green-300 p-3 rounded-lg text-sm mb-4">
          Exit formalities have been initiated. IT and HR will coordinate final steps.
        </div>
        <p className="text-center text-gray-500 text-sm">
          Thank you for your service to the company.
        </p>
      </motion.div>
    </div>
  );
};

export default CompanyFinalResignation;
