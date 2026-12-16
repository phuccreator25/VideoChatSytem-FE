import authApi from "../../api/client/Auth.api";

let activeRefreshPromise: Promise<void> | null = null;
let lastRefreshSuccessAt = 0;

const RECENT_REFRESH_WINDOW_MS = 3000;

export const refreshAuthToken = async (): Promise<void> => {
  if (Date.now() - lastRefreshSuccessAt < RECENT_REFRESH_WINDOW_MS) {
    return;
  }

  if (!activeRefreshPromise) {
    activeRefreshPromise = authApi
      .onRefreshToken()
      .then(() => {
        lastRefreshSuccessAt = Date.now();
      })
      .finally(() => {
        activeRefreshPromise = null;
      });
  }

  return activeRefreshPromise;
};
