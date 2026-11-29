  import React from "react";
  import { useLocation } from "react-router-dom";
  import { motion } from "framer-motion";
  import { MailCheck, ShieldCheck, Mail } from "lucide-react";

  const EmployeeOnboardingSuccess = () => {
    const location = useLocation();
    const { id, manager, email } = location.state || {};

    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white flex items-center justify-center px-4 py-12">
        <motion.div
          className="max-w-md w-full bg-gradient-to-br from-[#121722] via-[#13181e] to-[#0f172a] border border-gray-700 rounded-3xl shadow-2xl p-8 text-center backdrop-blur-lg"
          initial={{ opacity: 0, scale: 1.2 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
        >
          <motion.h2
            className="text-3xl font-bold text-blue-500 mb-6"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            BGTPeople
          </motion.h2>

          <motion.div
            className="flex justify-center text-green-400 mb-4"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <ShieldCheck size={48} />
          </motion.div>

          <h1 className="text-xl font-semibold text-white mb-2">
            Onboarding Completed
          </h1>
          <p className="text-gray-400 mb-4">
            Thank you! Your employeeId is <b className="text-blue-400">{id}</b>.
            Your onboarding has been successfully submitted.
          </p>

          <div className="bg-yellow-500/10 border border-yellow-400 text-yellow-300 p-3 rounded-lg text-sm mb-4">
            <strong>Important:</strong> Keep your ID and password safe. Do not
            share it with anyone.
          </div>

          <p className="text-gray-400 mb-6">
            Our team will verify your details. You will be notified once
            everything is confirmed.
          </p>

          <div className="flex items-center justify-center text-sm text-gray-400">
            <Mail size={18} className="mr-2 text-blue-400" />
            For help, contact: <span className="ml-1 text-white">{manager}</span>{" "}
            <a
              href={`mailto:${email}`}
              className="ml-2 text-blue-500 underline hover:text-blue-400"
            >
              {email}
            </a>
          </div>
        </motion.div>
      </div>
    );
  };

  export default EmployeeOnboardingSuccess;
