import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@ui/Card";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";
import SidbarForCompany from "../../layout/SidbarForCompany";
import { useSelector } from "react-redux";

const CompanyResignationPage = () => {
  const companyid = useSelector((state)=>state.company.profile)._id;
  
  const [activeTab, setActiveTab] = useState("pending");
  const [activeType, setActiveType] = useState("employee"); // 'employee' or 'manager'

  const [pendingEmpResignations, setPendingEmpResignations] = useState([]);
  const [historyEmpResignations, setHistoryEmpResignations] = useState([]);

  const [managerResignations, setManagerResignations] = useState([]);
  const navigate = useNavigate();

  const handleProceed = (resignation, type) => {
    const route = type === "manager" ? "/company/resignationInbox" : "/company/resignationInbox";
    navigate(route, { state: resignation });
  };

  const fetchResignations = async () => {
    try {
      const [pendingRes, historyRes, managerRes] = await Promise.all([
        axiosInstance.get("/resignation/company/pending-approvals", { withCredentials: true }),
        axiosInstance.get("/resignation/company-all", { withCredentials: true }),
        axiosInstance.get(`/manager-resign/company/${companyid}`, { withCredentials: true }), // Replace with dynamic ID if needed
      ]);

      setPendingEmpResignations(pendingRes.data.pending || []);
      setHistoryEmpResignations(historyRes.data || []);
      console.log(historyRes.data)
      setManagerResignations(managerRes.data || []);
    } catch (err) {
      console.error("Error fetching resignations", err);
    }
  };

  useEffect(() => {
    fetchResignations();
  }, []);

  const renderCard = (resignation, type) => {
    const name = type === "manager" ? resignation?.managerId?.fullName : resignation?.employeeId?.jobInfo?.name;
    const email = type === "manager" ? resignation?.managerId?.email : resignation?.employeeId?.jobInfo?.email;

    return (
      <Card key={resignation._id} className="bg-sidebar-dark border border-gray-700 text-white">
        <CardContent className="p-4 space-y-2">
          <p><strong>{type === "manager" ? "Manager" : "Employee"}:</strong> {name}</p>
          <p><strong>Email:</strong> {email}</p>
          <p><strong>Status:</strong> {resignation.status}</p>
          <p><strong>Reason:</strong> {resignation.resignationReason}</p>
          <p><strong>Date:</strong> {new Date(resignation.createdAt).toLocaleDateString()}</p>

          {(activeTab === "pending" && type === "manager") && (
            <button
              onClick={() => handleProceed(resignation, type)}
              className="bg-green-600 rounded-md font-bold p-2 text-white"
            >
              Proceed
            </button>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <SidbarForCompany>
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-white"
      >
        <h2 className="text-2xl font-bold mb-4">📝 Company Resignation Approvals</h2>

        {/* Tabs */}
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2 rounded-md ${activeTab === "pending" ? "bg-blue-700" : "bg-gray-800"} text-white`}
          >
            Pending Approval
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 rounded-md ${activeTab === "history" ? "bg-green-700" : "bg-gray-800"} text-white`}
          >
            Resignations History
          </button>
        </div>

        {/* Type Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveType("employee")}
            className={`px-3 py-1 rounded ${activeType === "employee" ? "bg-yellow-600" : "bg-gray-700"} text-white`}
          >
            Employee
          </button>
          <button
            onClick={() => setActiveType("manager")}
            className={`px-3 py-1 rounded ${activeType === "manager" ? "bg-yellow-600" : "bg-gray-700"} text-white`}
          >
            Manager
          </button>
        </div>

        {/* Render resignations */}
        <div className="space-y-4">
          {activeTab === "pending" && activeType === "employee" &&
            (pendingEmpResignations.length > 0 ? (
              pendingEmpResignations.map((r) => renderCard(r, "employee"))
            ) : (
              <p className="text-gray-400">No pending employee approvals.</p>
            ))}

          {activeTab === "pending" && activeType === "manager" &&
            (managerResignations.filter(r => r.status === "submitted").length > 0 ? (
              managerResignations.filter(r => r.status === "submitted").map((r) => renderCard(r, "manager"))
            ) : (
              <p className="text-gray-400">No pending manager resignations.</p>
            ))}

          {activeTab === "history" && activeType === "employee" &&
            (historyEmpResignations.length > 0 ? (
              historyEmpResignations.map((r) => renderCard(r, "employee"))
            ) : (
              <p className="text-gray-400">No employee resignation history found.</p>
            ))}

          {activeTab === "history" && activeType === "manager" &&
            (managerResignations.length > 0 ? (
              managerResignations.map((r) => renderCard(r, "manager"))
            ) : (
              <p className="text-gray-400">No manager resignation history found.</p>
            ))}
        </div>
      </motion.div>
    </SidbarForCompany>
  );
};

export default CompanyResignationPage;
