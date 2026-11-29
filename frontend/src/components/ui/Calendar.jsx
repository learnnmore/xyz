import React from 'react';
import { motion } from 'framer-motion';

export const Calendar = ({ selected, onSelect, ...props }) => {
  return (
    <motion.input
    type="date"
    value={selected ? selected.toISOString().substring(0, 10) : ''}
    onChange={(e) => onSelect(new Date(e.target.value))}
    className="border rounded px-3 py-2 w-full max-w-full shadow-sm focus:ring-2 focus:ring-blue-400 transition-all duration-300 ease-in-out text-white sm:bg-[#2a2a40] text-black bg-white placeholder-white"
    aria-label="Select a date"
    {...props}
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  />
  
  );
};
