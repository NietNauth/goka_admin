import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

// Pages
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import RoomManagement from './pages/RoomManagement.jsx';
import BookingManagement from './pages/BookingManagement.jsx';
import UserManagement from './pages/UserManagement.jsx';
import PaymentManagement from './pages/PaymentManagement.jsx';
import ReviewManagement from './pages/ReviewManagement.jsx';
import CouponManagement from './pages/CouponManagement.jsx';
import NotFound from './pages/NotFound.jsx';

// Toastify Styles
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Auth Endpoint */}
          <Route path="/login" element={<Login />} />

          {/* Secure Protected Admin Panel */}
          <Route element={<ProtectedRoute allowedRoles={['admin', 'staff']} />}>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/rooms" element={<RoomManagement />} />
              <Route path="/bookings" element={<BookingManagement />} />
              
              {/* Admin-only Access Control */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/users" element={<UserManagement />} />
                <Route path="/payments" element={<PaymentManagement />} />
              </Route>
              
              <Route path="/reviews" element={<ReviewManagement />} />
              <Route path="/coupons" element={<CouponManagement />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>

          {/* Redirect all unmatched routes to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        
        {/* Toast alerts notifier */}
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
