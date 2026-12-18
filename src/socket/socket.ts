import { io, Socket } from "socket.io-client";
import { CONFIG } from "../config/appConfig";
import { refreshAuthToken } from "../helpers/client/refreshAuthToken.helper";
import { clearCurrentUser } from "../redux/client/auth.redux";
import { persistor, store } from "../redux/store";

const BASE_URL = CONFIG.API_HOST.replace(/\/api$/, "");

let socketInstance: Socket | null = null;
let isHandlingAuthError = false;
let lastSocketRefreshAttempt = 0;
let lifecycleListenersBound = false;

export const reconnectIfNeeded = () => {
  if (!socketInstance || isHandlingAuthError) return;
  if (!socketInstance.connected) {
    socketInstance.connect();
  }
};

const handleVisibilityChange = () => {
  if (document.visibilityState === "visible") {
    reconnectIfNeeded();
  }
};

const handleOnline = () => {
  reconnectIfNeeded();
};

const bindMobileLifecycleListeners = () => {
  if (lifecycleListenersBound || typeof window === "undefined") return;
  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("online", handleOnline);
  lifecycleListenersBound = true;
};

const unbindMobileLifecycleListeners = () => {
  if (!lifecycleListenersBound || typeof window === "undefined") return;
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  window.removeEventListener("online", handleOnline);
  lifecycleListenersBound = false;
};

export const getSocket = () => {
  if (!socketInstance) {
    socketInstance = io(BASE_URL, {
      withCredentials: true,
      autoConnect: false,
      transports: ["polling", "websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 15000,
    });

    bindMobileLifecycleListeners();

    socketInstance.on("connect_error", async (err) => {
      console.error("Socket connect_error:", err.message);

      const isAuthError = err.message
        ?.toLowerCase()
        .includes("authentication error");

      if (!isAuthError || isHandlingAuthError) {
        return;
      }

      if (Date.now() - lastSocketRefreshAttempt < 3000) {
        return;
      }

      // Ngắt tạm để Socket.IO không tự reconnect liên tục bằng cookie cũ trong lúc đang refresh
      socketInstance?.disconnect();

      isHandlingAuthError = true;
      lastSocketRefreshAttempt = Date.now();

      try {
        await refreshAuthToken();
        if (socketInstance && !socketInstance.connected) {
          socketInstance.connect();
        }
      } catch (refreshError) {
        console.error("Socket token refresh failed:", refreshError);
        store.dispatch(clearCurrentUser());
        await persistor.purge();
      } finally {
        isHandlingAuthError = false;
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
  unbindMobileLifecycleListeners();
  if (!socketInstance) return;

  socketInstance.disconnect();
  socketInstance = null;
  isHandlingAuthError = false;
  lastSocketRefreshAttempt = 0;
};
