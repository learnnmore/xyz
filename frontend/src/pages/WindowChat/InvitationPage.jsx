import React from "react";
import { useState } from "react";
import axiosInstanceEmployee from "../../components/ui/reusable/axiosInstanceEmployee";
import { notifyError, notifySuccess } from "../../components/ui/reusable/toast";
import socket from "../../utils/socket";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

const InvitationPage = () => {
  const [showModal, setShowModal] = useState(false);
  const userId = useSelector((state) => state?.employee?.profile?.id);
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const handleAccept = async () => {
    try {
      const { data } = await axiosInstanceEmployee.post(
        "/chat/accept-invitation",
        { token }
      );

      if (data.success) {
        notifySuccess(data.message);
        setShowModal(false);
        if (socket.connected) {
          socket.emit("register_user", userId);
          console.log("User joined socket room:", userId);
        } else {
          socket.on("connect", () => {
            socket.emit("register_user", userId);
            console.log(
              "user joined socket room:",
              userId
            );
          });
        }
      }
    } catch (error) {
      const message = error.response?.data?.message;
      console.error(message || error.message);
      notifyError(message);
    }
  };

  const handleClose = () => {
    setShowModal(false);
  };

  return (
    <div>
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
            Click here to accept the request
          </button>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
            <div className="bg-gray-900 rounded-lg shadow-xl max-w-md w-full p-6 text-white">
              <h2 className="text-xl font-semibold mb-6 text-center">
                Are you sure you want to accept?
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
    </div>
  );
};

export default InvitationPage;
