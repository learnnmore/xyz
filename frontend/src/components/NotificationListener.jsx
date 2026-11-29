import { useEffect } from "react";
import { notifySuccess } from "./ui/reusable/toast";
import socket from "../utils/socket";

function useInvitationListener() {
  useEffect(() => {
    const handler = (data) => {
      console.log("New invitation received:", data);
      notifySuccess(`You have a new invitation from user ${data.data.inviterId}`);
    };

    socket.on("new_invitation", handler);

    return () => {
      socket.off("new_invitation", handler);
    };
  }, []);
}

export default useInvitationListener;
