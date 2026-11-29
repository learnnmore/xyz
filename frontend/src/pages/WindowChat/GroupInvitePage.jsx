import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import axiosInstanceEmployee from "../../components/ui/reusable/axiosInstanceEmployee";

export default function GroupInvitePage() {
  const { conversationId, action } = useParams();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleAccept = async () => {
    try {
      const res = await axiosInstanceEmployee.patch(
        `/chat/group-invite/${conversationId}/${action}`,
        {},
        { withCredentials: true }
      );

      setStatusMessage(res.data.message || "Invitation accepted.");
    } catch (err) {
      const msg = err.response?.data?.message || "Something went wrong.";
      setStatusMessage(msg);
    } finally {
      setShowModal(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
  };

  if (statusMessage) {
    return (
      <div className="min-h-screen bg-gray-800 flex justify-center items-center p-4">
        <div className="bg-gray-700 rounded-xl shadow-lg max-w-sm w-full p-8 text-center space-y-4">
          <h2 className="text-white text-xl font-semibold">{statusMessage}</h2>
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-md"
            onClick={() => navigate("/chat")}
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-800 flex justify-center items-center p-4">
      <div className="bg-gray-700 rounded-xl shadow-lg max-w-sm w-full p-8 flex flex-col items-center justify-center space-y-6">
        <h1 className="text-white text-2xl font-bold text-center">
          Welcome to BGTPeople Chat
        </h1>

        <img
          src="/photo3.png"
          alt="BGTPeople Chat Logo"
          className="w-32 h-32 rounded-full object-cover shadow-md"
        />

        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Click here to {action === "reject" ? "reject" : "accept"} the request
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
          <div className="bg-gray-900 rounded-lg shadow-xl max-w-md w-full p-6 text-white">
            <h2 className="text-xl font-semibold mb-6 text-center">
              Are you sure you want to{" "}
              {action === "reject" ? "reject" : "accept"}?
            </h2>

            <div className="flex justify-center space-x-6">
              <button
                onClick={handleAccept}
                className="bg-blue-600 hover:bg-blue-700 transition-colors duration-300 rounded-md px-6 py-2 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Yes
              </button>
              <button
                onClick={handleClose}
                className="bg-red-600 hover:bg-red-700 transition-colors duration-300 rounded-md px-6 py-2 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
