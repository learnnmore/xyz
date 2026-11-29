import React, { useState } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import SidbarForCompany from "../../layout/SidbarForCompany";
import axiosInstance from "../../../components/ui/reusable/axiosInstance";

const CompanyResignationInbox = () => {
  const { state: resignation } = useLocation();
  const navigate = useNavigate();

  const isManager = !!resignation.managerId;

  const [modalOpen, setModalOpen] = useState(false);
  const [actionType, setActionType] = useState("");
  const [comment, setComment] = useState("");

  const openModal = (type) => {
    setActionType(type);
    setComment("");
    setModalOpen(true);
  };

  const handleModalConfirm = async () => {
    try {
      if (!comment.trim()) {
        toast.error("Comment is required");
        return;
      }

      if (isManager) {
        // Manager Resignation flow
        const status = actionType === "approve" ? "approved_by_company" : "rejected_by_company";
        const res = await axiosInstance.put(
          `/manager-resign/update-status/${resignation._id}`,
          {
            status,
            comment,
            adminId: resignation.companyId._id,
          },
          { withCredentials: true }
        );

        if (res.status === 200) {
          toast.success(`Manager resignation ${actionType}d successfully`);
        }
      } else {
        // Employee Resignation flow
        if (actionType === "approve") {
          await axiosInstance.put(`/resignation/approve/${resignation._id}`, {
            comment,
          });
          toast.success("Employee resignation approved");
        } else {
          await axiosInstance.put(`/resignation/reject/${resignation._id}`, {
            comment,
            rejectedById: resignation.companyId._id,
          });
          toast.success("Employee resignation rejected");
        }
      }

      navigate(-1);
    } catch (error) {
      toast.error(error.response?.data?.message || "Action failed");
      console.error(error);
    } finally {
      setModalOpen(false);
    }
  };

  return (
    <SidbarForCompany>
      <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white flex items-center justify-center px-4 py-12">
        <motion.div
          className="max-w-lg w-full bg-sidebar-dark rounded-lg shadow-lg p-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl font-bold mb-4">
            {isManager ? "Manager Resignation Request" : "Employee Resignation Request"}
          </h2>
          <div className="space-y-2">
            <p><strong>Name:</strong> {isManager ? resignation.managerId.fullName : resignation.employeeId?.jobInfo?.name}</p>
            <p><strong>Email:</strong> {isManager ? resignation.managerId.email : resignation.employeeId?.jobInfo?.email}</p>
            <p><strong>Reason:</strong> {resignation.resignationReason}</p>
            <p><strong>Status:</strong> {resignation.status}</p>
            <p><strong>Date:</strong> {new Date(resignation.createdAt).toLocaleDateString()}</p>
          </div>

          {/* Action buttons */}
          <div className="mt-6 flex justify-between">
            <button
              onClick={() => openModal("approve")}
              className="bg-green-600 px-4 py-2 rounded hover:bg-green-700"
            >
              Approve
            </button>
            <button
              onClick={() => openModal("reject")}
              className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
            >
              Reject
            </button>
          </div>

          {/* Modal */}
          {modalOpen && (
            <div className="mt-4">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Enter comment"
                className="w-full p-2 bg-gray-900 border border-gray-600 rounded text-white"
                rows={3}
              />
              <div className="flex justify-end gap-2 mt-2">
                <button
                  onClick={handleModalConfirm}
                  className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setModalOpen(false)}
                  className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </SidbarForCompany>
  );
};

export default CompanyResignationInbox;
