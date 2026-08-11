const express = require('express');
const router = express.Router();
const {
  createRazorpayOrder,
  verifyPayment,
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protectUser } = require('../middleware/auth');
const { protectAdmin } = require('../middleware/adminAuth');

// User Order routes
router.post('/create-razorpay-order', protectUser, createRazorpayOrder);
router.post('/verify-payment', protectUser, verifyPayment);
router.get('/my-orders', protectUser, getUserOrders);
router.get('/detail/:id', protectUser, getOrderById);

// Admin Order management routes
router.get('/admin/all', protectAdmin, getAllOrders);
router.put('/admin/status/:id', protectAdmin, updateOrderStatus);

module.exports = router;
