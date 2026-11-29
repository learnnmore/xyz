import React, { useEffect, useState } from "react";
import SidebarLayout from "../../layout/SidebarLayout";
import { motion } from "framer-motion";
import {
  FaUserCheck,
  FaArrowLeft,
  FaArrowRight,
  FaBuilding,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";

import { setManagerEmployees } from "@redux/managerSlice";
import { setManagerProfile } from "@redux/managerSlice";
import { notifyError } from "../../../components/ui/reusable/toast";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";


const CompanyProfile = () => {
  const ITEMS_PER_PAGE = 4;
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState("basic");

    const ITEMS_PER_PAGE2 = 2;
  const [currentPage2, setCurrentPage2] = useState(1);


   const dispatch = useDispatch();

  const [employeesData, setEmployeesData] = useState([]);


const managerProfile = useSelector((state)=>state.manager.profile)



  const totalPages = Math.ceil(employeesData.length / ITEMS_PER_PAGE);
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentEmployees = employeesData.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const nextPage = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const prevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);

    const totalPages2 = Math.ceil(employeesData.length / ITEMS_PER_PAGE2);
  const startIdx2 = (currentPage2 - 1) * ITEMS_PER_PAGE2;
  const currentEmployees2 = employeesData.slice(startIdx2, startIdx2 + ITEMS_PER_PAGE2);

  const nextPage2 = () => currentPage2 < totalPages2 && setCurrentPage2(currentPage2 + 1);
  const prevPage2 = () => currentPage2 > 1 && setCurrentPage2(currentPage2 - 1);

  useEffect(() => {
    const fetchManagerProfile = async () => {
      try {
        const { data } = await axiosInstanceManager.get("/manager/my-profile");
       
        
        dispatch(setManagerProfile(data?.managerProfile)); 
        
      } catch (error) {
        notifyError("Manager profile fetch error");
      }
    };
  
    const fetchManagerEmployees = async () => {
      try {
        const { data } = await axiosInstanceManager.get("/manager/get-all-employee");
       
        setEmployeesData(data.employees)
        dispatch(setManagerEmployees(data.employees))
      } catch (error) {
        console.error("Manager employees fetch error:", error);
      }
    };
  
    fetchManagerProfile();
    fetchManagerEmployees();
  }, [dispatch]);
  

  const cardAnimation = {
    initial: { opacity: 0, x:-60},
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.4, ease: "easeOut" },
  };
  // if (!adminProfile) return <div>Loading...</div>;

  return (
    <SidebarLayout>
      <div className="h-fit  text-white py-6 -px-2 sm:px-4 font-sans">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          {/* <h1 className="text-4xl font-extrabold text-white flex items-center justify-center gap-3">
            <FaBuilding className="text-3xl" /> HR Profile
          </h1>
          <p className="text-gray-400 mt-2">Overview and onboarded employees</p> */}
        </motion.div>

<div className="flex flex-col lg:flex-row gap-6">
      <div className="w-full lg:w-7/12 mx-auto bg-box-dark rounded-xl shadow-lg text-gray-200">
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 p-6">
          <img
            src={managerProfile?.managerProfile?.url || "/placeholder.png"}
            alt={managerProfile?.name}
            className="rounded-full h-24 w-24 object-cover border-2 border-slate-300 shadow-lg shadow-gray-500"
          />
        </div>

        <h1 className="text-2xl font-bold text-center text-gray-100">{managerProfile?.name}</h1>
        <h2 className="text-sm text-center mt-2 mb-4 text-gray-400">{managerProfile?.role}</h2>

 <div className="border-b border-gray-700 px-6">
          <nav className="flex space-x-4 justify-center">
            {["basic", "address", "team"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2 px-4 cursor-pointer ${
                  activeTab === tab
                    ? "border-t-2 border-x-2 rounded-t-md font-bold bg-gray-700 border-gray-500 text-white"
                    : "text-gray-400"
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)} Info
              </button>
            ))}
          </nav>
        </div>

           <div className="p-6">
          {activeTab === "basic" && (
            <div className="space-y-3 text-sm text-gray-300">
              <p><span className="font-semibold">Email:</span> {managerProfile?.email}</p>
              <p><span className="font-semibold">Phone:</span> {managerProfile?.phoneNumber}</p>
              <p><span className="font-semibold">HR ID:</span> {managerProfile?.managerId}</p>
              <p><span className="font-semibold">Department:</span> {managerProfile?.department}</p>
              <p><span className="font-semibold">Domain:</span> {managerProfile?.domain}</p>
              <p><span className="font-semibold">Role:</span> {"HR"}</p>
            </div>
          )}

          {activeTab === "address" && (
            <div className="text-sm text-gray-300 space-y-3">
              <p><span className="font-medium">Location:</span> {managerProfile?.location}</p>
            </div>
          )}

       {activeTab === "team" && (
  <div className="text-sm text-gray-300 space-y-4">
    <h2 className="font-bold text-xl">Assigned Employees:</h2>
    {currentEmployees2.length > 0 ? (
      currentEmployees2.map((emp, index) => (
        <motion.div
          key={emp._id || index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="bg-gray-800 p-4 rounded-xl shadow hover:shadow-lg flex gap-4 items-center"
        >
          <img
            src={emp?.profileImage || "/th.webp"}
            alt={emp?.name}
            className="w-16 h-16 rounded-full border-2 border-white object-cover"
          />
          <div>
            <h3 className="text-white font-semibold text-lg">{emp?.name}</h3>
            <p className="text-gray-400">{emp?.designation}</p>
            <p className="text-gray-500 text-xs">{emp?.email}</p>
          </div>
        </motion.div>
      ))
    ) : (
      <p className="text-gray-400">No employees assigned yet.</p>
    )}

    {/* Reuse Pagination UI inside team tab */}
    <div className="flex justify-between items-center mt-6">
      <button
        onClick={prevPage2}
        disabled={currentPage2 === 1}
        className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
      >
        <FaArrowLeft /> Prev
      </button>
      <span className="text-gray-400 text-sm">
        Page {currentPage2} of {totalPages2}
      </span>
      <button
        onClick={nextPage2}
        disabled={currentPage2 === totalPages2}
        className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
      >
        Next <FaArrowRight />
      </button>
    </div>
  </div>
)}


  
 </div>
 </div>

          {/* Employees Section */}
          <div className="w-full lg:w-4/12">
          <motion.div
            className="bg-box-dark p-2  md:p-6 rounded-2xl shadow-lg border border-gray-700"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <h2 className="text-xl font-semibold text-blue-100 mb-4 flex items-center gap-2">
              <FaUserCheck /> Onboarded Employees
            </h2>
            <div className="space-y-4">
              {currentEmployees.map((emp, index) => (
                <motion.div
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-4 bg-sidebar-dark border-2 border-gray-600 p-4 rounded-xl shadow hover:shadow-lg transition-all"
              
                  key={index}
                 
                >
                   <img
                    src={emp.profileImage || "/th.webp"}
                    alt="Employee Profile"
                    className="w-16 h-16 rounded-full border-2 border-white object-cover"
                  />
                  <div>
                  <h3 className="text-white font-semibold">{emp.name}</h3>
                  <p className="text-gray-400">{emp.designation}</p>
                  <p className="text-gray-500 text-xs">Email: {emp.email}</p>
                  </div>
                  </motion.div>

              ))}
            </div>

              
                 
               

            {/* Pagination */}
            <div className="flex justify-between items-center mt-6">
              <button
                onClick={prevPage}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
              >
                <FaArrowLeft /> Prev
              </button>
              <span className="text-gray-400 text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={nextPage}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
              >
                Next <FaArrowRight />
              </button>
            </div>

            
          </motion.div>
          </div>
    </div>    
      </div>
    </SidebarLayout>
  );
};

export default CompanyProfile;
