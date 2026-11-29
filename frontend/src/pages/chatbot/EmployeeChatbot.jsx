import { useState } from "react";
import { motion } from "framer-motion";
import { FaCommentDots } from "react-icons/fa";
import { IoClose } from "react-icons/io5";

export default function EmployeeChatbot({employee }) {

  
   
    const staticAIResponses = {
  "who are you": "I'm your BGTpeople assistant bot! 🤖 Here to help you with employee-related queries.",
  "what can you do": "I can help you with info about your profile, manager, payslips, leaves and more!",
  "how are you": "I'm just code, but always happy to help! 😊",
};
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: `Hi ${employee?.name.split(" ")[0]}, Welcome to BGTpeople 👋 Ask me anything.`,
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

  // Predefined static responses
  for (const key in staticAIResponses) {
    if (question.includes(key)) {
      return staticAIResponses[key];
    }
  }

  // Personalized responses
  if (question.includes("my name")) {
    return `Your name is ${employee?.name || "not available"}.`;
  }

  if (question.includes("id") && question.includes("manager")) {
    return `Your manager is ${employee?.managerName} and their ID is ${employee?.managerId || "not available"}.`;
  }

  if (question.includes("manager") && question.includes("name")) {
    return `Your manager's name is ${employee?.managerName || "not available"}.`;
  }

  if (question.includes("manager") && question.includes("email")) {
    return `Your manager's email is ${employee?.managerEmail || "not available"}.`;
  }

 

  if (question.includes("email")) {
    return `Your email is ${employee?.email || "not available"}.`;
  }

  if (question.includes("phone") || question.includes("contact number")) {
    return `Your phone number is ${employee?.phoneNumber || "not available"}.`;
  }

  if (question.includes("emergency contact")) {
    return `Your emergency contact is ${employee?.emergencyContact.name} at ${employee.emergencyContact.phone}.`;
  }

  if (question.includes("department")) {
    return `You're in the ${employee?.department} department.`;
  }

  if (question.includes("joining date" || "date of joining")) {
    const date = new Date(employee?.joiningDate).toDateString();
    return `You joined on ${date}.`;
  }

  if (question.includes("date of birth") || question.includes("dob") || question.includes("birthday")) {
    const dob = new Date(employee?.dateOfBirth).toDateString();
    return `Your date of birth is ${dob}.`;
  }

  if (question.includes("address")) {
    const { street, city, state, pincode } = employee?.address;
    return `Your address is: ${street}, ${city}, ${state} - ${pincode}.`;
  }

  if (question.includes("reporting by") || question.includes("reportees") || question.includes("reporting employees")) {
    if (employee?.reportingBy && employee.reportingBy.length > 0) {
      const names = employee?.reportingBy?.map((e) => e.name).join(", ");
      return `Your reportees are: ${names}.`;
    } else {
      return "You currently have no reportees.";
    }
  }

  // Common business functionality
  if (question.includes("payslip") || question.includes("salary")) {
    return "You can find your payslips in the Payroll section.";
  }

  if (question.includes("leave")) {
    return "Apply for leaves from the Leave Request section.";
  }

  // Default fallback
  return "Sorry, I didn't understand that. Try asking about your profile, manager, leaves, or salary.";
};


  return (
    <div>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-2 sm:right-5 z-50 bg-gradient-to-br from-blue-600 via-blue-800 to-black p-4 rounded-full shadow-lg text-white hover:scale-110 transition"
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
