import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@ui/Card";
import SidebarLayout from "../../layout/SidebarLayout";
import { motion } from "framer-motion";
import axiosInstanceManager from "../../../components/ui/reusable/axiosInstanceManager";
import { useNavigate } from "react-router-dom";

const ManagerResignationPage = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [pendingResignations, setPendingResignations] = useState([]);
  const [historyResignations, setHistoryResignations] = useState([]);
  const [showModal, setShowModal] = useState(false);
const [existingResignation, setExistingResignation] = useState(null);
const [resignationReason, setResignationReason] = useState("");
const [resignationDate, setResignationDate] = useState("");


   const navigate = useNavigate(); //  initialize navigation

  const handleProceed = (resignation) => {
  
    navigate("/manager/resignationInbox",{state:resignation});
  };

  const fetchResignations = async () => {
    try {
      const [pendingRes, historyRes] = await Promise.all([
        axiosInstanceManager.get("/resignation/pending-approvals", { withCredentials: true }),
        axiosInstanceManager.get("/resignation/all", { withCredentials: true }),
      ]);

    
      
     
      setPendingResignations(pendingRes.data.pending || []);
      setHistoryResignations(historyRes.data || []);
    } catch (err) {
      console.error("Error fetching resignations", err);
    }
  };

  useEffect(() => {
    fetchResignations();
  }, []);

  const renderResignation = (resignation) => (
    <Card key={resignation._id} className="bg-sidebar-dark border border-gray-700 text-white">
      <CardContent className="p-4 space-y-2">
        <p><strong>Employee:</strong> {resignation?.employeeId?.jobInfo.name}</p>
          <p><strong>Email:</strong> {resignation?.employeeId?.jobInfo.email}</p>
        <p><strong>Status:</strong> {resignation.status}</p>
        <p><strong>Reason:</strong> {resignation.resignationReason}</p>
        <p><strong>Date:</strong> {new Date(resignation.createdAt).toLocaleDateString()}</p>
      </CardContent>
    </Card>
  );

  const renderResignation2 = (resignation) => (
    <Card key={resignation._id} className="bg-sidebar-dark border border-gray-700 text-white">
      <CardContent className="p-4 space-y-2">
        <p><strong>Employee:</strong> {resignation?.employeeId?.jobInfo.name}</p>
          <p><strong>Email:</strong> {resignation?.employeeId?.jobInfo.email}</p>
        <p><strong>Status:</strong> {resignation.status}</p>
        <p><strong>Reason:</strong> {resignation.resignationReason}</p>
        <p><strong>Date:</strong> {new Date(resignation.createdAt).toLocaleDateString()}</p>
         <button
          onClick={() => handleProceed(resignation)}
          className="bg-green-600 rounded-md font-bold p-2 text-white"
        >
          Proceed
        </button>
      </CardContent>
    </Card>
  );


  const handlePlusClick = async () => {
  try {
    const { data } = await axiosInstanceManager.get("/manager-resign/me", {
      withCredentials: true,
    });
    setExistingResignation(data); // 👈 set resignation if found
    setShowModal(true); // open modal
  } catch (err) {
    if (err.response?.status === 404) {
      // No resignation exists
      setExistingResignation(null);
      setShowModal(true);
    } else {
      console.error("Error checking resignation", err);
    }
  }
};


const handleSubmitResignation = async () => {
  try {
    await axiosInstanceManager.post(
      "/manager-resign/submit",
      {
        resignationReason,
        resignationDate,
      },
      { withCredentials: true }
    );
    setShowModal(false);
    fetchResignations(); // refresh list
  } catch (err) {
    console.error("Failed to submit resignation", err);
  }
};





  return (
    <SidebarLayout>
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-white"
      >
        <h2 className="text-2xl font-bold mb-4">📝 Resignation Approvals</h2>

                   <button
    onClick={handlePlusClick}
    className="bg-gray-600 hover:bg-blue-800 hover:cursor-pointer text-white  px-4 p-2 rounded-full mb-4"
  >
  My Resignation
  </button>

        {/* Manual Tab Buttons */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2 rounded-md ${
              activeTab === "pending" ? "bg-blue-700 text-white" : "bg-gray-800 text-gray-400"
            }`}
          >
            Pending Approval
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 rounded-md ${
              activeTab === "history" ? "bg-green-700 text-white" : "bg-gray-800 text-gray-400"
            }`}
          >
            Approval History
          </button>

        </div>

        {/* Tab Content */}
        {activeTab === "pending" && (
          <div className="space-y-4">
            {pendingResignations.length > 0 ? (
              pendingResignations.map(renderResignation2)
            ) : (
              <p className="text-gray-400">No pending approvals.</p>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-4">
            {historyResignations.length > 0 ? (
              historyResignations.map(renderResignation)
            ) : (
              <p className="text-gray-400">No approval history found.</p>
            )}
          </div>
        )}
      </motion.div>


      {showModal && (
  <div className="fixed inset-0 bg-black/80 bg-opacity-60 z-50 flex items-center justify-center">
    
    <div className="bg-sidebar-dark text-gray-300 p-6 rounded-xl w-[90%] max-w-md">
      
      <h3 className="text-xl font-semibold mb-4">
        {existingResignation ? "Your Resignation Status" : "Submit Resignation"}
      </h3>

      {existingResignation ? (
        <>
          <p><strong>Status:</strong> {existingResignation.status}</p>
          <p><strong>Reason:</strong> {existingResignation.resignationReason}</p>
          <p><strong>Date:</strong> {new Date(existingResignation.resignationDate).toLocaleDateString()}</p>
        </>
      ) : (
        <>
          <label className="block mb-2">Reason:</label>
          <textarea
            className="w-full p-2 border rounded mb-4"
            value={resignationReason}
            onChange={(e) => setResignationReason(e.target.value)}
          />

          <label className="block mb-2">Date:</label>
          <input
            type="date"
            className="w-full p-2 border rounded mb-4"
            value={resignationDate}
            onChange={(e) => setResignationDate(e.target.value)}
          />

          <button
            onClick={handleSubmitResignation}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Submit
          </button>
        </>
      )}

      <button
        onClick={() => setShowModal(false)}
        className="mt-4 ml-4 text-white font-semibold bg-yellow-800 p-2 rounded-md "
      >
        Close
      </button>
    
    </div>
  </div>
)}

    </SidebarLayout>
  );
};

export default ManagerResignationPage;
