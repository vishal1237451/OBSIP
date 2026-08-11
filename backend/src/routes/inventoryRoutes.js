const express = require('express');
const router = express.Router();
const { getInventory, updateStock, addInventoryItem } = require('../controllers/inventoryController');
const { protectAdmin } = require('../middleware/adminAuth');

router.get('/', protectAdmin, getInventory);
router.put('/:id', protectAdmin, updateStock);
router.post('/', protectAdmin, addInventoryItem);

module.exports = router;
