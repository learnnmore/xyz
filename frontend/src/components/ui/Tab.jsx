// src/components/ui/Tabs.jsx
import React, { useState } from "react";

export const Tabs = ({ defaultValue, children }) => {
  const [value, setValue] = useState(defaultValue);
  return React.Children.map(children, (child) => {
    return React.cloneElement(child, { value, setValue });
  });
};

export const TabsList = ({ children }) => {
  return <div className="flex gap-2 border-b border-gray-700 mb-4">{children}</div>;
};

export const TabsTrigger = ({ children, tab, value, setValue }) => {
  const isActive = tab === value;
  return (
    <button
      onClick={() => setValue(tab)}
      className={`px-4 py-2 rounded-t-md ${
        isActive ? "bg-blue-600 text-white" : "bg-gray-800 text-gray-400"
      }`}
    >
      {children}
    </button>
  );
};

export const TabsContent = ({ children, forTab, value }) => {
  if (forTab !== value) return null;
  return <div>{children}</div>;
};
