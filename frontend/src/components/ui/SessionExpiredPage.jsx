import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { useEffect, useState } from "react";

const letters = "BGTPeople".split("");

// Generate many animated particles
const FloatingParticle = ({ index }) => {
  const delay = index * 0.03;
  const xTarget = Math.random() * window.innerWidth - window.innerWidth / 2;
  const yTarget = Math.random() * -window.innerHeight / 2;

  return (
    <motion.div
      className="absolute w-1 h-10 bg-blue-500 rounded-full shadow-lg"
      initial={{
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        opacity: 1,
        scale: 1,
        rotate: 0,
      }}
      animate={{
        x: xTarget,
        y: yTarget,
        rotate: 720,
        scale: 0.2,
        opacity: 0,
      }}
      transition={{
        duration: 2.5,
        delay,
        ease: "easeInOut",
      }}
    />
  );
};

// Animate letters with bold presence
const Letter = ({ letter, index }) => (
  <motion.span
    initial={{ opacity: 0, y: 60, scale: 0.6 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay: 2 + index * 0.1, duration: 0.6 }}
    className="text-6xl font-extrabold text-blue-500 drop-shadow-lg"
  >
    {letter}
  </motion.span>
);

export default function SessionExpiredPage() {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 4000); // Reveal content after particles + text

    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black overflow-hidden"
    >
      {/* Particles (floating lines) */}
      {[...Array(40)].map((_, index) => (
        <FloatingParticle key={index} index={index} />
      ))}

      {/* Centered Brand Text */}
      <motion.div
        className="absolute flex gap-2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
      >
        {letters.map((letter, index) => (
          <Letter key={index} letter={letter} index={index} />
        ))}
      </motion.div>

      {/* Session Expired Card */}
{showContent && (
  <motion.div
    initial={{ opacity: 0, scale: 0.7, rotateX: -30 }}
    animate={{ opacity: 1, scale: 1, rotateX: 0 }}
    transition={{ duration: 1, type: "spring", bounce: 0.5 }}
    className="absolute z-20 bg-gradient-to-br from-black via-gray-800 to-black border border-blue-500 border-opacity-30 rounded-2xl p-10 max-w-md w-full text-center shadow-[0_0_30px_rgba(59,130,246,0.3)] backdrop-blur-md overflow-hidden"
  >
    {/* Glowing Sweep Animation */}
    <div className="absolute -inset-[2px] z-0 rounded-[20px] bg-gradient-to-r from-blue-500 via-transparent to-blue-500 opacity-10 animate-sweep" />

    <div className="relative z-10 space-y-6">
      {/* Logo with subtle pop */}
      <motion.div
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="w-16 h-16 mx-auto bg-blue-600 border-4 border-blue-400 rounded-full flex items-center justify-center shadow-lg"
      >
        <img
          src="/photo2.png"
          alt="Logo"
          className="w-12 h-12 rounded-full object-cover"
        />
      </motion.div>

      <motion.h2
        className="text-4xl font-bold text-white"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        Session Expired
      </motion.h2>

      <motion.p
        className="text-lg text-slate-300"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        Your session has timed out for security reasons. Please log in again.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.9 }}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-700 to-gray-800 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-2 rounded-full shadow-lg transition-all duration-300 hover:scale-105"
        >
          <FaArrowLeft /> Go to Login
        </Link>
      </motion.div>
    </div>
  </motion.div>
)}


    </motion.div>
  );
}
