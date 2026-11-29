import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstanceEmployee from "./ui/reusable/axiosInstanceEmployee";

const PrivateRoute = ({ children }) => {
  const navigate = useNavigate();
  const hasVerified = useRef(false);
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    if (hasVerified.current) return;

    const verifyAuth = async () => {
      try {
        await axiosInstanceEmployee.get("/onboarding/verify-emp", {
          withCredentials: true,
        });
        hasVerified.current = true;
        setIsVerifying(false);
      } catch (err) {
        console.error("Auth verification failed", err);
        hasVerified.current = true;
        navigate("/", { replace: true });
      }
    };

    verifyAuth();
  }, [navigate]);

  if (isVerifying) return null;

  return children;
};

export default PrivateRoute;
