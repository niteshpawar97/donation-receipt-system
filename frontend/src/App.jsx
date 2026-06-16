import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NewReceipt from './pages/NewReceipt';
import ReceiptView from './pages/ReceiptView';
import Reports from './pages/Reports';
import Donors from './pages/Donors';
import Users from './pages/Users';

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

// Admin-only routes (Operators are redirected to the dashboard).
function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return user.role === 'admin' ? children : <Navigate to="/" replace />;
}

function Shell({ children }) {
  return (
    <>
      <Navbar />
      <div className="container py-4">{children}</div>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Protected><Shell><Dashboard /></Shell></Protected>} />
          <Route path="/new" element={<Protected><Shell><NewReceipt /></Shell></Protected>} />
          <Route path="/receipt/:id" element={<Protected><Shell><ReceiptView /></Shell></Protected>} />
          <Route path="/donors" element={<Protected><Shell><Donors /></Shell></Protected>} />
          <Route path="/reports" element={<Protected><Shell><Reports /></Shell></Protected>} />
          <Route path="/users" element={<AdminRoute><Shell><Users /></Shell></AdminRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
