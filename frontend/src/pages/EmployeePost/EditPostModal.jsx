import { useState, useRef } from "react";
import axios from "axios";

const EditPostModal = ({ post, onClose, onUpdate }) => {
  const [description, setDescription] = useState(post.description);
  const [imagePreview, setImagePreview] = useState(post.image?.url || null);
  const fileRef = useRef();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async () => {
    const formData = new FormData();
    formData.append("userId", post.author.id._id);
    formData.append("userKind", post.author.kind);
    formData.append("description", description);
    if (fileRef.current.files[0]) {
      formData.append("file", fileRef.current.files[0]);
    }

    try {
      const response = await axios.put(
        `http://localhost:9000/api/v1/posts/${post._id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );
      onUpdate(response.data);
      onClose();
    } catch (err) {
      console.error("Update failed:", err.response?.data || err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-xl">
        <h2 className="text-xl font-bold mb-4 text-black">Edit Post</h2>
        <textarea
          className="w-full p-2 border rounded mb-3 text-black"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label
          htmlFor="fileUpload"
          className="cursor-pointer text-blue-600 hover:underline mb-2 inline-block"
        >
          Upload a different image
        </label>
        <input
          id="fileUpload"
          type="file"
          accept="image/*"
          ref={fileRef}
          onChange={handleFileChange}
          className="hidden"
        />

        {imagePreview && (
          <img
            src={imagePreview}
            alt="Preview"
            className="w-32 mt-2 rounded object-cover"
          />
        )}

        <div className="flex justify-end mt-4 gap-2">
          <button
            onClick={onClose}
            className="text-gray-600 px-4 py-2 rounded hover:underline"
          >
            Cancel
          </button>
          <button
            onClick={handleUpdate}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditPostModal;
