import React, { useEffect, useState } from "react";
import axiosInstance from "../../components/ui/reusable/axiosInstance";
import { notifySuccess, notifyError } from "../../components/ui/reusable/toast";
import { useLocation } from "react-router-dom";

const ResignationApprovalList = () => {
  const [requests, setRequests] = useState([]);
  const location = useLocation();
  const passedResignation = location.state?.resignation;

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [actionType, setActionType] = useState(""); // 'approved' or 'rejected'
  const [comment, setComment] = useState("");

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const { data } = await axiosInstance.get("/resignation/reporting-approvals", { withCredentials: true });
        setRequests(data.pending || []);
      } catch (error) {
        notifyError("Failed to fetch resignation requests.");
      }
    };
    fetchRequests();
  }, []);

  const openModal = (id, type) => {
    setSelectedId(id);
    setActionType(type);
    setComment("");
    setModalOpen(true);
  };

const handleModalConfirm = async () => {
  if (!comment.trim()) {
    notifyError("Comment is required.");
    return;
  }

  try {
    const endpoint = actionType === "approved" 
      ? `/resignation/approve/${selectedId}` 
      : `/resignation/reject/${selectedId}`;

    const { data } = await axiosInstance.put(
      endpoint,
      { comment },
      { withCredentials: true }
    );
    console.log(data)

    notifySuccess(data.message);
    setRequests((prev) => prev.filter((req) => req._id !== selectedId));
  } catch (error) {
    notifyError("Action failed.");
  } finally {
    setModalOpen(false);
  }
};


  return (
    <div className="space-y-4">
      {requests.length === 0 ? (
        <p className="text-gray-400">No pending resignations.</p>
      ) : (
        requests.map((req) => (
          <div
            key={req._id}
            className="bg-sidebar-dark border border-gray-600 p-4 rounded-xl flex justify-between items-center"
          >
            <div>
              <p><strong>{req?.employeeId?.jobInfo?.name}</strong></p>
              <p className="text-sm text-gray-400">{req?.employeeId?.jobInfo?.employeeId}</p>
              <p className="text-sm text-gray-400">Last Day: {req.resignationDate.slice(0, 10)}</p>
              <p className="text-sm text-gray-400">Reason: {req.resignationReason}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openModal(req._id, "approved")}
                className="bg-green-600 px-3 py-1 rounded-full text-sm"
              >
                Approve
              </button>
              <button
                onClick={() => openModal(req._id, "rejected")}
                className="bg-red-600 px-3 py-1 rounded-full text-sm"
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}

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
                  actionType === "approved"
                    ? "bg-green-600 hover:bg-green-500"
                    : "bg-red-600 hover:bg-red-500"
                } text-white`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResignationApprovalList;
