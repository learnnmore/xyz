import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import SidebarLayout from "../../layout/SidebarLayout";
import { FileText, Download, Eye, Users, Calendar, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import axiosInstanceManager from "@/components/ui/reusable/axiosInstanceManager";

const getFileIcon = (type = "") => {
  if (type.includes("image")) return "🖼️";
  if (type.includes("pdf")) return "📄";
  if (type.includes("zip") || type.includes("rar")) return "📦";
  return "📁";
};

const ProjectDocuments = () => {
  const { state } = useLocation();
  const project = state?.project;
  const [allProjectDocuments, setAllProjectDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllProjectDocuments = async () => {
      if (!project?.works?.length) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // Fetch all documents from all tasks
        const allDocs = [];
        
        for (const task of project.works) {
          try {
            const res = await axiosInstanceManager.get(
              `/project/work/${task}`,
              { withCredentials: true }
            );
            
            if (res.data.work?.documents?.length > 0) {
              // Add task information to each document
              const docsWithTaskInfo = res.data.work.documents.map(doc => ({
                ...doc,
                taskTitle: res.data.work.title,
                taskId: res.data.work._id,
                taskStatus: res.data.work.status,
                uploadedBy: res.data.work.uploadedBy || res.data.work.createdBy,
                uploadedAt: res.data.work.createdAt
              }));
              allDocs.push(...docsWithTaskInfo);
            }
          } catch (error) {
            console.error(`Error fetching documents for task ${task}:`, error);
          }
        }
        
        setAllProjectDocuments(allDocs);
      } catch (error) {
        console.error("Error fetching project documents:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllProjectDocuments();
  }, [project]);

  if (!project) return <div className="text-white">No project found.</div>;

  return (
    <SidebarLayout>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="p-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <Link
              to="/manager-project/project-details"
              state={{ project }}
              className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors duration-200 mb-4"
            >
              <ArrowLeft size={20} />
              Back to Project Details
            </Link>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              📂 Project Documents
            </h1>
            <p className="text-gray-400 mt-2">
              All documents from {project.name} ({allProjectDocuments.length} documents)
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
              <p className="text-gray-400 text-lg">Loading documents...</p>
            </div>
          ) : allProjectDocuments.length > 0 ? (
            <div className="grid gap-4">
              {allProjectDocuments.map((doc, idx) => (
                <div
                  key={idx}
                  className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="text-4xl">{getFileIcon(doc?.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-white text-lg">
                            {doc.name || `Document ${idx + 1}`}
                          </h3>
                          <span className="px-2 py-1 rounded-full text-xs font-bold bg-blue-500 text-blue-900">
                            {doc.taskStatus}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
                          <div className="flex items-center gap-2">
                            <FileText size={14} />
                            <span>From: {doc.taskTitle}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users size={14} />
                            <span>By: {doc.uploadedBy?.name || "Unknown"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar size={14} />
                            <span>
                              {doc.uploadedAt 
                                ? new Date(doc.uploadedAt).toLocaleDateString()
                                : "Unknown date"
                              }
                            </span>
                          </div>
                        </div>

                        <div className="mt-2 text-xs text-gray-500">
                          {doc.type || "Unknown type"} · {doc.size || "Unknown size"}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      {/* View Button */}
                      <button
                        onClick={() => window.open(doc.url || "#", "_blank")}
                        className="p-3 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
                        title="View Document"
                      >
                        <Eye size={18} className="text-white" />
                      </button>

                      {/* Download Button */}
                      <a
                        href={doc.url || "#"}
                        download
                        className="p-3 rounded-lg bg-green-600 hover:bg-green-700 transition-colors duration-200"
                        title="Download Document"
                      >
                        <Download size={18} className="text-white" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText size={64} className="mx-auto mb-4 text-gray-500" />
              <h2 className="text-2xl font-semibold text-gray-300 mb-2">No Documents Found</h2>
              <p className="text-gray-400 text-lg">
                No documents have been uploaded to any tasks in this project yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </SidebarLayout>
  );
};

export default ProjectDocuments;
