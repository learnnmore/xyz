import React, { createContext, useState, useCallback } from "react";
import CustomToast from "./CustomToast";

export const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });

    setTimeout(() => setToast(null), 3000);
  }, []);

  const value = {
    toast,
    showToast,
    hideToast: () => setToast(null),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <CustomToast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </ToastContext.Provider>
  );
};
