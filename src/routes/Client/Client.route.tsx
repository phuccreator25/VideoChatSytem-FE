import { lazy } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";

const AuthLayout = lazy(() => import("../../layouts/client/Auth.layout"));
const ChatLayout = lazy(() => import("../../layouts/client/Chat.layout"));
const ChatPage = lazy(() => import("../../pages/client/Chat/Chat.page"));
const InvitationPages = lazy(() => import("../../pages/client/Invitation/Invitaiton.page"));
const ReportPage = lazy(() => import("../../pages/client/Report/report.page"));

const LoginPage = lazy(() => import("../../pages/client/Auth/Login.page"));
const RegisterPage = lazy(() => import("../../pages/client/Auth/Register.page"));
const ForgotPasswordPage = lazy(() => import("../../pages/client/Auth/ForgotPassword.page"));
const CheckEmailPage = lazy(() => import("../../pages/client/Auth/CheckEmail.page"));
const ResetPasswordPage = lazy(() => import("../../pages/client/Auth/ResetPassword.page"));
const ActiveSuccess = lazy(() => import("../../pages/client/Auth/ActiveSuccess.page"));
const LandingPage = lazy(() => import("../../pages/client/Landing/Landing.page"));

const CheckAuth = () => {
  const user = useSelector((state: RootState) => state.user.currentUser);
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
};

const HomeEntry = () => {
  const user = useSelector((state: RootState) => state.user.currentUser);
  return user ? <Navigate to="/chat" replace /> : <LandingPage />;
};

export default function ClientRoute() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/check-email/:email" element={<CheckEmailPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/active-account" element={<ActiveSuccess />} />
      </Route>

      <Route element={<CheckAuth />}>
        <Route element={<ChatLayout />}>
          <Route path="/chat/:conversationId?" element={<ChatPage />} />
          <Route path="/invitation" element={<InvitationPages />} />
          <Route path="/report" element={<ReportPage />} />
        </Route>
      </Route>

      <Route path="/welcome" element={<LandingPage />} />
      <Route path="/" element={<HomeEntry />} />
    </Routes>
  );
}
