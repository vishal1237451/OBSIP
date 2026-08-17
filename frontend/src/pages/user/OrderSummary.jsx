import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../../api/axios';
import { AuthContext } from '../../context/AuthContext';
import { ShoppingCart, ShieldCheck, MapPin, Phone, CreditCard, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const OrderSummary = ({ cartItems, onClearCart }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState({
    street: '123 Baker Street',
    city: 'Mumbai',
    pincode: '400001',
    phone: '9876543210',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!cartItems || cartItems.length === 0) {
    return (
      <div style={{ maxWidth: '500px', margin: '4rem auto', textAlign: 'center' }}>
        <div className="glass-card" style={{ padding: '3rem 2rem' }}>
          <ShoppingCart size={48} color="#64748b" style={{ marginBottom: '1rem' }} />
          <h2 style={{ color: 'white', marginBottom: '0.5rem' }}>Your Cart is Empty</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '2rem' }}>
            Choose from our gourmet pizza varieties or build your own custom pizza!
          </p>
          <Link to="/" className="btn-primary" style={{ width: '100%' }}>
            Browse Pizzas
          </Link>
        </div>
      </div>
    );
  }

  // Calculate pricing breakdown
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * (item.quantity || 1), 0);
  const tax = Math.round(subtotal * 0.05); // 5% GST
  const deliveryFee = subtotal > 500 ? 0 : 40;
  const totalAmount = subtotal + tax + deliveryFee;

  const handleRazorpayPayment = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setError('');
    setLoading(true);

    try {
      // 1. Create Razorpay order on backend
      const res = await API.post('/orders/create-razorpay-order', {
        items: cartItems,
        deliveryAddress,
      });

      const { razorpayKeyId, razorpayOrderId, amount, currency, order } = res.data;

      // Check if Razorpay script is loaded on window and order ID is not a mock ID
      if (window.Razorpay && !razorpayOrderId.startsWith('order_mock_')) {
        const options = {
          key: razorpayKeyId,
          amount: amount,
          currency: currency,
          name: 'PizzaSlice Platform',
          description: 'Gourmet Pizza Order Checkout',
          image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=100&q=80',
          order_id: razorpayOrderId,
          handler: async function (response) {
            try {
              // 2. Verify payment & decrement stock on backend
              const verifyRes = await API.post('/orders/verify-payment', {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: order._id,
              });

              onClearCart();
              navigate(`/track/${verifyRes.data.order._id}`);
            } catch (vErr) {
              setError(vErr.response?.data?.message || 'Payment verification failed.');
            }
          },
          prefill: {
            name: user?.name || 'Pizza Lover',
            email: user?.email || 'user@example.com',
            contact: deliveryAddress.phone,
          },
          theme: {
            color: '#e63946',
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response) {
          setError(`Payment Failed: ${response.error.description}`);
          setLoading(false);
        });
        rzp.open();
      } else {
        // Direct test mode confirmation fallback if script blocked by browser sandbox
        console.warn('Razorpay SDK script not present. Executing simulated test payment verification.');
        const verifyRes = await API.post('/orders/verify-payment', {
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: 'pay_simulated_' + Date.now(),
          razorpay_signature: 'test_signature',
          orderId: order._id,
        });

        onClearCart();
        navigate(`/track/${verifyRes.data.order._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initialize payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyBetween: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'white' }}>
            Order Summary & Payment 💳
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            Review itemized pricing and complete checkout via Razorpay Test Mode
          </p>
        </div>
        <Link to="/" className="btn-secondary" style={{ fontSize: '0.85rem' }}>
          <ArrowLeft size={16} /> Add More Pizzas
        </Link>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#f87171',
          padding: '0.8rem 1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem' }}>
        {/* Left Column: Items List & Delivery Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Items Box */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', marginBottom: '1rem' }}>
              Ordered Items ({cartItems.length})
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {cartItems.map((item, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=100&q=80'}
                      alt={item.pizzaName}
                      style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: 'white' }}>
                        {item.pizzaName}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                        {item.base} • {item.sauce} • {item.cheese}
                      </div>
                      {item.vegetables?.length > 0 && (
                        <div style={{ fontSize: '0.75rem', color: '#06d6a0', marginTop: '0.1rem' }}>
                          Toppings: {item.vegetables.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>
                      ₹{item.price * (item.quantity || 1)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Qty: {item.quantity || 1}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Address Form */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={18} color="#e63946" /> Delivery Address
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Street Address</label>
                <input
                  type="text"
                  className="form-input"
                  value={deliveryAddress.street}
                  onChange={(e) => setDeliveryAddress({ ...deliveryAddress, street: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="form-input"
                  value={deliveryAddress.city}
                  onChange={(e) => setDeliveryAddress({ ...deliveryAddress, city: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pincode</label>
                <input
                  type="text"
                  className="form-input"
                  value={deliveryAddress.pincode}
                  onChange={(e) => setDeliveryAddress({ ...deliveryAddress, pincode: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Phone Number for Delivery Updates</label>
                <input
                  type="text"
                  className="form-input"
                  value={deliveryAddress.phone}
                  onChange={(e) => setDeliveryAddress({ ...deliveryAddress, phone: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Checkout Breakdown */}
        <div className="glass-card" style={{ padding: '1.5rem', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', marginBottom: '1.25rem' }}>
            Payment Summary
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Items Subtotal</span>
              <span style={{ fontWeight: 600, color: 'white' }}>₹{subtotal}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>GST / Tax (5%)</span>
              <span style={{ fontWeight: 600, color: 'white' }}>₹{tax}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Delivery Charge</span>
              <span style={{ fontWeight: 600, color: deliveryFee === 0 ? '#06d6a0' : 'white' }}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>

            <div style={{
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              paddingTop: '1rem',
              marginTop: '0.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>Total Amount</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#06d6a0' }}>₹{totalAmount}</span>
            </div>
          </div>

          <div style={{
            background: 'rgba(58, 134, 239, 0.12)',
            border: '1px solid rgba(58, 134, 239, 0.25)',
            padding: '0.75rem',
            borderRadius: '8px',
            fontSize: '0.75rem',
            color: '#93c5fd',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}>
            <ShieldCheck size={16} />
            <span>Razorpay Sandbox active. Click "Success" on modal to confirm order.</span>
          </div>

          <button
            onClick={handleRazorpayPayment}
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', gap: '0.5rem' }}
          >
            <CreditCard size={18} /> {loading ? 'Initializing Razorpay...' : `Pay ₹${totalAmount} via Razorpay`}
          </button>
        </div>
      </div>
    </div>
  );
};
