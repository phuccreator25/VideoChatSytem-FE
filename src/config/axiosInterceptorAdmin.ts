import axios from "axios";
import { CONFIG } from "./appConfig";
import { clearCurrentAdmin } from "../redux/admin/authAdmin.redux";
import { persistor, store } from "../redux/store";
import authAdminAPI from "../api/admin/authAdmin.api";
import { attachAuthRefreshInterceptor } from "./createAuthRefreshInterceptor";

const axiosInterceptorAdmin = axios.create({
  baseURL: CONFIG.API_HOST,
  withCredentials: true,
});

attachAuthRefreshInterceptor(axiosInterceptorAdmin, {
  refreshUrlKeyword: "/admin/refresh-token",
  loginUrlKeyword: "/admin/login",
  onRefresh: () => authAdminAPI.onRefreshToken(),
  onRefreshFailure: async () => {
    store.dispatch(clearCurrentAdmin());
    await persistor.purge();
  },
});

export default axiosInterceptorAdmin;
