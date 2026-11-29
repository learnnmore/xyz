import React, { useEffect, useState } from "react";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";
import { useSelector } from "react-redux";
import { X } from "lucide-react";

const MyTaskList = () => {
  const [taskSummaries, setTaskSummaries] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showReplyInput, setShowReplyInput] = useState({});
  const [reply, setReply] = useState("");
  const [feedbacks, setFeedbacks] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [previewImage, setPreviewImage] = useState(null);

  const employee = useSelector((state) => state?.employee?.profile);
  const managerName = employee.managerName;
  const managerProfile = employee.managerPic;
  const employeeName = employee.name;

  const [pages, setPages] = useState(1);
  const [limit] = useState(5);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const { data } = await axiosInstanceEmployee.get(
        `/taskSummary/${selectedTask._id}/feedbacks`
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
    if (selectedTask && selectedTask._id) {
      fetchFeedbacks();
    }
  }, [selectedTask]);

  const fetchTaskSummaries = async (customDate = selectedDate) => {
    try {
      let url = `/taskSummary/my-task?page=${page}&limit=${limit}`;
      if (customDate) {
        url += `&date=${customDate}`;
      }

      const res = await axiosInstanceEmployee.get(url);
      const data = res.data?.data || [];

      if (data.length > 0) {
        setTaskSummaries(data);
        setSelectedTask(data[0]);
        setPages(res.data.pages);
      } else {
        setTaskSummaries([]);
        setSelectedTask(null);
        setPages(1);
      }
    } catch (error) {
      console.error(error.message);
      setError("Unable to fetch task summaries.");
    }
  };

  useEffect(() => {
    fetchTaskSummaries();
  }, [page, limit, selectedDate]);

  const handleSendFeedback = async () => {
    if (!reply.trim()) return;

    try {
      const { data } = await axiosInstanceEmployee.post(
        `/tasksummary/${selectedTask._id}/feedback`,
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
      const { data } = await axiosInstanceEmployee.post(
        `/tasksummary/${selectedTask._id}/feedback/${feedbackId}/reply`,
        { message: reply }
      );

      if (data.success) {
        notifySuccess(data.message);
        setReply((prev) => ({ ...prev, [feedbackId]: "" }));
        setShowReplyInput((prev) => ({ ...prev, [feedbackId]: false }));
        fetchFeedbacks();
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
      notifyError(message);
    }
  };

  return (
    <div className="p-2 sm:p-4 md:p-6 space-y-6 bg-sidebar-dark min-h-screen text-white animate-fade-in">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-400 mb-2 ">
        My Task Summary
      </h1>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6 w-full">
          <div className="w-full md:w-1/3 bg-box-dark p-3 sm:p-4 rounded-lg shadow space-y-4 h-fit border border-gray-400/20">
            {/* <h3 className="text-blue-300 font-semibold text-base sm:text-lg mb-2">
                My Task Summaries
              </h3> */}

            <div className="mb-2">
              <label className="block text-xs sm:text-sm text-gray-300 mb-1">
                Filter by Date:
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  const date = e.target.value;
                  setSelectedDate(date);
                  setPage(1);
                  fetchTaskSummaries(date);
                }}
                className="date-dark"
              />
            </div>

            {taskSummaries.map((summary) => (
              <div
                key={summary._id}
                className={`cursor-pointer p-2 sm:p-3 rounded border transition-colors duration-200 ${
                  selectedTask?._id === summary._id
                    ? "border-gray-500 bg-[#1e293b]"
                    : "border-gray-700 hover:bg-[#1e293b]/60"
                }`}
                onClick={() => setSelectedTask(summary)}
              >
                <p className="text-xs sm:text-sm text-blue-100 font-medium">
                  {new Date(summary.date).toLocaleDateString()}
                </p>
                <p className="text-xs text-gray-400">
                  {summary.tasks.length} task
                  {summary.tasks.length > 1 && "s"}
                </p>
              </div>
            ))}

            {pages > 1 && (
              <div className="flex flex-wrap justify-center items-center gap-2 mt-4">
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                    page === 1
                      ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                      : "bg-blue-700 text-white hover:bg-blue-800"
                  }`}
                >
                  Prev
                </button>

                {Array.from({ length: pages }, (_, i) => i + 1).map((pg) => (
                  <button
                    key={pg}
                    onClick={() => setPage(pg)}
                    className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                      page === pg
                        ? "bg-blue-500 text-white"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    {pg}
                  </button>
                ))}

                <button
                  onClick={() => setPage((prev) => Math.min(prev + 1, pages))}
                  disabled={page === pages}
                  className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                    page === pages
                      ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                      : "bg-blue-700 text-white hover:bg-blue-800"
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {selectedTask && (
            <div className="flex-1 bg-box-dark p-3 sm:p-4 rounded-xl shadow space-y-6 mt-4 md:mt-0 border border-gray-400/20 min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-gray-300">
                Task Summary -{" "}
                <span className="italic">
                  {" "}
                  {new Date(selectedTask.date).toLocaleDateString()}
                </span>
              </h2>

              {selectedTask.tasks.map((task, idx) => (
                <div
                  key={idx}
                  className="border border-gray-700  bg-sidebar-dark p-3 sm:p-4 rounded  mb-2"
                >
                  <h3 className="text-sm sm:text-sm text-gray-400 ">
                    Task: {task.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-400">
                    Project: {task.projectName}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-400">
                    Status: {task.status}
                  </p>
                  {task.description && (
                    <p className="text-xs sm:text-sm mt-1 text-gray-400">
                      Description: {task.description}
                    </p>
                  )}
                </div>
              ))}

              {selectedTask.attachments?.length > 0 && (
                <>
                  <div>
                    <h3 className="text-blue-300 font-semibold text-sm sm:text-md mb-2">
                      📷 Image Attachments
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4 overflow-x-auto">
                      {selectedTask.attachments
                        .filter((att) => att.type === "image")
                        .map((img, idx) => (
                          <div
                            key={idx}
                            onClick={() => setPreviewImage(img.url)}
                            className="bg-[#0f172a] p-1 sm:p-2 cursor-pointer rounded-lg shadow hover:scale-105 transition-transform duration-200"
                          >
                            <img
                              src={img.url}
                              alt={img.originalName}
                              className="rounded w-full h-20 sm:h-28 md:h-32 object-cover"
                            />
                            <p className="text-[10px] sm:text-xs mt-1 text-center text-gray-300 truncate">
                              {img.originalName}
                            </p>
                          </div>
                        ))}
                    </div>

                    {previewImage && (
                      <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center">
                        <X
                          onClick={() => setPreviewImage(null)}
                          className="absolute top-6 right-6 text-white w-8 h-8 cursor-pointer hover:text-red-500 z-50"
                        />

                        <img
                          src={previewImage}
                          alt="Preview"
                          className="w-full h-full object-contain rounded-lg shadow-2xl border border-gray-700"
                          style={{
                            imageRendering: "auto",
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-4 sm:mt-6">
                    <h3 className="text-blue-300 font-semibold text-sm sm:text-md mb-2">
                      📄 Document Attachments
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm text-blue-100">
                      {selectedTask.attachments
                        .filter((att) => att.type === "docx")
                        .map((doc, idx) => (
                          <li
                            key={idx}
                            className="flex items-center justify-between bg-[#0f172a] px-2 sm:px-4 py-2 rounded-md border border-gray-600"
                          >
                            <span className="truncate">{doc.originalName}</span>
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-[10px] sm:text-xs font-medium text-blue-400 border border-blue-500 px-2 sm:px-3 py-1 rounded-md hover:bg-blue-600 hover:text-white transition duration-200"
                            >
                              View
                            </a>
                          </li>
                        ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 sm:mt-10">
        <h3 className="text-gray-300/90 font-semibold text-sm sm:text-md mb-2">
          🎙 Employee Feedback & Replies
        </h3>

        {feedbacks.length === 0 ||
        !feedbacks.some((fb) =>
          fb.replies.some((rep) => rep.authorModel === "Manager")
        ) ? (
          <div className="space-y-2">
            <textarea
              rows={2}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write your feedback..."
              className="w-full p-2 sm:p-3 rounded-md bg-[#0f172a] border border-gray-800 text-gray-300  focus:border-gray-900 resize-none text-xs sm:text-sm"
            />
            <div className="flex justify-end">
              <button
                onClick={handleSendFeedback}
                className="bg-blue-600 hover:bg-blue-700 cursor-pointer text-white px-3 sm:px-4 py-2 rounded text-xs sm:text-sm font-semibold"
              >
                Send Feedback
              </button>
            </div>
          </div>
        ) : null}

        {feedbacks.length > 0 && (
          <div className="space-y-6 mt-6">
            {feedbacks.map((fb, fbIndex) => (
              <div key={fb._id}>
                <div className="flex items-start gap-2 sm:gap-3 bg-box-dark p-2 sm:p-4 rounded-md border border-gray-700 max-w-full sm:max-w-2xl">
                  <img
                    src={
                      fb.authorModel === "Manager"
                        ? managerProfile
                        : employee.profileImage
                    }
                    alt={
                      fb.authorModel === "Manager" ? managerName : employeeName
                    }
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h4 className="font-semibold text-blue-200">
                        {fb.authorModel === "Manager"
                          ? managerName
                          : employeeName}
                      </h4>
                      <span className="text-[10px] sm:text-xs text-gray-400">
                        {fb.seen ? "Seen ✅" : "Unseen 👀"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-300 mt-1">
                      {fb.message}
                    </p>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-1">
                      {new Date(fb.createdAt).toLocaleString()}
                    </p>

                    {fb.authorModel === "Manager" &&
                      fbIndex === feedbacks.length - 1 &&
                      !showReplyInput[fb._id] && (
                        <button
                          onClick={() =>
                            setShowReplyInput({
                              ...showReplyInput,
                              [fb._id]: true,
                            })
                          }
                          className="px-2 sm:px-3 py-1.5 mt-2 cursor-pointer rounded-md border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white text-[10px] sm:text-xs font-medium transition duration-200 ease-in-out"
                        >
                          Reply
                        </button>
                      )}
                  </div>
                </div>

                {fb.authorModel === "Manager" && showReplyInput[fb._id] && (
                  <div className="mt-2 ml-auto max-w-full sm:max-w-2xl">
                    <textarea
                      rows={3}
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Write your reply..."
                      className="w-full p-2 sm:p-3 rounded-md bg-[#0f172a] border border-gray-700 text-white resize-none text-xs sm:text-sm"
                    />
                    <div className="flex justify-between mt-2">
                      <button
                        onClick={() =>
                          setShowReplyInput({
                            ...showReplyInput,
                            [fb._id]: false,
                          })
                        }
                        className="px-3 sm:px-4 py-2 cursor-pointer rounded-md border border-red-500 text-red-500 hover:bg-red-500 hover:text-white text-xs sm:text-sm font-semibold transition duration-200 ease-in-out"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSendReply(fb._id)}
                        className="bg-blue-600 cursor-pointer hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded text-xs sm:text-sm font-semibold"
                      >
                        Send Reply
                      </button>
                    </div>
                  </div>
                )}

                {fb.replies.map((rep) => {
                  const isEmployee = rep.authorModel === "Onboarding";
                  const isLastManagerReply =
                    rep.authorModel === "Manager" &&
                    fb.replies
                      .filter((r) => r.authorModel === "Manager")
                      .slice(-1)[0]?._id === rep._id;

                  return (
                    <div
  key={rep._id}
  className={`flex items-start gap-2 sm:gap-3
    ${isEmployee ? "flex-row-reverse ml-auto bg-gray-950 text-right" : "bg-gray-800"}
    p-2 sm:p-4 rounded-md border border-gray-700 mt-2 max-w-full sm:max-w-2xl`}
>
  {/* avatar */}
  {isEmployee ? (
    <img
      src={employee.profileImage}
      alt={employeeName}
      className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
    />
  ) : (
    <img
      src={managerProfile}
      alt={managerName}
      className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
    />
  )}

                      <div className="flex-1">
                        <div className="flex justify-between">
                          <h4 className=" text-sm  text-blue-200">
                            {isEmployee ? employeeName : managerName}
                          </h4>
                          <span className="text-[10px] sm:text-xs text-gray-400">
                            {rep.seen ? "Seen ✅" : "Unseen 👀"}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-300 mt-1">
                          {rep.message}
                        </p>
                        <p className="text-[10px] sm:text-xs text-gray-500 mt-1">
                          {new Date(rep.createdAt).toLocaleString()}
                        </p>

                        {!isEmployee &&
                          isLastManagerReply &&
                          !showReplyInput[rep._id] && (
                            <button
                              onClick={() =>
                                setShowReplyInput({
                                  ...showReplyInput,
                                  [rep._id]: true,
                                })
                              }
                              className="px-2 sm:px-3 py-1.5 mt-2 cursor-pointer rounded-md border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white text-[10px] sm:text-xs font-medium transition duration-200 ease-in-out"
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
                    rep.authorModel === "Manager" &&
                    showReplyInput[rep._id] && (
                      <div
                        key={`input-${rep._id}`}
                        className="mt-2 ml-auto max-w-full sm:max-w-2xl"
                      >
                        <textarea
                          rows={3}
                          value={reply}
                          onChange={(e) => setReply(e.target.value)}
                          placeholder="Write your reply..."
                          className="w-full p-2 sm:p-3 rounded-md bg-box-dark border border-gray-700 text-white resize-none text-xs sm:text-sm"
                        />
                        <div className="flex justify-between mt-2">
                          <button
                            onClick={() =>
                              setShowReplyInput({
                                ...showReplyInput,
                                [rep._id]: false,
                              })
                            }
                            className="px-3 sm:px-4 py-2 cursor-pointer rounded-md border border-red-500 text-red-500 hover:bg-red-500 hover:text-white text-xs sm:text-sm font-semibold transition duration-200 ease-in-out"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSendReply(fb._id)}
                            className="bg-blue-600 cursor-pointer hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded text-xs sm:text-sm font-semibold"
                          >
                            Send Reply
                          </button>
                        </div>
                      </div>
                    )
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTaskList;
