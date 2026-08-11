import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Pizza, ShoppingBag, ShieldAlert, LogOut, User, Sparkles, ChefHat } from 'lucide-react';

export const Navbar = ({ cartCount = 0 }) => {
  const { user, isAdmin, isAuthenticated, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'rgba(15, 17, 23, 0.95)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '0.85rem 1.5rem',
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #e63946, #d90429)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(230, 57, 70, 0.4)',
          }}>
            <Pizza color="white" size={24} />
          </div>
          <div>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', letterSpacing: '-0.5px' }}>
              Pizza<span style={{ color: '#e63946' }}>Slice</span>
            </span>
            <div style={{ fontSize: '0.65rem', color: '#94a3b8', textTransform: 'uppercase', tracking: '1px', fontWeight: 600 }}>
              Gourmet Artisan Pizzeria
            </div>
          </div>
        </Link>

        {/* Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          {isAdmin ? (
            <>
              <Link to="/admin/inventory" className="btn-secondary" style={{ fontSize: '0.9rem', gap: '0.4rem' }}>
                <ChefHat size={16} /> Inventory Stock
              </Link>
              <Link to="/admin/orders" className="btn-primary" style={{ fontSize: '0.9rem', gap: '0.4rem' }}>
                <ShieldAlert size={16} /> Orders Manager
              </Link>
            </>
          ) : (
            <>
              <Link to="/builder" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: '#f77f00',
                fontWeight: 600,
                fontSize: '0.9rem',
                padding: '0.5rem 0.9rem',
                borderRadius: '8px',
                background: 'rgba(247, 127, 0, 0.1)',
                border: '1px solid rgba(247, 127, 0, 0.2)',
              }}>
                <Sparkles size={16} /> Custom Pizza Builder
              </Link>

              {isAuthenticated && (
                <Link to="/summary" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: 'white',
                  fontWeight: 500,
                  fontSize: '0.9rem',
                  position: 'relative',
                }}>
                  <ShoppingBag size={20} />
                  {cartCount > 0 && (
                    <span style={{
                      background: '#e63946',
                      color: 'white',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      borderRadius: '50%',
                      width: '18px',
                      height: '18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}
            </>
          )}

          {/* User Account / Login */}
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '0.5rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'rgba(255, 255, 255, 0.05)',
                padding: '0.4rem 0.8rem',
                borderRadius: '9999px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}>
                <User size={16} color="#94a3b8" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name || (isAdmin ? 'Admin' : 'User')}</span>
              </div>
              <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}>
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn-secondary" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                User Login
              </Link>
              <Link to="/admin/login" className="btn-outline" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                Admin Portal
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
