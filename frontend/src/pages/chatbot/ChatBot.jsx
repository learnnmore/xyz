import { useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Send } from "lucide-react";

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    phone :null
  });

  const handleSubmit = () => {
    if (!formData.name || !formData.email || !formData.message) return;
    // You can send data to your backend here.
    alert("Thanks for reaching out! We'll contact you shortly.");
    setStep(0);
    setFormData({ name: "", email: "", message: "" });
    setOpen(false);
  };

  return (
    <div className="fixed bottom-6 left-6 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="bg-gray-600 hover:bg-gray-700 hover:cursor-pointer text-white p-4 rounded-full shadow-lg"
        >
          <MessageCircle className="w-4 h-4 sm:w-6 sm:h-6" />
        </button>
      ) : (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-80 bg-[#1f2937] text-white rounded-xl shadow-2xl p-4 space-y-4"
        >
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg">Chat with BGTPeople</h3>
            <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white hover:cursor-pointer">✕</button>
          </div>

          {step === 0 && (
            <>
              <p className="text-sm text-gray-300">
                👋 Hey there! Interested in using BGTPeople for your company?
                We’d love to talk! Please share your details.
              </p>
              <button
                onClick={() => setStep(1)}
                className="mt-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-full text-sm"
              >
                Let’s Talk
              </button>
            </>
          )}

          {step === 1 && (
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full p-2  bg-gray-800 text-sm border border-gray-50/60 rounded"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <input
                type="email"
                placeholder="Your Email"
                className="w-full p-2 rounded bg-gray-800 text-sm border border-gray-50/60"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
               <input
                type="number"
                placeholder="Your phone number"
                className="w-full p-2 rounded bg-gray-800 text-sm border border-gray-50/60"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <textarea
                placeholder="Message (e.g., Interested in pricing)"
                className="w-full p-2 rounded bg-gray-800 text-sm border border-gray-50/60"
                rows={3}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
              <button
                onClick={handleSubmit}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-full text-sm flex justify-center items-center gap-2"
              >
                Send <Send className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
