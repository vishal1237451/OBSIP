import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

import { UserDashboard } from './pages/user/Dashboard';
import { PizzaBuilder } from './pages/user/PizzaBuilder';
import { OrderSummary } from './pages/user/OrderSummary';
import { OrderTracker } from './pages/user/OrderTracker';
import { UserLogin } from './pages/user/Login';
import { UserRegister } from './pages/user/Register';
import { VerifyEmail } from './pages/user/VerifyEmail';
import { ForgotPassword } from './pages/user/ForgotPassword';
import { ResetPassword } from './pages/user/ResetPassword';

import { AdminLogin } from './pages/admin/Login';
import { InventoryDashboard } from './pages/admin/InventoryDashboard';
import { OrderManagement } from './pages/admin/OrderManagement';

import './styles/global.css';

export function App() {
  const [cartItems, setCartItems] = useState([]);

  const handleAddToCart = (item) => {
    setCartItems((prev) => [...prev, item]);
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="app-container">
            <Navbar cartCount={cartItems.length} />
            <main className="main-content">
              <Routes>
                {/* User Side Routes */}
                <Route path="/" element={<UserDashboard onAddToCart={handleAddToCart} />} />
                <Route path="/login" element={<UserLogin />} />
                <Route path="/register" element={<UserRegister />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                <Route path="/builder" element={<PizzaBuilder onAddToCart={handleAddToCart} />} />
                <Route
                  path="/summary"
                  element={
                    <ProtectedRoute>
                      <OrderSummary cartItems={cartItems} onClearCart={handleClearCart} />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/track/:id"
                  element={
                    <ProtectedRoute>
                      <OrderTracker />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Side Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                  path="/admin/inventory"
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <InventoryDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <ProtectedRoute adminOnly={true}>
                      <OrderManagement />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
