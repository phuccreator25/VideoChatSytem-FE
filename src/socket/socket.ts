import { io, Socket } from "socket.io-client";
import { CONFIG } from "../config/appConfig";

const BASE_URL = CONFIG.API_HOST.replace(/\/api$/, "");

let socketInstance: Socket | null = null;
let isRefreshingSocketAuth = false;
let lastSocketRefreshAttempt = 0;

export const getSocket = () => {
  if (!socketInstance) {
    socketInstance = io(BASE_URL, {
      withCredentials: true,
      autoConnect: false,
      transports: ["polling", "websocket"],
    });

    socketInstance.on("connect_error", async (err) => {
      console.error("Socket connect_error:", err.message);

      const isAuthError = err.message
        ?.toLowerCase()
        .includes("authentication error");

      if (
        isAuthError &&
        !isRefreshingSocketAuth &&
        Date.now() - lastSocketRefreshAttempt > 5000
      ) {
        isRefreshingSocketAuth = true;
        lastSocketRefreshAttempt = Date.now();

        try {
          const { default: authApi } = await import("../api/client/Auth.api");
          await authApi.onRefreshToken();
          if (socketInstance && !socketInstance.connected) {
            socketInstance.connect();
          }
        } catch (refreshError) {
          console.error("Socket token refresh failed:", refreshError);
        } finally {
          isRefreshingSocketAuth = false;
        }
      }
    });
  }

  return socketInstance;
};

export const connectSocket = () => {
  const socket = getSocket();

  if (!socket.connected) {
    socket.connect();
  }

  return socket;
};

export const disconnectSocket = () => {
  if (!socketInstance) return;

  socketInstance.disconnect();
  socketInstance = null;
  isRefreshingSocketAuth = false;
  lastSocketRefreshAttempt = 0;
};
