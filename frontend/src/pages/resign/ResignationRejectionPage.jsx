import React from "react";
import { motion } from "framer-motion";
import { XCircle } from "lucide-react";

const ResignationRejectionPage = ({ employeeName, rejectedBy, reason }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white flex items-center justify-center px-4 py-12">
      <motion.div
        className="max-w-lg w-full bg-box-dark  border border-gray-700 rounded-3xl shadow-2xl p-8 backdrop-blur-lg"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="flex justify-center mb-4 text-red-400">
          <XCircle size={48} />
        </div>

        <h2 className="text-2xl font-semibold text-center mb-4">
          Resignation Rejected
        </h2>

        <p className="text-gray-300 mb-2">
          <strong>Employee:</strong> {employeeName}
        </p>
        <p className="text-gray-300 mb-2">
          <strong>Rejected by:</strong> {rejectedBy}
        </p>
        <p className="text-gray-300 mb-4">
          <strong>Reason:</strong> {reason}
        </p>

        <div className="bg-red-500/10 border border-red-400 text-red-300 p-3 rounded-lg text-sm mb-4">
          Your resignation request has been reviewed and rejected.
        </div>

        <p className="text-center text-gray-500 text-sm">
          For more details, please reach out to your reporting manager.
        </p>
      </motion.div>
    </div>
  );
};

export default ResignationRejectionPage;
