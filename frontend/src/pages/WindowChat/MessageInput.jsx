import { useState, useRef, useCallback } from "react";

export default function MessageInput({ onSend, onAttach }) {
  const [input, setInput] = useState("");
  const fileInputRef = useRef(null);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!input.trim()) return;
      onSend(input.trim());
      setInput("");
    },
    [input, onSend]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e);
      }
    },
    [handleSubmit]
  );

  const handleFileChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) {
        if (file instanceof File) {
          if (onAttach) {
            onAttach(file);
          }
        } else {
          console.error("The attached object is not a valid File:", file);
        }
      } else {
        console.error("No file selected or file is not valid.");
      }
      e.target.value = "";
    },
    [onAttach]
  );

  const handleEmojiClick = useCallback(() => {
    setInput((prev) => prev + "😊");
  }, []);

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center p-4 bg-gray-800 space-x-2"
      aria-label="Message input form"
    >
      <button
        type="button"
        onClick={handleEmojiClick}
        className="text-xl px-2 text-white hover:text-yellow-400"
        title="Insert emoji"
        aria-label="Insert emoji"
      >
        😊
      </button>

      <button
        type="button"
        onClick={() => fileInputRef.current.click()}
        className="text-white px-2 hover:text-green-400"
        title="Attach file"
        aria-label="Attach file"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.586-6.586a4 4 0 10-5.656-5.656l-6.586 6.586a6 6 0 108.486 8.486L20.828 13"
          />
        </svg>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileChange}
        accept="*/*" 
        aria-hidden="true"
        tabIndex={-1}
      />

      <textarea
        rows={1}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message..."
        className="flex-1 p-2 rounded bg-gray-700 text-white outline-none resize-none max-h-32"
        aria-label="Message input"
      />

      <button
        type="submit"
        className="bg-blue-600 px-4 py-2 rounded text-white hover:bg-blue-700"
        aria-label="Send message"
      >
        Send
      </button>
    </form>
  );
}
