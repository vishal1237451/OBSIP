const PizzaOption = require('../models/PizzaOption');
const Inventory = require('../models/Inventory');

// Get all preset pizza varieties
const getPizzas = async (req, res, next) => {
  try {
    const pizzas = await PizzaOption.find({});
    return res.status(200).json(pizzas);
  } catch (error) {
    next(error);
  }
};

// Get custom pizza builder options categorized (5 bases, 5 sauces, cheeses, vegetables)
const getPizzaOptions = async (req, res, next) => {
  try {
    const inventory = await Inventory.find({});
    const options = { bases: [], sauces: [], cheeses: [], vegetables: [] };

    inventory.forEach((item) => {
      const key = item.category === 'cheese' ? 'cheeses' : `${item.category}s`;
      if (options[key]) options[key].push(item);
    });

    return res.status(200).json(options);
  } catch (error) {
    next(error);
  }
};

module.exports = { getPizzas, getPizzaOptions };
