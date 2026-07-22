import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/auth/login";
import Verification from "../pages/auth/otp-screen";
import Registration from "../pages/auth/registration";
import Dashboard from "../pages/dashboard";
import AdminDashboard from "../pages/admin-dashboard";
import Profile from "../pages/user/profile"
import RegisterGuard from "../components/guards/RegistrationGuard";
import ForgotPassword from "../pages/auth/forgot-password";
import ResetPassword from "../pages/auth/reset-password";
import AdminProjectImages from "../pages/admin/project-images";
import AdminProjectInventory from "../pages/admin/project-inventory";

export default function AppRoutes() {
  return (
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/verify" element={<Verification />} />
        <Route
        path="/register"
        element={
          <RegisterGuard>
            <Registration />
          </RegisterGuard>
        }
      />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/project-images" element={<AdminProjectImages />} />
        <Route path="/admin/project-inventory" element={<AdminProjectInventory />} />

      </Routes>
  );
}
