import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { useEffect, useState } from "react";

// Floating shapes animation
const FloatingShape = ({ index }) => {
  const size = Math.random() * 40 + 10;
  const xStart = Math.random() * window.innerWidth;
  const yEnd = Math.random() * window.innerHeight / 2;

  return (
    <motion.div
      className="absolute bg-blue-500 opacity-20 rounded-full blur-lg"
      style={{ width: size, height: size, top: "100%", left: xStart }}
      initial={{ y: 0, opacity: 0.1 }}
      animate={{ y: -yEnd, opacity: 0.6 }}
      transition={{
        duration: 5 + Math.random() * 2,
        delay: index * 0.1,
        repeat: Infinity,
        repeatType: "loop",
        ease: "easeInOut"
      }}
    />
  );
};

// Animated 404 with glitch flicker effect
const Glitch404 = () => {
  return (
    <motion.h1
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, duration: 0.6 }}
      className="relative text-7xl font-extrabold text-blue-500 select-none"
    >
      <span className="relative z-20">404</span>
      <span className="absolute left-1 top-1 text-blue-700 z-10 blur-sm opacity-30 animate-pulse">
        404
      </span>
      <span className="absolute left-2 top-2 text-blue-300 z-0 opacity-20 animate-flicker">
        404
      </span>
    </motion.h1>
  );
};

export default function NotFoundPage() {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black text-white overflow-hidden"
    >
      {/* Floating background shapes */}
      {[...Array(25)].map((_, i) => (
        <FloatingShape key={i} index={i} />
      ))}

      {/* Brand Header */}
      <motion.header
        className="absolute top-10 flex flex-col items-center"
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 1 }}
      >
        <motion.h1
          className="text-4xl font-extrabold text-blue-500 flex items-center gap-3"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.8 }}
        >
          <img
            src={"/photo2.png"}
            alt="Logo"
            className="w-10 h-10 rounded-full border-2 border-gray-600"
          />
          BGTPeople
        </motion.h1>
        <motion.p
          className="text-gray-400 mt-1 text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          Next-Gen Payroll and People Intelligence
        </motion.p>
      </motion.header>

      {/* 404 Content */}
      {showContent && (
        <motion.div
          className="relative z-20 bg-gradient-to-br from-black via-gray-800 to-black border border-gray-700 rounded-2xl p-10 max-w-md w-full text-center shadow-2xl"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Glitch404 />

          <motion.p
            className="text-lg text-blue-300 mt-4 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            Oops! Page Not Found.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full transition"
            >
              <FaArrowLeft /> Go Back Home
            </Link>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
