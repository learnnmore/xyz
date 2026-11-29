import { motion } from 'framer-motion';
import { Button } from '@ui/Button';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import SidbarForCompany from '../../pages/layout/SidbarForCompany';
import axios from 'axios';
import axiosInstance from '../../components/ui/reusable/axiosInstance';
import { notifyError, notifySuccess } from '../../components/ui/reusable/toast';

export default function TwoFactorChoice() {
  const navigate = useNavigate();
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(null);

  useEffect(() => {
    const fetch2FAStatus = async () => {
      try {
        const { data } = await axiosInstance.get('/admin/2fa-status', {withCredentials:true});
        setIsTwoFactorEnabled(data.isTwoFactorEnabled);
      } catch (error) {
        console.error('Failed to fetch 2FA status', error);
      }
    };

    fetch2FAStatus();
  }, []);

  const handleEnable2FA = async () => {
    try {
      await axiosInstance.patch('/admin/enable-2fa', {}, {withCredentials:true});
      setIsTwoFactorEnabled(true);
      notifySuccess('2FA enabled ');
      navigate(-1);
    } catch (error) {
      const sms = error.message;
      notifyError(`${sms}`);
    }
  };

  const handleDisable2FA = async () => {
    try {
      await axiosInstance.patch('/admin/disable-2fa', {}, {withCredentials:true});
      setIsTwoFactorEnabled(false);
      notifySuccess('2FA disabled ');
      navigate(-1);
    } catch (error) {
      console.error('Error disabling 2FA', error);
    }
  };

  return (
    <SidbarForCompany>
      <div className="min-h-screen bg-gradient-to-br from-black via-[#111827] to-black border-t border-gray-900 text-white flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="max-w-md w-full rounded-2xl bg-white/5 border border-white/20 backdrop-blur-lg shadow-md shadow-gray-600 p-8 text-white"
        >
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img
              src={"/photo2.png"}
              alt="Logo"
              className="w-12 h-12 rounded-full border-2 border-gray-700 drop-shadow-xl hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Title */}
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-2">Secure Your Account</h2>
          <p className="text-sm text-gray-300 text-center mb-8">
            {isTwoFactorEnabled === null
              ? "Loading..."
              : isTwoFactorEnabled
              ? "You have already enabled 2FA."
              : "Enable Two-Factor Authentication (2FA) to enhance your account's security."}
          </p>

          {/* Options */}
          <div className="space-y-4">
            {isTwoFactorEnabled ? (
              <Button
                onClick={handleDisable2FA}
                variant="outline"
                className="w-full border-gray-400 text-gray-100 text-lg py-6 rounded-xl hover:bg-white/10 hover:scale-105 hover:shadow-xl transition-all duration-300"
              >
                🔓 Disable 2FA
              </Button>
            ) : (
              <Button
                onClick={handleEnable2FA}
                className="w-full bg-gradient-to-r from-green-400 to-blue-500 text-white text-lg py-6 rounded-xl hover:scale-105 hover:shadow-xl transition-all duration-300"
              >
                ✅ Enable 2FA Now
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="w-full border-gray-400 text-gray-100 text-lg py-6 rounded-xl hover:bg-white/10 hover:scale-105 hover:shadow-xl transition-all duration-300"
            >
              🏠 Go to Dashboard
            </Button>
          </div>
        </motion.div>
      </div>
    </SidbarForCompany>
  );
}
