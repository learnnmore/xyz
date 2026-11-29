import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import SidebarLayoutEmployee from "../../../layout/SidebarLayoutEmployee";
import axiosInstanceEmployee from "../../../../components/ui/reusable/axiosInstanceEmployee";

const ViewTask = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const comment = location.state;

  const [attachmentUrls, setAttachmentUrls] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
const [modalImage, setModalImage] = useState("");

useEffect(() => {
  const handleEsc = (e) => {
    if (e.key === "Escape") {
      setIsModalOpen(false);
    }
  };

  window.addEventListener("keydown", handleEsc);
  return () => window.removeEventListener("keydown", handleEsc);
}, []);



  useEffect(() => {
    const fetchAttachments = async () => {
      if (!comment?.attachments?.length) return;

      try {
        const res = await axiosInstanceEmployee.post("project/comments/docs", {
          ids: comment.attachments,
        });


        const idToUrlMap = res.data.responseMap; // { id: url }
        const urls = comment.attachments.map((id) => idToUrlMap[id]);
        
        setAttachmentUrls(urls);
        console.log(attachmentUrls)
      } catch (err) {
        console.error("Error fetching comment attachments:", err);
      }
    };

    fetchAttachments();
  }, [comment]);

  if (!comment) {
    return (
      <div className="text-white p-6">
        <p className="text-red-500">No comment data available.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-blue-700 rounded hover:bg-blue-800"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    
    <SidebarLayoutEmployee>
      <div className="max-w-3xl mx-auto p-6 text-white">
        <button
          onClick={() => navigate(-1)}
          className="text-blue-400 hover:underline text-sm mb-4"
        >
          ← Back
        </button>

        <div className="bg-gray-900 p-6 rounded-xl border border-gray-700">
          <h2 className="text-2xl font-bold mb-3">Comment</h2>

          <p className="text-sm mb-2">{comment.text}</p>
          <p className="text-xs text-gray-400 mb-4">
            – {comment?.byOnboarding?.jobInfo?.name || "User"} •{" "}
            {new Date(comment.createdAt).toLocaleString()}
          </p>

          {attachmentUrls.length > 0 && (
            <div className="mt-4">
              <h4 className="text-lg font-semibold mb-2">Attachments</h4>
              <div className="flex flex-wrap gap-4">
                {attachmentUrls.map((url, idx) => {
                  const isImage = /\.(jpg|jpeg|png|gif)$/i.test(url);
                  return (
                    <div key={idx} className="bg-gray-800 p-3 rounded w-fit">
                      {isImage ? (
                       <img
  src={url}
  alt={`attachment-${idx}`}
  className="w-32 h-32 object-cover rounded cursor-pointer hover:scale-105 transition"
  onClick={() => {
    setModalImage(url);
    setIsModalOpen(true);
  }}
/>

                      ) : (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-300 hover:underline text-sm"
                        >
                          View File {idx + 1}
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
  {isModalOpen && (
  <div
    className="fixed inset-0 z-50 bg-black bg-opacity-70 flex items-center justify-center"
    onClick={() => setIsModalOpen(false)}
  >
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      {/* Close button */}
      <button
        className="absolute top-2 right-2 text-white bg-gray-500 px-1 rounded-lg text-3xl font-bold z-10 hover:text-red-500"
        onClick={() => setIsModalOpen(false)}
      >
        &times;
      </button>

      {/* Image */}
      <img
        src={modalImage}
        alt="Zoomed Attachment"
        className="max-w-[90vw] max-h-[90vh] rounded-lg shadow-lg"
      />
    </div>
  </div>
)}


    </SidebarLayoutEmployee>
  );
};

export default ViewTask;
