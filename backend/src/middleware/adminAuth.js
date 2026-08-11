const Admin = require('../models/Admin');
const { verifyToken } = require('../utils/jwt');

const protectAdmin = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = verifyToken(token);

      if (decoded.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied: Admin credentials required.' });
      }

      req.admin = await Admin.findById(decoded.id).select('-password');
      if (!req.admin) {
        return res.status(401).json({ message: 'Admin account not found.' });
      }

      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized as admin, invalid token.' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Admin authorization token required.' });
  }
};

module.exports = { protectAdmin };
