import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', color: '#94a3b8' }}>
        Loading session...
      </div>
    );
  }

  if (adminOnly) {
    if (!isAuthenticated || !isAdmin) {
      return <Navigate to="/admin/login" replace />;
    }
  } else {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};
