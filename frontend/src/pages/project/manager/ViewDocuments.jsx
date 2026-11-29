// src/pages/ViewDocuments.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../WindowChat/sidebar/SideBar";
import SidebarLayout from "../../layout/SidebarLayout";

const ViewDocuments = () => {
  const { state } = useLocation();
  console.log(state);
  const navigate = useNavigate();
  const { title = "Documents", files = [] } = state || {};

  if (!files.length)
    return (
      <div className="text-white p-6">
        No documents found.
        <button
          onClick={() => navigate(-1)}
          className="block mt-4 text-blue-400 underline"
        >
          ← Go Back
        </button>
      </div>
    );

  return (
    <SidebarLayout>
      <div className="bg-gray-900 min-h-screen p-6 text-white">
        <h1 className="text-2xl font-bold mb-4">{title}</h1>
        <ul className="space-y-3">
          {files.map((file, i) => {
            const isPDF = file.fileUrl?.endsWith(".pdf");
            const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(file.fileUrl);
            return (
              <li key={i} className="bg-gray-800 p-4 rounded-lg">
                <p className="font-medium mb-2">
                  {file.fileName || `File ${i + 1}`}
                </p>
                {isPDF ? (
                  <iframe
                    src={file.fileUrl}
                    title={file.fileName}
                    className="w-full h-96 border border-gray-700 rounded"
                  />
                ) : isImage ? (
                  <img
                    src={file.fileUrl}
                    alt={file.name}
                    className="max-w-full max-h-96 rounded"
                  />
                ) : (
                  <a
                    href={file.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 underline"
                  >
                    Open File
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <button
          onClick={() => navigate(-1)}
          className="mt-6 text-blue-400 underline"
        >
          ← Go Back
        </button>
      </div>
    </SidebarLayout>
  );
};

export default ViewDocuments;
