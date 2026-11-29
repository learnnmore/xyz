import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstanceManager from "./ui/reusable/axiosInstanceManager";

const PrivateRoute = ({ children }) => {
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
        setShouldRender(true);
      } catch {
        navigate("/", { replace: true });
      }
    };

    verifyAuth();
  }, [navigate]);

  if (!shouldRender) return null;

  return children;
};

export default PrivateRoute;
