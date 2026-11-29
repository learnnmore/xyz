import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstanceManager from "./ui/reusable/axiosInstanceManager";

const PublicRoute = ({ children }) => {
  const navigate = useNavigate();
  const didCheck = useRef(false); 
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const verifyAuth = async () => {
      if (didCheck.current) return;
      didCheck.current = true;

      try {
        await axiosInstanceManager.get("/manager/verify-manager", {
          withCredentials: true,
        });
        navigate("/manager-profile", { replace: true });
      } catch {
        setShouldRender(true); 
      }
    };

    verifyAuth();
  }, [navigate]);

  if (!shouldRender) return null;

  return children;
};

export default PublicRoute;
