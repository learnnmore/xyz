import React from "react";
import { useToast } from "../utils/useToast";

const ToastTesting = () => {
  const { showToast } = useToast();

  const handleToast = () => {
    showToast("success", "This is a success toast!");
  };

  return (
    <div
      style={{
        height: "110vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "20px",
        backgroundColor: "#121212", 
        color: "white",
      }}
    >
      <h2>Hello Toasting Test</h2>
      <button
        onClick={handleToast}
        style={{
          padding: "10px 20px",
          fontSize: "16px",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
          backgroundColor: "#2563eb", // blue-600
          color: "white",
          fontWeight: "bold",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.3)",
          transition: "background-color 0.3s",
        }}
        onMouseEnter={(e) => (e.target.style.backgroundColor = "#1e40af")}
        onMouseLeave={(e) => (e.target.style.backgroundColor = "#2563eb")}
      >
        Click
      </button>
    </div>
  );
};

export default ToastTesting;
