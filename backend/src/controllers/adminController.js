const User = require('../models/User');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const { generateToken } = require('../utils/jwt');

// Separate Admin login
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Admin email and password are required.' });
    }

    const admin = await User.findOne({ email: email.toLowerCase(), role: 'admin' });

    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const token = generateToken(admin._id, 'admin');

    return res.status(200).json({
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: 'admin',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get current admin profile
const getAdminMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      admin: {
        id: req.admin._id,
        name: req.admin.name,
        email: req.admin.email,
        role: 'admin',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get admin dashboard stats
const getAdminStats = async (req, res, next) => {
  try {
    const totalOrders = await Order.countDocuments();
    const activeOrders = await Order.countDocuments({ status: { $ne: 'Delivered' } });
    const inventoryItems = await Inventory.find({});
    
    const lowStockCount = inventoryItems.filter((i) => i.stock < i.threshold).length;
    const totalRevenueResult = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const totalRevenue = totalRevenueResult.length > 0 ? totalRevenueResult[0].total : 0;

    return res.status(200).json({
      totalOrders,
      activeOrders,
      lowStockCount,
      totalRevenue,
      totalInventoryItems: inventoryItems.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { adminLogin, getAdminMe, getAdminStats };
