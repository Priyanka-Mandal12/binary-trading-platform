import { Routes, Route, Navigate } from 'react-router-dom';

// Layout
import MainLayout from '../components/layout/MainLayout';

// Main Pages
import TradingPage from '../pages/TradingPage';
import DashboardPage from '../pages/DashboardPage';
import TradeHistoryPage from '../pages/TradeHistoryPage';
import NotFoundPage from '../pages/NotFoundPage';

// Authentication Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';

function AppRoutes() {
  return (
    <Routes>
      {/* Main Application Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<TradingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/history" element={<TradeHistoryPage />} />
      </Route>

      {/* Authentication Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Redirects */}
      <Route path="/home" element={<Navigate to="/" replace />} />

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
