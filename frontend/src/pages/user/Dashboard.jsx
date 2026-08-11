import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import { PizzaCard } from '../../components/PizzaCard';
import { StatusBadge } from '../../components/StatusBadge';
import { Sparkles, Pizza, ArrowRight, Clock, ChefHat } from 'lucide-react';

export const UserDashboard = ({ onAddToCart }) => {
  const [pizzas, setPizzas] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const { isAuthenticated, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const pizzaRes = await API.get('/pizzas');
        setPizzas(pizzaRes.data);

        if (isAuthenticated) {
          const orderRes = await API.get('/orders/my-orders');
          setRecentOrders(orderRes.data.slice(0, 3));
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

  const handleSelectPizza = (pizza) => {
    onAddToCart({
      isCustom: false,
      pizzaName: pizza.name,
      base: pizza.base,
      sauce: pizza.sauce,
      cheese: pizza.cheese,
      vegetables: pizza.vegetables,
      price: pizza.price,
      quantity: 1,
      image: pizza.image,
    });
    navigate('/summary');
  };

  return (
    <div>
      {/* Hero Banner */}
      <div className="glass-card" style={{
        padding: '3rem 2.5rem',
        marginBottom: '2.5rem',
        background: 'linear-gradient(135deg, rgba(22, 26, 36, 0.9) 0%, rgba(230, 57, 70, 0.15) 100%)',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid rgba(230, 57, 70, 0.25)',
      }}>
        <div style={{ maxWidth: '650px', position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(247, 127, 0, 0.15)',
            color: '#f77f00',
            border: '1px solid rgba(247, 127, 0, 0.3)',
            padding: '0.3rem 0.8rem',
            borderRadius: '9999px',
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: '1rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}>
            <Sparkles size={14} /> Artisan Custom Pizza Crafting
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white', lineHeight: 1.2, marginBottom: '1rem' }}>
            Build Your Perfect Gourmet Pizza, <span style={{ color: '#e63946' }}>Step-by-Step</span>
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1.05rem', marginBottom: '2rem' }}>
            Choose from 5 artisan bases, 5 rich sauces, premium imported cheeses, and fresh farm vegetables with live pricing & real-time tracking.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            <Link to="/builder" className="btn-primary" style={{ padding: '0.85rem 1.75rem', fontSize: '1rem' }}>
              <Pizza size={20} /> Open Custom Builder Flow <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Orders Bar if logged in */}
      {isAuthenticated && recentOrders.length > 0 && (
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={18} color="#e63946" /> Active & Recent Orders
            </h3>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Real-time status updates enabled</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {recentOrders.map((order) => (
              <div key={order._id} style={{
                background: 'rgba(15, 23, 42, 0.6)',
                padding: '1rem',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Order #{order._id.substring(order._id.length - 6)}</div>
                  <div style={{ fontWeight: 700, color: 'white', marginTop: '0.2rem' }}>₹{order.totalAmount} • {order.items.length} item(s)</div>
                  <div style={{ marginTop: '0.4rem' }}>
                    <StatusBadge status={order.status} />
                  </div>
                </div>

                <Link to={`/track/${order._id}`} className="btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
                  Track Order
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Preset Varieties */}
      <div>
        <div style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white' }}>
            Signature Pizza Varieties
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
            Handcrafted chef specials ready to order in 1 click
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
            Loading gourmet options...
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
            gap: '1.5rem',
          }}>
            {pizzas.map((pizza) => (
              <PizzaCard key={pizza._id} pizza={pizza} onSelect={handleSelectPizza} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
