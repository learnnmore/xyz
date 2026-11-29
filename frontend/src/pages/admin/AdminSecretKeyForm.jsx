import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { notifyError, notifySuccess } from '../../components/ui/reusable/toast';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../components/ui/reusable/axiosInstance';

const AdminSecretKeyForm = () => {
  const [secretKey, setSecretKey] = useState('');
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (secretKey.trim()) {
      try {
        const {data} = await axiosInstance.post(
          '/admin/admin-auth-secret', 
          { secretKey },
          { withCredentials: true }
        );
  
        if (data.success) {
          notifySuccess(data.message || "Admin route access granted");
          navigate("/login")
        }
      } catch (error) {
        notifyError(error.data?.message || "Authentication failed");
      }
    } else {
      notifyError("Secret key is required");
    }
    
  };

  return (
    <motion.div
      className="min-h-screen pt-24 bg-gradient-to-br from-black via-[#111827] to-black text-white flex flex-col items-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      <motion.div
        className="bg-[#1f1f1f] p-10 rounded-3xl  w-full max-w-md border shadow-md shadow-sky-100 mt-16"
        initial={{ opacity: 0, scale: 1.1 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
      >
        <h2 className="text-3xl font-bold mb-6 text-center">Enter Admin Secret Key</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="secretKey" className="block text-sm font-semibold text-gray-400 mb-2">
              Secret Key
            </label>
            <input
              type="password"
              id="secretKey"
              name="secretKey"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              className="w-full px-4 py-3 bg-[#2a2a2a] text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-gray-500"
              placeholder="Enter secret key"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 outline-0 border-0 cursor-pointer text-white font-bold py-3 px-4 rounded-full transition duration-300 shadow-lg hover:scale-105"
          >
            Submit
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default AdminSecretKeyForm;
