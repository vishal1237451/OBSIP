import React from 'react';
import { Plus, Check } from 'lucide-react';

export const PizzaCard = ({ pizza, onSelect }) => {
  return (
    <div className="glass-card" style={{
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    }}>
      <div style={{ position: 'relative', height: '180px', overflow: 'hidden' }}>
        <img
          src={pizza.image}
          alt={pizza.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.3s ease',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1.00)')}
        />
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(8px)',
          padding: '0.3rem 0.75rem',
          borderRadius: '9999px',
          fontWeight: 700,
          color: '#06d6a0',
          fontSize: '0.9rem',
          border: '1px solid rgba(6, 214, 160, 0.3)',
        }}>
          ₹{pizza.price}
        </div>
      </div>

      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white', marginBottom: '0.4rem' }}>
          {pizza.name}
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1rem', flex: 1 }}>
          {pizza.description}
        </p>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.35rem',
          marginBottom: '1.25rem',
        }}>
          <span style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.06)', padding: '0.2rem 0.5rem', borderRadius: '4px', color: '#cbd5e1' }}>
            Base: {pizza.base}
          </span>
          <span style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.06)', padding: '0.2rem 0.5rem', borderRadius: '4px', color: '#cbd5e1' }}>
            Sauce: {pizza.sauce}
          </span>
          <span style={{ fontSize: '0.7rem', background: 'rgba(255,255,255,0.06)', padding: '0.2rem 0.5rem', borderRadius: '4px', color: '#cbd5e1' }}>
            Cheese: {pizza.cheese}
          </span>
        </div>

        <button
          onClick={() => onSelect(pizza)}
          className="btn-primary"
          style={{ width: '100%', padding: '0.65rem' }}
        >
          <Plus size={16} /> Select & Order
        </button>
      </div>
    </div>
  );
};
