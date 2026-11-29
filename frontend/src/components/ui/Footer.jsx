import React from "react";
import { motion } from "framer-motion";
import { FaLinkedin, FaGithub, FaTwitter, FaGlobe } from "react-icons/fa";
import { SiReact, SiTailwindcss, SiMongodb, SiExpress, SiNodedotjs } from "react-icons/si";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-gradient-to-br from-black via-[#111827] to-black border-t border-gray-900 text-white p-8 mt-0 shadow-inner"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">

        {/* About */}
        <div>
          <h3 className="text-lg font-bold mb-2 text-blue-500  flex items-center ">
          <img
            src={"/photo2.png"}
            alt="Profile"
            className="w-12 h-12 rounded-full border-2 mr-2  border-gray-700"
          />
             BGTPeople</h3>
          <p className="text-sm text-gray-400">
          Next-Gen Payroll and People Intelligence.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Quick Links</h3>
          <ul className="space-y-1 text-sm text-gray-500">
            <li><a href="https://codexuslabs.com/" className="hover:text-blue-400">Home</a></li>
            
            <li><Link to="/manager-login" className="hover:text-blue-400">HR Login</Link></li>
            <li><Link to="/employee-login" className="hover:text-blue-400">Employee login</Link></li>
          </ul>
        </div>

        {/* Tech Stack */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Tech Stack</h3>
          <div className="flex flex-wrap gap-3 text-xl text-gray-400">
            <SiReact className="hover:text-cyan-400" title="React" />
            <SiTailwindcss className="hover:text-blue-300" title="Tailwind" />
            <SiExpress className="hover:text-white" title="Express" />
            <SiNodedotjs className="hover:text-green-400" title="Node.js" />
            <SiMongodb className="hover:text-green-500" title="MongoDB" />
          </div>
        </div>

        {/* Social Links */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Connect</h3>
          <div className="flex gap-4 text-xl text-gray-400">
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <FaLinkedin className="hover:text-blue-500" />
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">
              <FaGithub className="hover:text-white" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <FaTwitter className="hover:text-sky-400" />
            </a>
            <a href="https://codexuslabs.com/" target="_blank" rel="noopener noreferrer">
              <FaGlobe className="hover:text-green-400" />
            </a>
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="mt-8 text-center text-sm text-gray-500 border-t border-gray-700 pt-4">
         Copyright © 2025 Codexus Labs AI Solutions Pvt Ltd.
      </div>
    </motion.footer>
  );
};

export default Footer;
