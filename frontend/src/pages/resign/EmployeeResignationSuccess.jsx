import React from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, LogOut, CheckCircle } from "lucide-react";
import SidebarLayoutEmployee from "../layout/SidebarLayoutEmployee";
import { useNavigate } from "react-router-dom";

const EmployeeResignationSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {  lastDay} = location.state || {};

  return (
    <SidebarLayoutEmployee>
    <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white flex items-center justify-center px-4 py-12">
      <motion.div
        className="max-w-md w-full bg-box-dark border border-gray-700 rounded-3xl shadow-2xl p-8 text-center backdrop-blur-lg"
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.h2
          className="text-3xl font-bold text-blue-500 mb-6"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          Resignation Submitted
        </motion.h2>

        <motion.div
          className="flex justify-center text-gray-500 mb-4"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          < CheckCircle size={48} />
        </motion.div>

        <h1 className="text-xl font-semibold text-white mb-2">
          Thank you, 
        </h1>
        <p className="text-gray-400 mb-4">
          Your resignation has been submitted for the  last working day is {" "} 
          <b className="text-red-400"> {lastDay}</b>.
        </p>

        <div className="bg-blue-500/10 border border-blue-400 text-blue-300 p-3 rounded-lg text-sm mb-4">
          Please ensure all handover tasks are completed before your last day.
        </div>

        <p className="text-gray-400 mb-6">
          Your manager will review and confirm your resignation soon.
        </p>



      <div >
        <button className="bg-yellow-600 p-2 rounded-md font-bold " onClick={navigate(-1)}>Go to dashboard</button>
      </div>
      </motion.div>
    </div>
    </SidebarLayoutEmployee>
  );
};

export default EmployeeResignationSuccess;
