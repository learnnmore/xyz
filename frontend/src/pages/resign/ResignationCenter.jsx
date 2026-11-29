import React, { useState, useEffect } from "react";
import SidebarLayoutEmployee from "@layout/SidebarLayoutEmployee";
import EmployeeResignationForm from "./EmployeeResignationForm";
import ResignationApprovalList from "./ResignationApprovalList"; // to be created
import { motion } from "framer-motion";
import { useSelector } from "react-redux";

const ResignationCenter = () => {
  const [activeTab, setActiveTab] = useState("mine"); // "mine" or "approve"
  const [isTeamLead,setIsTeamLead] = useState(useSelector((state)=>state.employee.profile).reportingBy.length == 0?false:true);

  

//   useEffect(() => {
//     // Replace with real API or context
//     const checkIfTeamLead = async () => {
//       const role = localStorage.getItem("role"); // or get via API
//       setIsTeamLead(role === "team-lead");
//     };
//     checkIfTeamLead();
//   }, []);

  return (
    <SidebarLayoutEmployee>
      <motion.div
        className="p-6 bg-box-dark rounded-2xl border border-gray-700 shadow-xl text-white"
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-xl font-bold mb-4">📝 Resignation Center</h2>

        {/* Tab Buttons */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab("mine")}
            className={`px-4 py-2 rounded-full ${
              activeTab === "mine"
                ? "bg-blue-600 text-white"
                : "bg-gray-700 text-gray-300"
            }`}
          >
            My Resignation
          </button>
          {isTeamLead && (
            <button
              onClick={() => setActiveTab("approve")}
              className={`px-4 py-2 rounded-full ${
                activeTab === "approve"
                  ? "bg-green-600 text-white"
                  : "bg-gray-700 text-gray-300"
              }`}
            >
              Approve Resignations
            </button>
          )}
        </div>

        {/* Tabs Content */}
        {activeTab === "mine" ? (
          <EmployeeResignationForm />
        ) : (
          <ResignationApprovalList />
        )}
      </motion.div>
    </SidebarLayoutEmployee>
  );
};

export default ResignationCenter;
