const Inventory = require('../models/Inventory');
const { checkLowStockAndNotify } = require('../jobs/stockCheckCron');

// Get full inventory list (Admin)
const getInventory = async (req, res, next) => {
  try {
    const inventory = await Inventory.find({}).sort({ category: 1, name: 1 });
    return res.status(200).json(inventory);
  } catch (error) {
    next(error);
  }
};

// Manual stock update capability for each inventory item
const updateStock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { stock, threshold, price } = req.body;

    const item = await Inventory.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found.' });
    }

    if (stock !== undefined) item.stock = Math.max(0, Number(stock));
    if (threshold !== undefined) item.threshold = Math.max(0, Number(threshold));
    if (price !== undefined) item.price = Math.max(0, Number(price));

    await item.save();

    // Check if updated item fell below threshold and trigger alert if so
    if (item.stock < item.threshold) {
      checkLowStockAndNotify();
    }

    return res.status(200).json({
      message: 'Inventory item updated successfully.',
      item,
    });
  } catch (error) {
    next(error);
  }
};

// Add new inventory item
const addInventoryItem = async (req, res, next) => {
  try {
    const { name, category, stock, threshold, price, description } = req.body;

    if (!name || !category) {
      return res.status(400).json({ message: 'Item name and category are required.' });
    }

    const existing = await Inventory.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: 'An item with this name already exists in inventory.' });
    }

    const item = await Inventory.create({
      name,
      category,
      stock: stock !== undefined ? Number(stock) : 50,
      threshold: threshold !== undefined ? Number(threshold) : 20,
      price: price !== undefined ? Number(price) : 0,
      description: description || '',
    });

    return res.status(201).json({
      message: 'New inventory item added successfully.',
      item,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getInventory, updateStock, addInventoryItem };
