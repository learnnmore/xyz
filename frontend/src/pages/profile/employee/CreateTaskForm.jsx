import { Plus } from "lucide-react";
import React, { useState } from "react";
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import {
  notifyError,
  notifySuccess,
} from "../../../components/ui/reusable/toast";

const TASK_STATUSES = [
  "Pending",
  "In Progress",
  "Completed",
  "Review",
  "Blocked",
  "Waiting Feedback",
];

const CreateTaskForm = () => {
  const [date, setDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [tasks, setTasks] = useState([
    { title: "", description: "", status: "Pending", projectName: "" },
  ]);
  const [attachments, setAttachments] = useState([]);
  const [errors, setErrors] = useState("");

  const handleTaskChange = (index, field, value) => {
    const updated = [...tasks];
    updated[index][field] = value;
    setTasks(updated);
  };

  const addTask = () => {
    setTasks([
      ...tasks,
      { title: "", description: "", status: "Pending", projectName: "" },
    ]);
  };

  const removeTask = (index) => {
    const updated = [...tasks];
    updated.splice(index, 1);
    setTasks(updated);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 10) {
      setErrors("Maximum 10 files allowed");
      notifyError("Maximum 10 files allowed");
      return;
    }
    setAttachments(files);
    setErrors("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (attachments.length > 10) {
      notifyError("Maximum 10 files allowed");
      return;
    }

    if (!date || tasks.length === 0) {
      setErrors("Date and task are mandatory!");
      return;
    }

    const formData = new FormData();
    formData.append("date", date);
    formData.append("tasks", JSON.stringify(tasks));
    attachments.forEach((file) => {
      formData.append("attachments", file);
    });

    try {
      setIsLoading(true);
      setErrors("");

      const { data } = await axiosInstanceEmployee.post(
        "/taskSummary/task-summary",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (data.success) {
        notifySuccess(data.message);
        setDate("");
        setTasks([
          { title: "", description: "", status: "pending", projectName: "" },
        ]);
        setAttachments([]);
      }
    } catch (error) {
      const message = error?.response?.data?.message;
      console.error(message);
      notifyError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="bg-sidebar-dark border border-gray-400/30 text-white p-3 sm:p-8 rounded-2xl shadow-xl space-y-8 max-w-3xl mx-auto"
      >
        <h2 className="text-2xl font-bold text-gray-400 border-b ml-3 sm:ml-0 border-gray-700 pb-2">
          Create Task Summary
        </h2>

        {/* Date */}
        <div>
          <label className="block text-sm mb-1 font-medium text-gray-100">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="date-dark"
            required
            style={{
              colorScheme: "dark",
              WebkitTextFillColor: "#e5e7eb", // text-gray-100
              backgroundColor: "transparent", // bg-box-dark
              borderColor: "#374151", // border-gray-700
            }}
          />
        </div>

        {/* Tasks */}
        <div className="space-y-6">
          {tasks.map((task, idx) => (
            <div
              key={idx}
              className="bg-box-dark border border-gray-700 rounded-lg p-4 relative"
            >
              {tasks.length > 1 && (
                <button
                  type="button"
                  className="absolute top-2 right-2 text-red-400 font-bold hover:text-red-700 hover:cursor-pointer hover:scale-110 transition-all duration-300"
                  onClick={() => removeTask(idx)}
                >
                  ✕
                </button>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm mb-1 font-medium text-blue-100">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={task.projectName}
                    onChange={(e) =>
                      handleTaskChange(idx, "projectName", e.target.value)
                    }
                    className="bg-box-dark border border-gray-600 p-2 rounded-md w-full"
                    required
                    placeholder="Enter Project Name"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-1 font-medium text-blue-100">
                    Title
                  </label>
                  <input
                    placeholder="Enter task title"
                    type="text"
                    value={task.title}
                    onChange={(e) =>
                      handleTaskChange(idx, "title", e.target.value)
                    }
                    className="bg-box-dark border border-gray-600 p-2 rounded-md w-full"
                    required
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm mb-1 font-medium text-blue-100">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={task.description}
                  placeholder="Enter task description...."
                  onChange={(e) =>
                    handleTaskChange(idx, "description", e.target.value)
                  }
                  className="bg-sidebar-dark border  border-gray-600 p-2 rounded-md w-full"
                />
              </div>

              <div className="mt-4">
                <label className="block text-sm mb-1 font-medium text-blue-100">
                  Status
                </label>
                <select
                  value={task.status}
                  onChange={(e) =>
                    handleTaskChange(idx, "status", e.target.value)
                  }
                  className="select-dark"
                >
                  {TASK_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addTask}
            className="flex items-center cursor-pointer gap-2 text-sm bg-blue-900  font-bold border border-gray-600 hover:bg-blue-800 text-white py-2 px-4 rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>

        {/* Attachments */}
        <div>
          <label className="block text-sm mb-2 font-medium text-blue-100">
            Attachments (Max 10)
          </label>
          <input
            type="file"
            multiple
            accept=".png, .jpg, .jpeg, .pdf, .doc, .docx, .txt, .xls, .xlsx, .zip, .rar"
            onChange={handleFileChange}
            className="bg-box-dark border border-gray-600 p-2 rounded-md w-full"
          />

          {attachments.length > 0 && (
            <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-4">
              {attachments.map((file, idx) => {
                const isImage = file.type.startsWith("image/");
                const previewUrl = URL.createObjectURL(file);

                return (
                  <div
                    key={idx}
                    className="w-full aspect-square bg-gray-800 rounded overflow-hidden relative flex items-center justify-center text-white border border-gray-500 text-xs"
                  >
                    {isImage ? (
                      <img
                        src={previewUrl}
                        alt={file.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="p-2 text-center break-words">
                        📄 {file.name}
                      </div>
                    )}
                    <p className="absolute bottom-0 bg-black bg-opacity-60 text-xs text-white px-2 py-2 text-center bg-box-dark truncate w-full">
                      {file.name}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {errors && <p className="text-red-500 text-sm mt-2">{errors}</p>}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className={`${
            isLoading
              ? "bg-blue-500 cursor-not-allowed"
              : "bg-blue-900 hover:bg-blue-800"
          } transition px-6 cursor-pointer py-2 rounded-md text-white font-semibold w-full flex justify-center items-center`}
        >
          {isLoading ? (
            <svg
              className="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
          ) : (
            "Submit Summary"
          )}
        </button>
      </form>
    </div>
  );
};

export default CreateTaskForm;
