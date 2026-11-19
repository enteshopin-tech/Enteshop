/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { BottomTabBar } from './components/layout/BottomTabBar';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { BusinessProfilePage } from './pages/BusinessProfilePage';
import { SavedPage } from './pages/SavedPage';
import { OwnerDashboardPage } from './pages/dashboard/OwnerDashboardPage';
import { BusinessRegistrationPage } from './pages/BusinessRegistrationPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { OwnerLoginPage } from './pages/auth/OwnerLoginPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { CustomerOrdersPage } from './pages/customer/CustomerOrdersPage';
import { EnquiryModal } from './components/modals/EnquiryModal';
import { ReviewModal } from './components/modals/ReviewModal';
import { ProductDetailModal } from './components/modals/ProductDetailModal';
import { AuthModal } from './components/modals/AuthModal';
import { ToastContainer } from './components/common/ToastContainer';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppLayout: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-plum-100 selection:text-plum-900">
      {!isAdminRoute && <Header />}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/business/:id" element={<BusinessProfilePage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/customer/dashboard" element={<CustomerOrdersPage />} />
          <Route path="/customer/orders" element={<CustomerOrdersPage />} />
          <Route path="/dashboard" element={<OwnerDashboardPage />} />
          <Route path="/register-business" element={<BusinessRegistrationPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/owner/login" element={<OwnerLoginPage />} />
          <Route path="/partner/login" element={<OwnerLoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <BottomTabBar />}

      {/* Interactive Global Modals */}
      <EnquiryModal />
      <ReviewModal />
      <ProductDetailModal />
      <AuthModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTop />
        <AppLayout />
      </AppProvider>
    </BrowserRouter>
  );
}
