import { useState } from "react";
import { motion } from "framer-motion";
import { FaCommentDots } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

export default function ManagerChatbot({ manager, employeesData }) {
   
   
    const staticAIResponses = {
  "who are you": "I'm your BGTpeople assistant bot! 🤖 Here to help you with manager-related queries.",
  "what can you do": "I can help you with info about your profile, manager, payslips, leaves and more!",
  "how are you": "I'm just code, but always happy to help! 😊",
};
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: `Hi ${manager?.name} Welcome to BGTpeople 👋 Ask me anything.`,
    },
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
    }, 1000);
  };

const getBotReply = (question) => {
  question = question.toLowerCase();

  // Static predefined responses
  for (const key in staticAIResponses) {
    if (question.includes(key)) {
      return staticAIResponses[key];
    }
  }

  // Manager-specific responses
  if( (question.includes("name")) ||  (question.includes("my name")) ) {
    return `Your name is ${manager?.name || "not available"}.`;
  }

  if (question.includes("email")) {
    return `Your official email is ${manager?.email || "not available"}.`;
  }

  if (question.includes("phone") || question.includes("contact")) {
    return `Your contact number is ${manager?.phoneNumber || "not available"}.`;
  }

  if (question.includes("department")) {
    return `You belong to the ${manager?.department || "not available"} department.`;
  }

  if (question.includes("location")) {
    return `Your working location is ${manager?.location || "not available"}.`;
  }

 

  // Reportee / employee data responses
  if (
    question.includes("employees under me") ||
    question.includes("my team") ||
    question.includes("reportees") ||
    question.includes("working under me")
  ) {
    if (!employeesData || employeesData?.length === 0) {
      return "You currently have no employees under you.";
    }

    const names = employeesData?.map((emp) => emp.name).join(", ");
    return `You have ${employeesData?.length} employees under you: ${names}.`;
  }

  if (question.includes("employee count") || question.includes("how many employees")) {
    return `You have ${employeesData?.length} employees reporting to you.`;
  }

  if (question.includes("leave")) {
    return "To manage leaves, please visit the Leave Management section.";
  }

  // Fallback
  return "Sorry, I didn't understand that. Try asking about your profile, email, employees under you, or location.";
};



  return (
    <div>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-1 sm:right-5 z-50 bg-gradient-to-br from-blue-600 via-blue-800 to-black p-4 rounded-full shadow-lg text-white hover:scale-110 transition"
        >
          <FaCommentDots size={24} />
        </button>
      )}

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-5 right-5 w-80 h-[30rem] z-50 bg-gradient-to-br from-black via-gray-900 to-black border border-gray-700 rounded-2xl p-4 flex flex-col shadow-2xl"
        >
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-bold text-blue-400">BGTPeople AI Bot 🤖</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-600 hover:scale-110 transition"
            >
              <IoClose size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto mb-2 h-64 custom-scrollbar pr-3">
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
