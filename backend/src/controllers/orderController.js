const crypto = require('crypto');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const { razorpayInstance, key_id, key_secret } = require('../config/razorpay');
const { checkLowStockAndNotify } = require('../jobs/stockCheckCron');
const { emitOrderStatusUpdate, emitNewOrderToAdmin } = require('../sockets/orderSocket');

// Helper to decrement ingredient inventory after successful order
const decrementInventoryForOrder = async (items) => {
  for (const item of items) {
    const ingredientsToDecrement = [];

    if (item.base) ingredientsToDecrement.push({ name: item.base, qty: item.quantity || 1 });
    if (item.sauce) ingredientsToDecrement.push({ name: item.sauce, qty: item.quantity || 1 });
    if (item.cheese) ingredientsToDecrement.push({ name: item.cheese, qty: item.quantity || 1 });

    if (item.vegetables && Array.isArray(item.vegetables)) {
      item.vegetables.forEach((veg) => {
        ingredientsToDecrement.push({ name: veg, qty: item.quantity || 1 });
      });
    }

    for (const ing of ingredientsToDecrement) {
      await Inventory.findOneAndUpdate(
        { name: ing.name },
        { $inc: { stock: -ing.qty } },
        { new: true }
      );
    }
  }

  // Trigger low stock evaluation asynchronously
  setTimeout(() => {
    checkLowStockAndNotify();
  }, 1000);
};

// Create Razorpay Order
const createRazorpayOrder = async (req, res, next) => {
  try {
    const { items, deliveryAddress } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order items are required.' });
    }

    // Check stock availability
    for (const item of items) {
      const requiredItems = [item.base, item.sauce, item.cheese, ...(item.vegetables || [])].filter(Boolean);
      for (const reqItemName of requiredItems) {
        const invItem = await Inventory.findOne({ name: reqItemName });
        if (invItem && invItem.stock < (item.quantity || 1)) {
          return res.status(400).json({
            message: `Out of stock: ${reqItemName} only has ${invItem.stock} unit(s) remaining.`,
          });
        }
      }
    }

    // Calculate total price
    let subtotal = 0;
    items.forEach((item) => {
      subtotal += Number(item.price) * (item.quantity || 1);
    });
    const tax = Math.round(subtotal * 0.05); // 5% tax
    const deliveryFee = subtotal > 500 ? 0 : 40;
    const totalAmount = subtotal + tax + deliveryFee;

    // Create Razorpay Order
    let razorpayOrderId = 'order_mock_' + Date.now() + '_' + Math.floor(Math.random() * 1000);

    if (razorpayInstance) {
      try {
        const options = {
          amount: totalAmount * 100, // amount in paise
          currency: 'INR',
          receipt: 'rcpt_' + Date.now(),
        };
        const order = await razorpayInstance.orders.create(options);
        razorpayOrderId = order.id;
      } catch (rzpErr) {
        console.warn(`[Razorpay] Fallback test ID generated due to Razorpay API response: ${rzpErr.message}`);
      }
    }

    // Save pending order in DB
    const newOrder = await Order.create({
      user: req.user._id,
      userEmail: req.user.email,
      items,
      totalAmount,
      deliveryAddress: deliveryAddress || { street: 'Main St', city: 'City', pincode: '110001', phone: '9876543210' },
      paymentStatus: 'pending',
      razorpayOrderId,
      status: 'Order Received',
    });

    return res.status(201).json({
      order: newOrder,
      razorpayKeyId: key_id,
      razorpayOrderId,
      amount: totalAmount * 100,
      currency: 'INR',
    });
  } catch (error) {
    next(error);
  }
};

// Verify Payment & Decrement Stock
const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order record not found.' });
    }

    // Signature verification for test mode
    let isValidSignature = true;

    if (razorpay_signature && razorpay_order_id && razorpay_payment_id && key_secret) {
      const generated_signature = crypto
        .createHmac('sha256', key_secret)
        .update(razorpay_order_id + '|' + razorpay_payment_id)
        .digest('hex');

      isValidSignature = generated_signature === razorpay_signature;
    }

    if (!isValidSignature) {
      order.paymentStatus = 'failed';
      await order.save();
      return res.status(400).json({ message: 'Payment signature verification failed.' });
    }

    // Update order status to paid
    order.paymentStatus = 'paid';
    order.razorpayPaymentId = razorpay_payment_id || 'pay_mock_' + Date.now();
    order.status = 'Order Received';
    await order.save();

    // Automatically decrement inventory stock
    await decrementInventoryForOrder(order.items);

    // Broadcast new order to Admin via Socket.IO
    emitNewOrderToAdmin(order);

    return res.status(200).json({
      message: 'Payment verified successfully and order placed!',
      order,
    });
  } catch (error) {
    next(error);
  }
};

// Get orders for current user
const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

// Get single order by ID
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    return res.status(200).json(order);
  } catch (error) {
    next(error);
  }
};

// Get all orders (Admin Panel)
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    next(error);
  }
};

// Update Order Status (Admin Panel) -> Real-time status update to user dashboard
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status stage provided.' });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    order.status = status;
    await order.save();

    // Real-time notification over WebSockets
    emitOrderStatusUpdate(order._id.toString(), status, order);

    return res.status(200).json({
      message: `Order status updated to "${status}"`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
