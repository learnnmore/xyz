import { useEffect, useState } from "react";
import SidebarLayout from "@/pages/layout/SidebarLayout";
import { Button } from "@/components/ui/Button";
import Onboarding from "./Onboarding";
import axiosInstanceManager from "@ui/reusable/axiosInstanceManager";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FaUserCheck } from "react-icons/fa";
import { notifyError, notifySuccess } from "../../../components/ui/reusable/toast";
import Footer from "../../../components/ui/Footer";



export default function OnboardingPage() {
  const [activeTab, setActiveTab] = useState("new");
  const [pendingEmployees, setPendingEmployees] = useState([]);
  const [completedEmployees, setCompletedEmployees] = useState([]);

 const fetchPendingFromEmployee = async()=>{
    try {
     
      const res = await axiosInstanceManager.get("/manager/pending-employee",{withCredentials:true});
     await setPendingEmployees(res.data.data);
     
    } catch (error) {
      // console.log(error)
    }
}
const fetchPendingFromMe = async()=>{
  try {
    const res = await axiosInstanceManager.get("/manager/complete-employee",{withCredentials:true});
   await setCompletedEmployees(res.data.data);
    // console.log(completedEmployees,"are")
  } catch (error) {
    // console.log(error)

  }
}

  useEffect(()=>{
    fetchPendingFromEmployee();
    fetchPendingFromMe();
  },[activeTab]);

  useEffect(()=>{
    console.log("updated on change in pendingemployess")
    console.log(pendingEmployees),
    console.log(completedEmployees)
  },[pendingEmployees,completedEmployees]);

  const handleNotifyEmployee = async (employee) => {
    try {
      const response = await axios.post(`/api/hr/notify-employee`, {
        email: employee?.jobInfo?.email,
        name: employee?.jobInfo?.name,
      });
  
      if (response.status === 200) {
        notifySuccess(`Notification sent to ${employee?.jobInfo?.email}`);
      }
    } catch (err) {
     
     notifyError("Failed to notify employee. Please try again.");
    }
  };
  

  return (
    <SidebarLayout>
     <div className="h-full bg-box-dark text-white py-6 px-4 font-sans">
      <motion.div
        className="max-w-6xl mx-auto bg-box-dark p-6 md:p-10 rounded-2xl shadow-lg border border-gray-700"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-3xl font-bold mb-6 text-blue-100">Employee Onboarding</h1>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8">
          <button
            onClick={() => setActiveTab("new")}
            className={`px-4 py-2 cursor-pointer rounded-md font-semibold text-sm border transition-all duration-300 ${
              activeTab === "new"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-[#2a2a2a] text-gray-300 border-gray-600 hover:bg-gray-700"
            }`}
          >
            New Onboarding
          </button>
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2 rounded-md font-semibold cursor-pointer text-sm border transition-all duration-300 ${
              activeTab === "pending"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-[#2a2a2a] text-gray-300 border-gray-600 hover:bg-gray-700"
            }`}
          >
            Pending Onboarding
          </button>
        </div>

        {/* Content */}
        <div>
          {activeTab === "new" ? (
            <NewOnboardingForm />
          ) : (
            <PendingOnboarding
              completedEmployees={completedEmployees}
              pendingEmployees={pendingEmployees}
            />
          )}
        </div>
      </motion.div>
    </div>
   
    </SidebarLayout>
  );
}

// New Onboarding Form Component
function NewOnboardingForm() {
  return (
  
    <Onboarding/>   
  );
}


// Placeholder for Pending Onboarding
const PendingOnboarding = ({ pendingEmployees, completedEmployees }) => {
  const navigate = useNavigate();

  return (
    <div className="  h-full bg-sidebar-dark border border-gray-600 rounded-lg text-white py-6 px-1 font-sans">
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: -60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <h1 className="text-4xl font-extrabold text-white flex items-center justify-center gap-3">
          <FaUserCheck className="text-3xl" /> Pending Onboarding
        </h1>
        <p className="text-gray-400 mt-2">Manage onboarding process for employees</p>
      </motion.div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Pending From Employees */}
        <motion.div
          className="bg-sidebar-dark  p-6 rounded-2xl shadow-lg border border-gray-700"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h2 className="text-xl font-semibold text-blue-100 mb-4">Pending Onboardings from Employee</h2>
          {pendingEmployees.length === 0 ? (
            <p className="text-gray-400">No pending onboardings yet.</p>
          ) : (
            <div className="space-y-4">
              {pendingEmployees?.map((employee) => (
                <div
                  key={employee._id}
                  className="bg-box-dark p-4 rounded-xl border border-gray-600"
                >
                  <h3 className="text-white font-semibold">{employee?.jobInfo?.name || "N/A"}</h3>
                  <p className="text-gray-400 text-sm">{employee?.jobInfo?.email || "N/A"}</p>
                  <p className="text-gray-500 text-xs mb-2">
                    Employee ID: {employee?.jobInfo?.employeeId || "N/A"}
                  </p>
                  <div className="flex justify-between text-sm font-medium">
                    <button
                      onClick={() => navigate(`/pending-employee/${employee._id}`, { state: { employee } })}
                      className="text-indigo-400 hover:text-indigo-600"
                    >
                      View Details
                    </button>
                    <span
                      onClick={() => handleNotifyEmployee(employee)}
                      className="text-green-400 hover:text-green-600 cursor-pointer"
                    >
                      Notify
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Pending From HR */}
        <motion.div
          className="bg-sidebar-dark  p-6 rounded-2xl shadow-lg border border-gray-700"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
        >
          <h2 className="text-xl font-semibold text-blue-100 mb-4">Pending Onboardings from You</h2>
          {completedEmployees.length === 0 ? (
            <p className="text-gray-400">No pending onboardings yet.</p>
          ) : (
            <div className="space-y-4">
              {completedEmployees.map((employee) => (
                <div
                  key={employee._id}
                  className="bg-box-dark p-4 rounded-xl border border-gray-600"
                >
                  <h3 className="text-white font-semibold">{employee?.jobInfo?.name || "N/A"}</h3>
                  <p className="text-gray-400 text-sm">{employee?.jobInfo?.email || "N/A"}</p>
                  <p className="text-gray-500 text-xs mb-2">
                    Employee ID: {employee?.jobInfo?.employeeId || "N/A"}
                  </p>
                  <button
                    onClick={() => navigate(`/complete-employee`, { state: { employee } })}
                    className="bg-green-500 text-white px-3 py-1 rounded-md text-sm font-semibold hover:bg-green-600"
                  >
                    Proceed
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};