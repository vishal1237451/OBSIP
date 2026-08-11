const Razorpay = require('razorpay');

const key_id = process.env.RAZORPAY_KEY_ID || 'rzp_test_pizza_key_12345';
const key_secret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_secret_67890';

let razorpayInstance;

try {
  razorpayInstance = new Razorpay({
    key_id,
    key_secret,
  });
} catch (err) {
  console.warn('[Razorpay] Failed to instantiate Razorpay SDK with environment keys. Fallback test mode enabled.');
  razorpayInstance = null;
}

module.exports = { razorpayInstance, key_id, key_secret };
