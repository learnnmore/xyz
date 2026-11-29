import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import SidebarLayoutEmployee from "../../layout/SidebarLayoutEmployee";
import axios from "axios";
import { notifyError, notifySuccess } from "../../../components/ui/reusable/toast";
import { useDispatch } from 'react-redux';
import { clearEmployeeProfile } from '@redux/employeeSlice';
import axiosInstanceEmployee from "../../../components/ui/reusable/axiosInstanceEmployee";
import { clearChatList } from "../../../redux/chatSlice";
import { clearManagerProfile } from "../../../redux/managerSlice";

export default function LogoutEmployee() {
  const navigate = useNavigate();
  
  
const dispatch = useDispatch();

  useEffect(() => {
    const logout = async () => {
      try {
        const res = await axiosInstanceEmployee.post(
          `/onboarding/emp-logout`,
          {},
          { withCredentials: true }
        );

        if (res.data.success) {
          localStorage.clear();
          dispatch(clearEmployeeProfile());
          dispatch(clearManagerProfile())
          dispatch(clearChatList())
        
          setTimeout(() => {
            navigate("/");
          }, 1000); // delay for animation
          notifySuccess("logout successfullyy");
        } else {
          console.error("");
        }
      } catch (error) {
        notifyError("Logout error:", error.message);
      } 
    };

    logout();
  }, [navigate]);

  return (
    <SidebarLayoutEmployee>
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-black via-[#111827] to-black text-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-[#1f1f1f] border border-gray-700 p-8 rounded-2xl shadow-xl text-center max-w-md"
      >
        <h2 className="text-2xl font-bold mb-2 text-blue-500">Logging Out</h2>
        <p className="text-gray-400 mb-4">We're securely ending your session...</p>
        <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.5 }}
            className="h-full bg-gradient-to-r from-blue-600 to-indigo-600"
          />
        </div>
      </motion.div>
    </div>
    </SidebarLayoutEmployee>
  );
}
