const express = require('express');
const router = express.Router();
const { adminLogin, getAdminMe, getAdminStats } = require('../controllers/adminController');
const { protectAdmin } = require('../middleware/adminAuth');

router.post('/login', adminLogin);
router.get('/me', protectAdmin, getAdminMe);
router.get('/stats', protectAdmin, getAdminStats);

module.exports = router;
