import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstanceEmployee from "./ui/reusable/axiosInstanceEmployee";

const PublicRoute = ({ children }) => {
  const navigate = useNavigate();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        await axiosInstanceEmployee.get("/onboarding/verify-emp", {
          withCredentials: true,
        });
        navigate("/employee-profile", { replace: true });
      } catch (error) {
        setIsVerifying(false);
        console.log(error.message)
      }
    };

    verifyAuth();
  }, [navigate]);

  if (isVerifying) return null;

  return children;
};

export default PublicRoute;
