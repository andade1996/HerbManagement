import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import RequireAuth from '../components/RequireAuth';
import DashboardPage from './Dashboard';
import LoginPage from './Login';
import MedicinesPage from './Medicines';
import QuotationPage from './Quotation';

/** 后台页面路由：登录页 + 受保护的布局页 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/quotation" element={<QuotationPage />} />
          <Route path="/medicines" element={<MedicinesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
