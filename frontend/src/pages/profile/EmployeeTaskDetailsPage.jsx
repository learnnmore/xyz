import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstanceManager from "../../components/ui/reusable/axiosInstanceManager";
import SidebarLayout from "../layout/SidebarLayout";
import { useSelector } from "react-redux";
import { notifyError, notifySuccess } from "../../components/ui/reusable/toast";
import { X } from "lucide-react";

const EmployeeTaskDetailsPage = () => {
  const { taskId } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showReplyInput, setShowReplyInput] = useState({});
  const [reply, setReply] = useState("");
  const [feedbacks, setFeedbacks] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);

  const manager = useSelector((state) => state.manager.profile);

  const managerProfile = manager?.managerProfile?.url;
  const managerName = manager?.name;

  const navigate = useNavigate();

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const { data } = await axiosInstanceManager.get(
        `/taskSummary/${taskId}/feedbacks`
      );
      setFeedbacks(data.data);
    } catch (err) {
      setError("Failed to load feedbacks");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchFeedbacks();
    }
  }, [taskId]);

  useEffect(() => {
    const fetchTaskDetails = async () => {
      try {
        const res = await axiosInstanceManager.get(
          `/taskSummary/task-summary/${taskId}`
        );
        setTask(res.data?.data);
      } catch (err) {
        console.error(err);
        setError("Something Went Wrong...");
      } finally {
        setLoading(false);
      }
    };

    fetchTaskDetails();
  }, [taskId]);

  const handleSendFeedback = async () => {
    if (!reply.trim()) return;

    try {
      const { data } = await axiosInstanceManager.post(
        `/tasksummary/${taskId}/feedback`,
        {
          message: reply,
        }
      );

      if (data.success) {
        notifySuccess(data.message);
        setReply("");
        fetchFeedbacks();
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
      notifyError(message);
    }
  };

  const handleSendReply = async (feedbackId) => {
    if (!reply.trim()) return;

    try {
      const { data } = await axiosInstanceManager.post(
        `/tasksummary/${taskId}/feedback/${feedbackId}/reply`,
        {
          message: reply,
        }
      );

      if (data.success) {
        notifySuccess(data.message);
        setReply("");
        setShowReplyInput({ ...showReplyInput, [feedbackId]: false });
        fetchFeedbacks();
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
      notifyError(message);
    }
  };

  if (loading) {
    return <div className="text-white text-center py-10">Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center py-10">{error}</div>;
  }

  if (!task) {
    return (
      <div className="text-gray-300 text-center py-10">Task not found</div>
    );
  }

  const images = task.attachments?.filter((att) => att.type === "image") || [];
  const documents =
    task.attachments?.filter((att) => att.type === "docx") || [];

  return (
    <SidebarLayout>
      <div className="max-w-7xl mx-auto w-full">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center text-blue-400 hover:underline hover:cursor-pointer text-sm font-medium"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          Back
        </button>
        <div className="bg-box-dark text-white p-6 rounded-xl shadow space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-4">
            <img
              src={task.employeeId?.profileImage?.url || "/photo4.png"}
              alt={task.employeeId?.jobInfo?.name}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <h2 className="text-lg font-bold text-blue-300">
                {task.employeeId?.jobInfo?.name}
              </h2>
              <p className="text-sm text-gray-400">
                {task.employeeId?.jobInfo?.email}
              </p>
            </div>
            <div className="ml-auto">
              <p className="text-sm text-gray-300">
                📅 {new Date(task.date).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Task List */}
          <div className="space-y-4">
            <h3 className="text-blue-300 font-semibold text-md">Task(s)</h3>
            {task.tasks.map((t, i) => (
              <div
                key={i}
                className="bg-[#1e293b] p-4 rounded border border-gray-600"
              >
                <h4 className="font-bold">{t.title}</h4>
                <p className="text-sm text-gray-300">Project: {t.projectName}</p>
                <p className="text-sm text-gray-400">Status: {t.status}</p>
                {t.description && (
                  <p className="text-sm mt-1 text-gray-200">{t.description}</p>
                )}
              </div>
            ))}
          </div>

          {images.length > 0 && (
            <div>
              <h3 className="text-blue-300 font-semibold mt-6 mb-2">
                📷 Image Attachments
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className="bg-[#1e293b] p-2 rounded-lg border border-gray-700 cursor-pointer"
                    onClick={() => setPreviewImage(img.url)}
                  >
                    <img
                      src={img.url}
                      alt={img.originalName}
                      className="rounded w-full h-32 object-cover"
                    />
                    <p className="text-xs mt-1 text-center text-gray-300 truncate">
                      {img.originalName}
                    </p>
                  </div>
                ))}
              </div>
              {previewImage && (
                <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
                  <button
                    onClick={() => setPreviewImage(null)}
                    className="absolute top-6 right-6 text-white z-50"
                  >
                    <X
                      size={32}
                      className="cursor-pointer hover:text-red-500 transition"
                    />
                  </button>

                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-full object-contain rounded-lg shadow-2xl border border-gray-700"
                    style={{ imageRendering: "auto" }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Document Section */}
          {documents.length > 0 && (
            <div>
              <h3 className="text-blue-300 font-semibold mt-6 mb-2">
                📄 Document Attachments
              </h3>
              <ul className="space-y-2 text-sm text-blue-100">
                {documents.map((doc, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between bg-[#1e293b] px-4 py-2 rounded-md border border-gray-600"
                  >
                    <span className="truncate">{doc.originalName}</span>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block text-xs font-medium text-blue-400 border border-blue-500 px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition duration-200"
                    >
                      View
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-10">
            <h3 className="text-blue-300 font-semibold text-md mb-4">
              🗣 Manager Feedback & Replies
            </h3>

            {(feedbacks.length === 0 ||
              !feedbacks.some((fb) =>
                fb.replies.some((rep) => rep.authorModel === "Manager")
              )) && (
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write your first feedback..."
                  className="w-full p-3 rounded-md bg-[#0f172a] border border-gray-700 text-white resize-none"
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleSendFeedback}
                    className="bg-blue-600 hover:bg-blue-700 cursor-pointer text-white px-4 py-2 rounded text-sm font-semibold"
                  >
                    Send Feedback
                  </button>
                </div>
              </div>
            )}

            {feedbacks.length > 0 && (
              <div className="space-y-6 mt-6">
                {feedbacks.map((fb) => {
                  const isLastEmployeeFeedback =
                    fb.authorModel === "Onboarding" &&
                    feedbacks
                      .filter((f) => f.authorModel === "Onboarding")
                      .slice(-1)[0]?._id === fb._id;

                  return (
                    <div key={fb._id}>
                      <div className="flex items-start gap-3 bg-[#1e293b] p-4 rounded-md border border-gray-700 max-w-2xl">
                        <img
                          src={
                            fb.authorModel === "Onboarding"
                              ? task.employeeId?.profileImage?.url
                              : managerProfile
                          }
                          alt={
                            fb.authorModel === "Onboarding"
                              ? task.employeeId?.jobInfo?.name
                              : managerName
                          }
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <h4 className="font-semibold text-blue-200">
                              {fb.authorModel === "Onboarding"
                                ? task.employeeId?.jobInfo?.name
                                : managerName}
                            </h4>
                            <div className="text-right text-xs text-gray-400">
                              <div>{fb.seen ? "Seen ✅" : "Unseen 👀"}</div>
                              <div>{new Date(fb.createdAt).toLocaleString()}</div>
                            </div>
                          </div>
                          <p className="text-sm text-gray-300 mt-1">
                            {fb.message}
                          </p>

                          {isLastEmployeeFeedback && !showReplyInput[fb._id] && (
                            <button
                              onClick={() =>
                                setShowReplyInput({
                                  ...showReplyInput,
                                  [fb._id]: true,
                                })
                              }
                              className="px-3 py-1.5 mt-2 cursor-pointer rounded-md border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white text-xs font-medium transition duration-200 ease-in-out"
                            >
                              Reply
                            </button>
                          )}
                        </div>
                      </div>

                      {fb.authorModel === "Onboarding" &&
                        showReplyInput[fb._id] && (
                          <div className="mt-2 ml-auto max-w-2xl">
                            <textarea
                              rows={3}
                              value={reply}
                              onChange={(e) => setReply(e.target.value)}
                              placeholder="Write your reply..."
                              className="w-full p-3 rounded-md bg-[#0f172a] border border-gray-700 text-white resize-none"
                            />
                            <div className="flex justify-between mt-2">
                              <button
                                onClick={() =>
                                  setShowReplyInput({
                                    ...showReplyInput,
                                    [fb._id]: false,
                                  })
                                }
                                className="px-4 py-2 cursor-pointer rounded-md border border-red-500 text-red-500 hover:bg-red-500 hover:text-white text-sm font-semibold transition duration-200 ease-in-out"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleSendReply(fb._id)}
                                className="bg-blue-600 cursor-pointer hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-semibold"
                              >
                                Send Reply
                              </button>
                            </div>
                          </div>
                        )}

                      {fb.replies.map((rep) => {
                        const isEmployee = rep.authorModel === "Onboarding";
                        const isLastEmployeeReply =
                          isEmployee &&
                          fb.replies
                            .filter((r) => r.authorModel === "Onboarding")
                            .slice(-1)[0]?._id === rep._id;

                        return (
                          <div
                            key={rep._id}
                            className={`flex items-start gap-3 p-4 rounded-md border border-gray-700 mt-2 max-w-2xl ${
                              isEmployee
                                ? "ml-auto bg-[#0f172a] text-right"
                                : "bg-[#1e293b]"
                            }`}
                          >
                            {!isEmployee ? (
                              <img
                                src={managerProfile}
                                alt={managerName}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <img
                                src={task.employeeId?.profileImage?.url}
                                alt={task.employeeId?.jobInfo?.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            )}

                            <div className="flex-1">
                              <div className="flex justify-between">
                                <h4 className="font-semibold text-blue-200">
                                  {isEmployee
                                    ? task.employeeId?.jobInfo?.name
                                    : managerName}
                                </h4>
                                <div className="text-right text-xs text-gray-400">
                                  <div>{rep.seen ? "Seen ✅" : "Unseen 👀"}</div>
                                  <div>
                                    {new Date(rep.createdAt).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                              <p className="text-sm text-gray-300 mt-1">
                                {rep.message}
                              </p>

                              {isLastEmployeeReply &&
                                !showReplyInput[rep._id] && (
                                  <button
                                    onClick={() =>
                                      setShowReplyInput({
                                        ...showReplyInput,
                                        [rep._id]: true,
                                      })
                                    }
                                    className="px-3 py-1.5 mt-2 cursor-pointer rounded-md border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white text-xs font-medium transition duration-200 ease-in-out"
                                  >
                                    Reply
                                  </button>
                                )}
                            </div>
                          </div>
                        );
                      })}

                      {fb.replies.map(
                        (rep) =>
                          rep.authorModel === "Onboarding" &&
                          showReplyInput[rep._id] && (
                            <div
                              key={`input-${rep._id}`}
                              className="mt-2 ml-auto max-w-2xl"
                            >
                              <textarea
                                rows={3}
                                value={reply}
                                onChange={(e) => setReply(e.target.value)}
                                placeholder="Write your reply..."
                                className="w-full p-3 rounded-md bg-[#0f172a] border border-gray-700 text-white resize-none"
                              />
                              <div className="flex justify-between mt-2">
                                <button
                                  onClick={() =>
                                    setShowReplyInput({
                                      ...showReplyInput,
                                      [rep._id]: false,
                                    })
                                  }
                                  className="px-4 py-2 cursor-pointer rounded-md border border-red-500 text-red-500 hover:bg-red-500 hover:text-white text-sm font-semibold transition duration-200 ease-in-out"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleSendReply(fb._id)}
                                  className="bg-blue-600 cursor-pointer hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-semibold"
                                >
                                  Send Reply
                                </button>
                              </div>
                            </div>
                          )
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
};

export default EmployeeTaskDetailsPage;
