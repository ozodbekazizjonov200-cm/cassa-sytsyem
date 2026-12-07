import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Notification from './components/Notification';
import LoginPage from './pages/LoginPage';
import CashierPage from './pages/CashierPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import InventoryPage from './pages/InventoryPage';
import CategoriesPage from './pages/CategoriesPage';
import CustomersPage from './pages/CustomersPage';
import ReportsPage from './pages/ReportsPage';
import StaffPage from './pages/StaffPage';
import SettingsPage from './pages/SettingsPage';
import KioskPage from './pages/KioskPage';

const PAGE_TITLE_KEYS = {
  '/': 'cashier',
  '/kiosk': 'kioskMode',
  '/dashboard': 'dashboard',
  '/products': 'products',
  '/inventory': 'inventory',
  '/categories': 'categories',
  '/customers': 'customers',
  '/reports': 'reports',
  '/staff': 'staff',
  '/settings': 'settings',
};

function PageTitle() {
  const location = useLocation();
  const key = PAGE_TITLE_KEYS[location.pathname] || 'posSystem';
  return <TopBar titleKey={key} fallbackTitle="POS System" />;
}

function AppLayout() {
  const { currentUser, notification } = useApp();
  const location = useLocation();

  if (!currentUser) return <LoginPage />;

  // Fullscreen Kiosk Mode for Self-Service Terminal (Kiosk Apparati)
  if (location.pathname === '/kiosk') {
    return (
      <div className="h-screen w-screen overflow-hidden bg-gray-100 flex flex-col">
        <KioskPage />
        <Notification notification={notification} />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <PageTitle />
        <main className="flex-1 min-h-0 overflow-hidden relative">
          <Routes>
            <Route path="/" element={<CashierPage />} />
            <Route path="/kiosk" element={<KioskPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/products" element={<Navigate to="/inventory" replace />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/staff" element={<StaffPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <Notification notification={notification} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AppProvider>
  );
}
