import React, { useState, useRef } from "react";
import axios from "axios";
import {
  FaSmile,
  FaImage,
  FaVideo,
  FaFileAlt,
  FaPoll,
  FaCalendarAlt,
  FaClock,
} from "react-icons/fa";

const PostModal = () => {
  const [content, setContent] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [close, setClose] = useState(false);
  const fileInputRef = useRef(null);

  const onClose = () => setClose(true);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setImagePreview(preview);
    }
  };

  const handlePost = async () => {
    if (content.trim() === "") return;

    const formData = new FormData();
    formData.append("description", content);
    formData.append("mentions", JSON.stringify([]));

    const file = fileInputRef.current?.files[0];
    if (file) {
      formData.append("file", file);
    }

    try {
      const response = await axios.post(
        "http://localhost:9000/api/v1/posts",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      console.log("Post created:", response.data);
      setContent("");
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setClose(true);
    } catch (error) {
      console.error("Post failed:", error.response?.data || error.message);
    }
  };

  if (close) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="w-full max-w-2xl bg-[#1e1f22] rounded-xl shadow-xl text-white max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <img
                src="https://via.placeholder.com/40"
                alt="User"
                className="rounded-full w-10 h-10"
              />
              <div>
                <p className="font-semibold text-gray-200">Rishav Raj</p>
                <p className="text-sm text-gray-400">Post to Anyone</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 text-2xl hover:text-gray-200"
            >
              &times;
            </button>
          </div>

          <textarea
            rows="6"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What do you want to talk about?"
            className="w-full bg-white text-black rounded-md p-3 placeholder-gray-500 border border-gray-300 resize-none"
          />

          {/* Image Preview */}
          {imagePreview && (
            <div className="mt-4">
              <img
                src={imagePreview}
                alt="Preview"
                className="rounded-lg w-full max-h-64 object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between mt-4 gap-3">
            <div className="flex flex-wrap gap-4 text-xl text-gray-300">
              <FaSmile />
              <label htmlFor="imageUpload" className="cursor-pointer">
                <FaImage />
              </label>
              <input
                type="file"
                id="imageUpload"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleImageChange}
                className="hidden"
              />
              <FaVideo />
              <FaFileAlt />
              <FaPoll />
              <FaCalendarAlt />
            </div>
            <FaClock className="text-gray-400 text-lg" />
          </div>

          <div className="flex justify-end mt-6">
            <button
              onClick={handlePost}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-full font-medium transition duration-200"
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostModal;
