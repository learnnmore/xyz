import { useState } from "react";
import axiosInstance from "../../../../components/ui/reusable/axiosInstance";
import { notifySuccess } from "../../../../components/ui/reusable/toast";

export default function ReplyModal({
  selectedId,
  isOpen,
  onClose,
  onSend,
  message,
}) {
  const [replyText, setReplyText] = useState("");

  const handleSend = async () => {
    try {
      const { data } = await axiosInstance.post(
        `/support/${selectedId}/reply`,
        {
          message: replyText,
        },
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        notifySuccess(data.message);
        onSend(replyText);
        setReplyText("");
        onClose();
      }
    } catch (error) {
      if (error.response) {
        console.error(error.response.data.message);
      } else {
        console.error("Error sending reply:", error.message);
      }
    }
  };

  console.log(selectedId);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="rounded-md shadow-md w-full max-w-lg bg-gradient-to-br from-black via-gray-700 to-black border-gray-700 text-white p-6">
        <h2 className="text-lg font-semibold mb-2">Reply to Message</h2>

        <div className="mb-4 text-sm text-gray-700 bg-gray-100 p-3 rounded">
          <strong>Original Message:</strong>
          <p>{message}</p>
        </div>

        <textarea
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Type your reply..."
          className="w-full border border-gray-300 rounded-md p-2 mb-4 h-32 resize-none"
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded bg-red-500 hover:bg-red-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            className="px-4 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
