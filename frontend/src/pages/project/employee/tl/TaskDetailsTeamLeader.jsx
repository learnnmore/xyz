import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  FileText,
  MessageSquare,
  ArrowRight,
  Paperclip,
  ClipboardList,
} from "lucide-react";
import SidebarLayoutEmployee from "../../../layout/SidebarLayoutEmployee";

const TaskDetailsTeamLeader = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const task = state?.task;
  console.log(task);

  const handleCommentClick = (comment) => {
    navigate("/employee-project/comment-details", { state: { comment } });
  };

  if (!task) {
    return (
      <div className="text-white bg-gray-900 p-6 rounded-lg mt-4 shadow-lg">
        No task data found.
        <button
          className="block mt-4 px-4 py-2 bg-blue-600 text-white rounded"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <SidebarLayoutEmployee>
      <div className="p-6 max-w-4xl mx-auto bg-box-dark text-white">
        <h1 className="text-2xl font-bold mb-4">{task.title}</h1>

        <div className="mb-4 space-y-1">
          <p>
            Status: <span className="text-gray-300">{task.status}</span>
          </p>
          <p>
            Due Date: <span className="text-gray-300">{task.dueDate}</span>
          </p>
          <p>
            Assigned To:{" "}
            <span className="text-gray-300">
              {task.assignedTo?.map((a) => a?.jobInfo?.name).join(", ") ||
                "Unassigned"}
            </span>
          </p>
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-3">
            <ClipboardList size={18} /> Subtasks
          </h2>
          {task.subtasks?.length > 0 ? (
            <ul className="space-y-2">
              {task.subtasks.map((subtask, index) => (
                <li
                  key={index}
                  className={`bg-gray-800 p-3 rounded-lg shadow ${
                    subtask.done ? "line-through text-green-400" : "text-white"
                  }`}
                >
                  {subtask.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400">No subtasks available.</p>
          )}
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-3">
            <FileText size={18} /> Documents
          </h2>
          {task.documents?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {task.documents.map((doc, i) => (
                <a
                  key={i}
                  href={doc?.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-800 hover:bg-gray-700 transition p-4 rounded-lg shadow flex items-center justify-between group"
                >
                  <div className="text-gray-100 font-medium">
                    {doc?.fileName || `Document ${i + 1}`}
                  </div>
                  <ArrowRight
                    className="text-gray-400 group-hover:text-white"
                    size={18}
                  />
                </a>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No documents available.</p>
          )}
        </div>

        <div className="mt-10">
          <h2 className="text-xl font-semibold flex items-center gap-2 mb-3">
            <MessageSquare size={18} /> Comments
          </h2>
          {task.comments?.length > 0 ? (
            <div className="space-y-4">
              {task.comments.map((c, i) => (
                <div
                  key={i}
                  onClick={() => handleCommentClick(c)}
                  className="bg-gray-800 p-4 rounded-xl shadow-lg hover:bg-gray-700 cursor-pointer transition"
                >
                  <div className="flex items-center justify-between mb-2 text-sm text-gray-400">
                    <span>
                      By:{" "}
                      <span className="font-medium text-white">
                        {c?.byOnboarding?.jobInfo?.name || "Unknown"}
                      </span>
                    </span>
                    <span>{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-gray-300 mb-3">{c.text}</p>
                  {c.attachments?.length > 0 && (
                    <div className="bg-gray-900 p-3 rounded-lg border border-gray-700 mt-2">
                      <h4 className="flex items-center gap-2 text-sm font-semibold text-white mb-2">
                        <Paperclip size={16} /> Attachments
                      </h4>
                      <ul className="space-y-1 text-sm text-blue-400 underline">
                        {c.attachments.map((doc, j) => (
                          <li key={j}>
                            <a target="_blank" rel="noopener noreferrer">
                              {doc?.fileName || `Document ${j + 1}`}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No comments added.</p>
          )}
        </div>
      </div>
    </SidebarLayoutEmployee>
  );
};

export default TaskDetailsTeamLeader;
