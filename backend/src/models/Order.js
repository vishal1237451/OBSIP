const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  isCustom: {
    type: Boolean,
    default: false,
  },
  pizzaName: {
    type: String,
    required: true,
  },
  base: String,
  sauce: String,
  cheese: String,
  vegetables: [String],
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    default: 1,
  },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    deliveryAddress: {
      street: String,
      city: String,
      pincode: String,
      phone: String,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    razorpayOrderId: {
      type: String,
    },
    razorpayPaymentId: {
      type: String,
    },
    status: {
      type: String,
      enum: ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'],
      default: 'Order Received',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
