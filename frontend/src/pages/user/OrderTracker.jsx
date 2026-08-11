import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../api/axios';
import { SocketContext } from '../../context/SocketContext';
import { StatusBadge } from '../../components/StatusBadge';
import { Clock, ChefHat, Truck, CheckCircle2, PackageCheck, MapPin, ArrowLeft, Radio } from 'lucide-react';

export const OrderTracker = () => {
  const { id } = useParams();
  const { socket } = useContext(SocketContext);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [livePulse, setLivePulse] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await API.get(`/orders/detail/${id}`);
        setOrder(res.data);
      } catch (err) {
        setError('Could not locate order details.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  // Subscribe to Socket.IO real-time updates for this specific order ID
  useEffect(() => {
    if (socket && id) {
      socket.emit('join_order', id);

      const handleStatusChange = (data) => {
        if (data.orderId === id) {
          console.log('⚡ Real-time Order Status Received via Socket.IO:', data.status);
          setOrder((prev) => (prev ? { ...prev, status: data.status } : prev));
          setLivePulse(true);
          setTimeout(() => setLivePulse(false), 2000);
        }
      };

      socket.on('order_status_changed', handleStatusChange);

      return () => {
        socket.off('order_status_changed', handleStatusChange);
      };
    }
  }, [socket, id]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: '#94a3b8' }}>
        Retrieving order status...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={{ maxWidth: '500px', margin: '4rem auto', textAlign: 'center' }}>
        <div className="glass-card" style={{ padding: '3rem 2rem' }}>
          <h2 style={{ color: '#ef4444', marginBottom: '0.5rem' }}>Order Not Found</h2>
          <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>{error}</p>
          <Link to="/" className="btn-primary" style={{ width: '100%' }}>
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Stages array for progress timeline
  const stages = [
    { key: 'Order Received', label: 'Order Received', icon: Clock, desc: 'Your order is confirmed & sent to kitchen' },
    { key: 'In Kitchen', label: 'In Kitchen', icon: ChefHat, desc: 'Chef is baking your custom pizza in oven' },
    { key: 'Sent to Delivery', label: 'Sent to Delivery', icon: Truck, desc: 'Out for delivery to your address' },
    { key: 'Delivered', label: 'Delivered', icon: CheckCircle2, desc: 'Order successfully delivered! Enjoy 🍕' },
  ];

  const currentStageIndex = stages.findIndex((s) => s.key === order.status);

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'white' }}>
              Real-Time Order Tracking
            </h1>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              background: livePulse ? 'rgba(6, 214, 160, 0.25)' : 'rgba(247, 127, 0, 0.15)',
              color: livePulse ? '#06d6a0' : '#f77f00',
              padding: '0.2rem 0.6rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              transition: 'all 0.3s ease',
            }}>
              <Radio size={14} className="pulse" /> WebSockets Live
            </div>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            Order ID: <span style={{ color: 'white', fontWeight: 600 }}>#{order._id}</span>
          </p>
        </div>

        <Link to="/" className="btn-secondary" style={{ fontSize: '0.85rem' }}>
          <ArrowLeft size={16} /> Back to Menu
        </Link>
      </div>

      {/* Main Status Visualizer Card */}
      <div className="glass-card" style={{ padding: '2.5rem 2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Current Stage</span>
            <div style={{ marginTop: '0.3rem' }}>
              <StatusBadge status={order.status} />
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Payment Status</span>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#06d6a0', marginTop: '0.2rem' }}>
              PAID (Razorpay Test Mode)
            </div>
          </div>
        </div>

        {/* Timeline Visual Progress */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative' }}>
          {stages.map((stage, idx) => {
            const isDone = idx <= currentStageIndex;
            const isCurrent = idx === currentStageIndex;
            const Icon = stage.icon;

            return (
              <div key={idx} style={{
                display: 'flex',
                gap: '1.5rem',
                alignItems: 'flex-start',
                position: 'relative',
              }}>
                {/* Vertical line connecting nodes */}
                {idx < stages.length - 1 && (
                  <div style={{
                    position: 'absolute',
                    left: '23px',
                    top: '48px',
                    bottom: '-20px',
                    width: '3px',
                    background: idx < currentStageIndex ? '#06d6a0' : 'rgba(255,255,255,0.08)',
                    zIndex: 0,
                  }} />
                )}

                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: isCurrent
                    ? 'linear-gradient(135deg, #e63946, #f77f00)'
                    : isDone
                    ? 'rgba(6, 214, 160, 0.2)'
                    : 'rgba(15, 23, 42, 0.8)',
                  color: isDone ? '#06d6a0' : isCurrent ? 'white' : '#64748b',
                  border: isCurrent ? '3px solid rgba(230, 57, 70, 0.4)' : isDone ? '1px solid #06d6a0' : '1px solid rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1,
                  boxShadow: isCurrent ? '0 0 20px rgba(230, 57, 70, 0.5)' : 'none',
                }}>
                  <Icon size={24} />
                </div>

                <div style={{ flex: 1, paddingTop: '0.4rem' }}>
                  <div style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: isDone ? 'white' : '#64748b',
                  }}>
                    {stage.label}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: isDone ? '#94a3b8' : '#475569', marginTop: '0.1rem' }}>
                    {stage.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Item Breakdown */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', marginBottom: '1rem' }}>
          Order Items Breakdown
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {order.items.map((item, idx) => (
            <div key={idx} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              background: 'rgba(15, 23, 42, 0.5)',
            }}>
              <div>
                <span style={{ fontWeight: 700, color: 'white' }}>{item.pizzaName}</span>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  {item.base} • {item.sauce} • {item.cheese}
                  {item.vegetables?.length > 0 && ` • Veggies: ${item.vegetables.join(', ')}`}
                </div>
              </div>

              <div style={{ fontWeight: 700, color: '#06d6a0' }}>
                ₹{item.price * item.quantity}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
