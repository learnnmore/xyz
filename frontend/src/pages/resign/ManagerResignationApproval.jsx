import React from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { UserCheck, MailCheck } from "lucide-react";

const ManagerResignationApproval = () => {
  const location = useLocation();
  console.log(location)
  const { employeeName, lastDay, approvedBy } = location.state || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white flex items-center justify-center px-4 py-12">
      <motion.div
        className="max-w-md w-full bg-box-dark  from-[#121722] via-[#13181e] to-[#0f172a] border border-gray-700 rounded-3xl shadow-2xl p-8 text-center backdrop-blur-lg"
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.h2
          className="text-3xl font-bold text-green-500 mb-6"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          Resignation Approved
        </motion.h2>

        <motion.div
          className="flex justify-center text-green-400 mb-4"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <UserCheck size={48} />
        </motion.div>

        <h1 className="text-xl font-semibold text-white mb-2">
          {employeeName}'s resignation is approved
        </h1>
        <p className="text-gray-400 mb-4">
          Their last working day will be{" "}
          <b className="text-green-400">{lastDay}</b>.
        </p>

        <div className="bg-green-500/10 border border-green-400 text-green-300 p-3 rounded-lg text-sm mb-4">
          The HR team has been notified for exit formalities.
        </div>

        <p className="text-gray-400">
          Approved by <span className="text-blue-400">{approvedBy}</span>
        </p>
      </motion.div>
    </div>
  );
};

export default ManagerResignationApproval;
