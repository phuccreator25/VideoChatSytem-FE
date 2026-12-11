import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import AdminLayout from "../../layouts/admin/Admin.layout";
import { UserAdminPage } from "../../pages/admin/userAdmin.page";
import AdminLoginPage from "../../pages/admin/adminLogin.page";
import { ProfileAdminPage } from "../../pages/admin/profileAdmin.page";
import { CallAdminPage } from "../../pages/admin/callAdmin.page";
import { ReportAdminPage } from "../../pages/admin/reportAdmin.page";
import { DashboardAdminPage } from "../../pages/admin/dashboardAdmin.page";
import { BackgroundAdminPage } from "../../pages/admin/backgroundAdmin.page";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";

const CheckAuth = () => {
  const admin = useSelector((state: RootState) => state.admin.currentAdmin);
  if (!admin) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
};

const LoginRedirect = () => {
  const admin = useSelector((state: RootState) => state.admin.currentAdmin);
  if (admin) return <Navigate to="/admin/dashboard" replace />;
  return <Outlet />;
};

export default function AdminRoute() {
  return (
    <Routes>
      <Route element={<CheckAuth />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardAdminPage />} />
          <Route path="users" element={<UserAdminPage />} />
          <Route path="calls" element={<CallAdminPage />} />
          <Route path="reports" element={<ReportAdminPage />} />
          <Route path="backgrounds" element={<BackgroundAdminPage />} />
          <Route path="profile" element={<ProfileAdminPage />} />
        </Route>
      </Route>

      <Route element={<LoginRedirect />}>
        <Route path="login" element={<AdminLoginPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/admin/login" replace />} />
    </Routes>
  );
}