import { useState } from "react";
import { motion } from "framer-motion";
import { FaCommentDots } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

export default function CustomChatBot() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi there! Welcome to BGTpeople 👋 Ask me anything." },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { from: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    setIsTyping(true);

    setTimeout(() => {
      const botReply = getBotReply(input);
      setMessages((prev) => [...prev, { from: "bot", text: botReply }]);
      setIsTyping(false);
    }, 1200);
  };

  const getBotReply = (question) => {
    question = question.toLowerCase();

    if (question.includes("company") || question.includes("about")) {
      return "BGTpeople is an employee management & payroll platform helping businesses manage their teams efficiently.";
    } else if (question.includes("contact")) {
      return "You can contact us at support@bgtpeople.com 📧";
    } else if (question.includes("features")) {
      return "We offer employee onboarding, attendance tracking, payroll, HR letters, and approval workflows 🚀.";
    } else {
      return "Sorry, I didn't get that. Try asking about our company, features, or contact info! 😊";
    }
  };

  return (
    <div>
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-50 bg-gradient-to-br from-blue-600 via-blue-800 to-black p-4 rounded-full shadow-lg text-white hover:scale-110 transition"
        >
          <FaCommentDots size={24} />
        </button>
      )}

      {/* Chat Box */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-5 right-5 w-80 z-50 bg-gradient-to-br from-black via-gray-900 to-black border border-gray-700 rounded-2xl p-4 flex flex-col shadow-2xl"
        >
          {/* Top Row with Bot Name & Close */}
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-bold text-blue-400">BGTPeople AI Bot 🤖</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-600 hover:scale-120 hover:cursor-pointer transition"
            >
              <IoClose size={24} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto mb-2 h-64 custom-scrollbar">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`mb-2 text-sm ${
                  msg.from === "bot"
                    ? "text-left text-blue-300"
                    : "text-right text-blue-500"
                }`}
              >
                {msg.text}
              </div>
            ))}

            {isTyping && (
              <div className="text-left text-blue-500 italic">Bot is typing...</div>
            )}
          </div>

          {/* Input */}
          <div className="flex">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 border border-gray-700 bg-black text-white rounded-l px-2 py-1 focus:outline-none"
              placeholder="Type your message..."
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button
              onClick={handleSend}
              className="bg-blue-600 text-white px-3 rounded-r hover:bg-blue-700"
            >
              Send
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
