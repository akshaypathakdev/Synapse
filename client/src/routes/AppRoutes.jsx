import { BrowserRouter, Routes, Route, Navigate } from "react-router";

import AppLayout from "../components/layout/AppLayout.jsx";

import LoginPage from "../features/auth/pages/LoginPage.jsx";
import RegisterPage from "../features/auth/pages/RegisterPage.jsx";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
