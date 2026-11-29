
import { useEffect } from "react";
import io from "socket.io-client";

const socket = io(import.meta.env.VITE_SOCKET_BACKEND_URL); 

const useNotifications = (employeeId, onNotification) => {
  useEffect(() => {
    if (!employeeId) return;

    socket.emit("joinRoom", employeeId);

    socket.on("newNotification", (data) => {
     
      if (onNotification) {
        onNotification(data);
      }
    });

    return () => {
      socket.off("newNotification");
    };
  }, [employeeId, onNotification]);
};

export default useNotifications;
