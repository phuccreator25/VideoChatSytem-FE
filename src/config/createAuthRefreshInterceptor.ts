import type { AxiosInstance } from "axios";
import { enqueueSnackbar } from "notistack";

type ApiErrorShape = {
  config?: Record<string, unknown> & { url?: string; _retry?: boolean };
  response?: { status?: number; data?: { message?: string; isBanned?: boolean } };
  message?: string;
};

type AuthRefreshInterceptorOptions = {
  refreshUrlKeyword: string;
  loginUrlKeyword: string;
  ignoreBanned?: boolean;
  onRefresh: () => Promise<unknown>;
  onRefreshSuccess?: () => void;
  onRefreshFailure: () => Promise<void>;
};

export const attachAuthRefreshInterceptor = (
  axiosInstance: AxiosInstance,
  {
    refreshUrlKeyword,
    loginUrlKeyword,
    ignoreBanned = false,
    onRefresh,
    onRefreshSuccess,
    onRefreshFailure,
  }: AuthRefreshInterceptorOptions,
) => {
  let isRefreshing = false;
  let failedQueue: Array<{
    resolve: (value?: unknown) => void;
    reject: (reason?: unknown) => void;
  }> = [];

  const processQueue = (error: unknown = null) => {
    failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
    failedQueue = [];
  };

  axiosInstance.interceptors.response.use(
    (res) => res,
    async (error: unknown) => {
      const apiError = error as ApiErrorShape;
      const originalRequest = apiError?.config;

      if (!originalRequest) {
        enqueueSnackbar("An unknown error occurred.", { variant: "error" });
        return Promise.reject(error);
      }

      const isUnauthorized = apiError.response?.status === 401;
      const isRefreshRequest = originalRequest.url?.includes(refreshUrlKeyword);
      const isLoginRequest = originalRequest.url?.includes(loginUrlKeyword);
      const message =
        apiError.response?.data?.message || apiError.message || "An error occurred";

      if (ignoreBanned && apiError.response?.data?.isBanned) {
        return Promise.reject(error);
      }

      if (isRefreshRequest) {
        return Promise.reject(error);
      }

      if (!isUnauthorized || isLoginRequest) {
        enqueueSnackbar(message, { variant: "error" });
        return Promise.reject(error);
      }

      if (originalRequest._retry) {
        enqueueSnackbar("Session expired. Please sign in again.", {
          variant: "error",
        });
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: () => resolve(axiosInstance(originalRequest)),
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        await onRefresh();
        onRefreshSuccess?.();
        processQueue();
        return axiosInstance(originalRequest);
      } catch (refreshError: unknown) {
        const errObj = refreshError as ApiErrorShape;
        processQueue(refreshError);

        enqueueSnackbar(
          errObj?.response?.data?.message ||
          "Session expired. Please sign in again.",
          { variant: "error" },
        );

        await onRefreshFailure();

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    },
  );
};
