import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function EmailSentSuccess() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="bg-sidebar-dark p-8 rounded-2xl shadow-lg shadow-blue-100/20 w-full max-w-md text-center border border-gray-700"
      >
        <div className="flex flex-col items-center gap-2 mb-6">
          <img
            src="/photo2.png"
            alt="BGT logo"
            className="w-14 h-14 rounded-full border border-gray-600"
          />
          <h1 className="text-white text-2xl font-bold tracking-wide">
            BGTPeople
          </h1>
        </div>

        <h2 className="text-white text-xl font-semibold mb-2">
          Email Sent Successfully
        </h2>
        <p className="text-gray-400 text-sm mb-6 leading-relaxed">
          A password reset link has been sent to your registered email address.
          Please check your inbox (and spam folder) to proceed.
        </p>

        <Link
          to="/login"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition duration-300"
        >
          Go to Login
        </Link>
      </motion.div>
    </div>
  );
}
