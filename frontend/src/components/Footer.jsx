import React from 'react';
import { Pizza } from 'lucide-react';

export const Footer = () => {
  return (
    <footer style={{
      background: '#07090e',
      borderTop: '1px solid rgba(255, 255, 255, 0.05)',
      padding: '2rem 1.5rem',
      marginTop: 'auto',
      color: '#64748b',
      fontSize: '0.85rem',
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Pizza size={18} color="#e63946" />
          <span style={{ color: 'white', fontWeight: 600 }}>PizzaSlice Platform</span>
          <span>© 2026. All rights reserved.</span>
        </div>
        <div>
          <span>Production-grade MERN Stack Pizza Ordering & Inventory System</span>
        </div>
      </div>
    </footer>
  );
};
