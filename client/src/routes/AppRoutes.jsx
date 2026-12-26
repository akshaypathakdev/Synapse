import { BrowserRouter, Routes, Route, Navigate } from "react-router";

import AppLayout from "../components/layout/AppLayout.jsx";

import LoginPage from "../features/auth/pages/LoginPage.jsx";
import RegisterPage from "../features/auth/pages/RegisterPage.jsx";

import ProtectedRoute from "./ProtectedRoute.jsx";
import GuestRoute from "./GuestRoute.jsx";
import NotFoundPage from "./NotFoundPage.jsx";

import ChatPage from "../features/conversations/pages/ChatPage.jsx";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {/* Add authenticated application routes here */}
            <Route path="/chat" element={<ChatPage />} />
          </Route>
        </Route>

        {/* Default and fallback routes */}
        <Route path="/" element={<Navigate to="/chat" replace />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
