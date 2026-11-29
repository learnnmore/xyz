import React, { useState } from "react";

const initialTask = {
  name: "Design Dashboard UI",
  description: "Create a clean and responsive dashboard layout.",
  assignees: ["Ayush", "Muskan"],
  dueDate: "2025-06-15",
  priority: "High",
  status: "In Progress",
  dependencies: ["Login Page", "API Integration"],
  comments: [
    { id: 1, text: "Looks good so far. @Muskan can you review?", file: null }
  ],
};

const TaskDetailsPage = () => {
  const [task, setTask] = useState(initialTask);
  const [newComment, setNewComment] = useState("");
  const [file, setFile] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTask({ ...task, [name]: value });
  };

  const handleArrayChange = (name, value) => {
    setTask({ ...task, [name]: value.split(",").map((v) => v.trim()) });
  };

  const handleCommentPost = () => {
    if (!newComment.trim() && !file) return;

    const newEntry = {
      id: Date.now(),
      text: newComment,
      file: file ? { name: file.name, url: URL.createObjectURL(file) } : null,
    };

    setTask({ ...task, comments: [...task.comments, newEntry] });
    setNewComment("");
    setFile(null);
  };

  const handleSave = () => {
    alert("Task saved successfully!");
  };

  const handleDelete = () => {
    alert("Task deleted!");
  };

  const handleAssignUsers = () => {
    alert("User assignment interface triggered.");
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-3xl mx-auto bg-gray-900 p-6 rounded-xl shadow-xl">
        <h2 className="text-xl font-bold mb-4">Task Details</h2>

        {/* Editable Form */}
        <div className="grid grid-cols-1 gap-4">
          <input
            name="name"
            value={task.name}
            onChange={handleChange}
            className="p-2 rounded bg-gray-800"
            placeholder="Task Name"
          />
          <textarea
            name="description"
            value={task.description}
            onChange={handleChange}
            className="p-2 rounded bg-gray-800"
            placeholder="Description"
            rows={3}
          />
          <input
            value={task.assignees.join(", ")}
            onChange={(e) => handleArrayChange("assignees", e.target.value)}
            className="p-2 rounded bg-gray-800"
            placeholder="Assignees (comma-separated)"
          />
          <input
            type="date"
            name="dueDate"
            value={task.dueDate}
            onChange={handleChange}
            className="p-2 rounded bg-gray-800"
          />
          <select
            name="priority"
            value={task.priority}
            onChange={handleChange}
            className="p-2 rounded bg-gray-800"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <select
            name="status"
            value={task.status}
            onChange={handleChange}
            className="p-2 rounded bg-gray-800"
          >
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
          <input
            value={task.dependencies.join(", ")}
            onChange={(e) => handleArrayChange("dependencies", e.target.value)}
            className="p-2 rounded bg-gray-800"
            placeholder="Dependencies (comma-separated)"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-4 mt-6">
          <button onClick={handleSave} className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700">Save</button>
          <button onClick={handleDelete} className="bg-red-600 px-4 py-2 rounded hover:bg-red-700">Delete</button>
          <button onClick={handleAssignUsers} className="bg-green-600 px-4 py-2 rounded hover:bg-green-700">Assign Users</button>
        </div>

        {/* Comments Panel */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-2">Comments</h3>
          <div className="space-y-3 mb-4">
            {task.comments.map((comment) => (
              <div key={comment.id} className="bg-gray-800 p-3 rounded">
                <p className="text-sm">{comment.text}</p>
                {comment.file && (
                  <a
                    href={comment.file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 text-sm mt-1 block"
                  >
                    📎 {comment.file.name}
                  </a>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment... Use @ to mention"
              className="bg-gray-800 p-2 rounded text-sm"
            />
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="text-sm text-gray-400 file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:bg-gray-700 file:text-white hover:file:bg-gray-600"
            />
            <button
              onClick={handleCommentPost}
              className="bg-blue-600 px-3 py-1 rounded text-sm hover:bg-blue-700 w-max"
            >
              Post Comment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsPage;
