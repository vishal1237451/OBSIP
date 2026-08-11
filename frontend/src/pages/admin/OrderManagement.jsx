import React, { useState, useEffect, useContext } from 'react';
import API from '../../api/axios';
import { SocketContext } from '../../context/SocketContext';
import { StatusBadge } from '../../components/StatusBadge';
import { ShieldAlert, RefreshCw, Radio, Filter, ChevronRight } from 'lucide-react';

export const OrderManagement = () => {
  const { socket } = useContext(SocketContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get('/orders/admin/all');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch incoming orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Join admin room & listen for real-time order creation or updates over Socket.IO
  useEffect(() => {
    if (socket) {
      socket.emit('join_admin');

      const handleNewOrder = (newOrder) => {
        console.log('⚡ Admin received new order via Socket.IO:', newOrder);
        setOrders((prev) => [newOrder, ...prev]);
      };

      const handleOrderUpdate = (data) => {
        setOrders((prev) =>
          prev.map((ord) => (ord._id === data.orderId ? { ...ord, status: data.status } : ord))
        );
      };

      socket.on('new_order_received', handleNewOrder);
      socket.on('admin_order_updated', handleOrderUpdate);

      return () => {
        socket.off('new_order_received', handleNewOrder);
        socket.off('admin_order_updated', handleOrderUpdate);
      };
    }
  }, [socket]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await API.put(`/orders/admin/status/${orderId}`, { status: newStatus });
      setOrders((prev) =>
        prev.map((ord) => (ord._id === orderId ? { ...ord, status: newStatus } : ord))
      );
    } catch (err) {
      alert('Failed to update status: ' + (err.response?.data?.message || err.message));
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = statusFilter === 'ALL'
    ? orders
    : orders.filter((o) => o.status === statusFilter);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'white' }}>
              Order Management Panel
            </h1>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              background: 'rgba(6, 214, 160, 0.15)',
              color: '#06d6a0',
              padding: '0.25rem 0.75rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}>
              <Radio size={14} className="pulse" /> Socket.IO Connected
            </div>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            View all customer orders and trigger instant status changes for live user tracking
          </p>
        </div>

        <button onClick={fetchOrders} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
          <RefreshCw size={16} /> Refresh Orders
        </button>
      </div>

      {/* Filter Bar */}
      <div className="glass-card" style={{ padding: '1rem 1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.9rem', fontWeight: 600 }}>
          <Filter size={16} /> Filter Status:
        </div>

        {['ALL', 'Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={statusFilter === st ? 'btn-primary' : 'btn-secondary'}
            style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
          Fetching customer order log...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
          No orders match the selected filter.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {filteredOrders.map((order) => (
            <div key={order._id} className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white' }}>Order #{order._id}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.3rem' }}>
                    Customer: <span style={{ color: 'white', fontWeight: 600 }}>{order.user?.name || order.userEmail}</span> ({order.userEmail})
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.1rem' }}>
                    Placed on: {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>

                {/* Status Change Selector Control */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(15, 23, 42, 0.8)', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <span style={{ fontSize: '0.8rem', color: '#f77f00', fontWeight: 700 }}>Update Status:</span>
                  <select
                    value={order.status}
                    disabled={updatingId === order._id}
                    onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                    className="form-input"
                    style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem', background: '#1e293b' }}
                  >
                    <option value="Order Received">1. Order Received</option>
                    <option value="In Kitchen">2. In Kitchen</option>
                    <option value="Sent to Delivery">3. Sent to Delivery</option>
                    <option value="Delivered">4. Delivered</option>
                  </select>
                </div>
              </div>

              {/* Order Items Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: '1.5rem' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.5rem' }}>Itemized Specifications:</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {order.items.map((item, idx) => (
                      <div key={idx} style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '0.6rem 0.8rem', borderRadius: '6px', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                          <span style={{ fontWeight: 700, color: 'white' }}>{item.pizzaName}</span>
                          <span style={{ color: '#94a3b8', marginLeft: '0.5rem' }}>({item.base} / {item.sauce} / {item.cheese})</span>
                          {item.vegetables?.length > 0 && (
                            <div style={{ fontSize: '0.75rem', color: '#06d6a0' }}>Veggies: {item.vegetables.join(', ')}</div>
                          )}
                        </div>
                        <span style={{ color: 'white', fontWeight: 700 }}>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '0.85rem', borderRadius: '8px', fontSize: '0.85rem', color: '#cbd5e1' }}>
                  <div style={{ fontWeight: 700, color: 'white', marginBottom: '0.4rem' }}>Delivery Address:</div>
                  <div>{order.deliveryAddress?.street || 'N/A'}</div>
                  <div>{order.deliveryAddress?.city} - {order.deliveryAddress?.pincode}</div>
                  <div style={{ color: '#94a3b8', marginTop: '0.4rem' }}>📞 {order.deliveryAddress?.phone}</div>

                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', marginTop: '0.75rem', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Total Paid:</span>
                    <span style={{ color: '#06d6a0', fontWeight: 800, fontSize: '1.1rem' }}>₹{order.totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
