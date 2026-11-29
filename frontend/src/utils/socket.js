import { io } from "socket.io-client";


console.log(
  "Connecting to socket backend at:", import.meta.env.VITE_SOCKET_BACKEND_URL
)
const socket = io(import.meta.env.VITE_SOCKET_BACKEND_URL, {
  withCredentials: true,
});

export default socket;

