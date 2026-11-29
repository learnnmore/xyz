import React, { useState } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import SidebarLayout from "../layout/SidebarLayout";
import axiosInstanceManager from "../../components/ui/reusable/axiosInstanceManager";
import { toast } from "react-hot-toast";

const ManagerResignationInbox = () => {
  const { state: resignation } = useLocation();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [actionType, setActionType] = useState(""); // 'approve' or 'reject'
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

      if (actionType === "approve") {
  const res =       await axiosInstanceManager.put(`/resignation/approve/${resignation._id}`, {
          comment,
        });

        if(res.status == 200){
          navigate("/manager-setting/approved",{state:resignation})
        }

       
      } else {
        await axiosInstanceManager.put(`/api/resignation/reject/${resignation._id}`, {
          comment,
          rejectedById: resignation.managerId,
        });
        toast.success("Resignation rejected");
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
    <SidebarLayout>
      <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white flex items-center justify-center px-4 py-12">
        <motion.div
          className="max-w-lg w-full bg-box-dark border border-gray-700 rounded-3xl shadow-2xl p-8 backdrop-blur-lg"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex justify-center mb-4 text-yellow-400">
            <Clock size={48} />
          </div>
          <h2 className="text-2xl font-semibold text-center mb-4">Resignation Request</h2>
          <p className="mb-2 text-gray-300">
            <strong>Employee Id:</strong> {resignation.employeeId.jobInfo.employeeId}
          </p>
          <p className="mb-2 text-gray-300">
            <strong>Employee Name:</strong> {resignation.employeeId.jobInfo.name}
          </p>
          <p className="mb-2 text-gray-300">
            <strong>Reason:</strong> {resignation.resignationReason}
          </p>
          <p className="mb-2 text-gray-300">
            <strong>Status:</strong> {resignation.status}
          </p>
          <p className="mb-2 text-gray-300">
            <strong>Last Working Day:</strong>{" "}
            <span className="text-red-400">{resignation.resignationDate.slice(0, 10)}</span>
          </p>

          <div className="flex gap-4 mt-6">
            <button
              onClick={() => openModal("approve")}
              className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded-lg"
            >
              Approve
            </button>
            <button
              onClick={() => openModal("reject")}
              className="w-full bg-violet-600 hover:bg-violet-500 py-2 rounded-lg"
            >
              Reject
            </button>
          </div>
        </motion.div>
      </div>

      {/* === Modal === */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-[#1f2937] border border-gray-700 p-6 rounded-2xl w-full max-w-md shadow-lg">
            <h3 className="text-xl font-semibold text-white mb-4 capitalize">
              {actionType} Resignation
            </h3>
            <textarea
              className="w-full p-2 rounded-lg bg-[#111827] text-white border border-gray-600"
              rows="4"
              placeholder="Enter your comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className="flex justify-end gap-4 mt-4">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded bg-gray-600 hover:bg-gray-500 text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleModalConfirm}
                className={`px-4 py-2 rounded ${
                  actionType === "approve"
                    ? "bg-blue-600 hover:bg-blue-500"
                    : "bg-violet-600 hover:bg-violet-500"
                } text-white`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </SidebarLayout>
  );
};

export default ManagerResignationInbox;
