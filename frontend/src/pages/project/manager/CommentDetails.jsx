import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Paperclip, ExternalLink } from "lucide-react";
import SidebarLayout from "../../layout/SidebarLayout";

const isImageFile = (url = "") => /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(url);

const isPdfFile = (url = "") => /\.pdf$/i.test(url);

const CommentDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const comment = state?.comment;
  console.log(comment);

  if (!comment) {
    return <div className="p-6 text-white">No comment data found.</div>;
  }

  return (
    <SidebarLayout>
      <div className="p-6 max-w-3xl mx-auto text-gray-300 min-h-screen">
        <button
          className="mb-4 flex items-center gap-2 text-blue-400 hover:underline"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div className="bg-gray-900 p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-2">Comment Details</h2>

          <p className="text-sm text-gray-400 mb-4">
            By:{" "}
            <span className="text-white font-medium">
              {comment?.byOnboarding?.jobInfo?.name || "Unknown"}
            </span>{" "}
            • {new Date(comment.createdAt).toLocaleString()}
          </p>

          <p className="text-gray-200 mb-6 whitespace-pre-line">
            {comment.text}
          </p>

          {/* Documents */}
          {comment?.attachments?.length > 0 && (
            <div className="mt-4 bg-gray-800 p-4 rounded border border-gray-700">
              <h3 className="flex items-center gap-2 text-white font-semibold mb-4">
                <Paperclip size={16} /> Attached Documents
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {comment?.attachments?.map((doc, i) => {
                  const isImage = isImageFile(doc.fileUrl);
                  const isPdf = isPdfFile(doc.fileUrl);
                  const fileName = doc.fileName || `Document ${i + 1}`;

                  return (
                    <div
                      key={i}
                      className="border border-gray-600 rounded p-2 bg-gray-900"
                    >
                      {isImage ? (
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img
                            src={doc.fileUrl}
                            alt={fileName}
                            className="h-32 object-cover rounded hover:scale-105 transition-transform"
                          />
                          <p className="mt-2 text-sm text-blue-400 text-center hover:underline">
                            {fileName}
                          </p>
                        </a>
                      ) : isPdf ? (
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between px-3 py-2 bg-gray-700 rounded text-blue-400 hover:bg-gray-600"
                        >
                          <span>{fileName}</span>
                          <ExternalLink size={16} />
                        </a>
                      ) : (
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 underline"
                        >
                          {fileName}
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
    </SidebarLayout>
  );
};

export default CommentDetails;
