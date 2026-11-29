import React, { useState } from 'react';

// Wrapper Select component
export const Select = ({ children, onValueChange, value }) => {
  const [isOpen, setIsOpen] = useState(false);

  const contextValue = {
    isOpen,
    setIsOpen,
    onValueChange,
    value,
  };

  return (
    <div className="relative inline-block w-full">
      <SelectContext.Provider value={contextValue}>{children}</SelectContext.Provider>
    </div>
  );
};

// Create Context
const SelectContext = React.createContext();

export const SelectTrigger = ({ children, className = '' }) => {
  const { isOpen, setIsOpen } = React.useContext(SelectContext);
  return (
    <button
      type="button"
      onClick={() => setIsOpen(!isOpen)}
      className={`bg-[#111827] text-white border border-gray-600 p-2 rounded-md w-full text-left ${className}`}
    >
      {children}
    </button>
  );
};

export const SelectContent = ({ children }) => {
  const { isOpen } = React.useContext(SelectContext);

  if (!isOpen) return null;

  return (
    <div className="absolute z-10 mt-1 w-full bg-[#1f1f1f] border border-gray-600 rounded-md shadow-lg">
      {children}
    </div>
  );
};

export const SelectItem = ({ children, value }) => {
  const { onValueChange, setIsOpen } = React.useContext(SelectContext);

  const handleSelect = () => {
    onValueChange(value);
    setIsOpen(false);
  };

  return (
    <div
      onClick={handleSelect}
      className="cursor-pointer px-4 py-2 hover:bg-[#374151] text-white"
    >
      {children}
    </div>
  );
};
