const User = require('../models/User');
const { verifyToken } = require('../utils/jwt');

const protect = (requiredRole) => async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);

      if (requiredRole && decoded.role !== requiredRole) {
        return res.status(403).json({ message: `Access denied: ${requiredRole} credentials required.` });
      }

      const user = await User.findById(decoded.id).select('-password');
      if (!user) return res.status(401).json({ message: 'Account not found.' });

      req.user = user;
      if (user.role === 'admin') req.admin = user;
      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, invalid or expired token.' });
    }
  }

  return res.status(401).json({ message: 'Authorization token required.' });
};

const protectUser = protect('user');
const protectAdmin = protect('admin');

module.exports = { protect, protectUser, protectAdmin };
