import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Loader from "../Loader";
import axiosInstance from "./axiosInstance";

const ProtectedAdminAuth = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const response = await axiosInstance.get("/admin/verify-admin-token", {
          withCredentials: true,
        });

        if (response.status === 200) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        const message = error?.response?.data?.message;
        setIsAuthenticated(false);
        console.log(message);
      }
    };

    verifyToken();
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="h-screen">
        {" "}
        <Loader />{" "}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export default ProtectedAdminAuth;
