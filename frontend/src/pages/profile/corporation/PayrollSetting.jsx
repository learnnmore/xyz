import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaTimes, FaSave } from "react-icons/fa";
import SidbarForCompany from "../../layout/SidbarForCompany";

const PayrollSettings = ({ isOpen,setOpen }) => {
  const [settings, setSettings] = useState({
    payCycle: "Monthly",
    payDate: "1st",
    basicSalaryPercentage: 40,
    bonusEnabled: true,
    pfDeduction: true,
    autoPayslip: true,
  });

  useEffect(()=>{
    console.log("")
  },[isOpen])
  const onClose = ()=>{
    setOpen(!isOpen)
  }
  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setSettings({
      ...settings,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSave = () => {
    console.log("");
    // send to backend via axios
    onClose();
  };

  return (
    <SidbarForCompany>
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-[#1f1f1f] border border-gray-700 rounded-xl p-6 w-full max-w-2xl shadow-xl text-white relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <FaTimes />
        </button>

        <h2 className="text-2xl font-bold mb-4 text-white">Payroll Settings</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pay Cycle */}
          <div>
            <label className="text-sm text-gray-400">Pay Cycle</label>
            <select
              name="payCycle"
              value={settings.payCycle}
              onChange={handleChange}
              className="w-full bg-[#2a2a2a] border border-gray-600 p-2 rounded-md"
            >
              <option>Monthly</option>
              <option>Bi-Weekly</option>
              <option>Weekly</option>
            </select>
          </div>

          {/* Pay Date */}
          <div>
            <label className="text-sm text-gray-400">Pay Date</label>
            <input
              type="text"
              name="payDate"
              value={settings.payDate}
              onChange={handleChange}
              placeholder="e.g., 1st, 15th"
              className="w-full bg-[#2a2a2a] border border-gray-600 p-2 rounded-md"
            />
          </div>

          {/* Basic Salary Percentage */}
          <div>
            <label className="text-sm text-gray-400">Basic Salary %</label>
            <input
              type="number"
              name="basicSalaryPercentage"
              value={settings.basicSalaryPercentage}
              onChange={handleChange}
              className="w-full bg-[#2a2a2a] border border-gray-600 p-2 rounded-md"
            />
          </div>

          {/* Bonus Enabled */}
          <div className="flex items-center mt-6">
            <input
              type="checkbox"
              name="bonusEnabled"
              checked={settings.bonusEnabled}
              onChange={handleChange}
              className="mr-2"
            />
            <label className="text-sm text-gray-400">Enable Bonuses</label>
          </div>

          {/* PF Deduction */}
          <div className="flex items-center mt-2">
            <input
              type="checkbox"
              name="pfDeduction"
              checked={settings.pfDeduction}
              onChange={handleChange}
              className="mr-2"
            />
            <label className="text-sm text-gray-400">Enable PF Deduction</label>
          </div>

          {/* Auto Payslip */}
          <div className="flex items-center mt-2">
            <input
              type="checkbox"
              name="autoPayslip"
              checked={settings.autoPayslip}
              onChange={handleChange}
              className="mr-2"
            />
            <label className="text-sm text-gray-400">Auto-generate Payslip</label>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-md"
          >
            <FaSave /> Save Settings
          </button>
        </div>
      </motion.div>
    </div>
    </SidbarForCompany>
  );
};

export default PayrollSettings;
