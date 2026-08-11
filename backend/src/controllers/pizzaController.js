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

    const bases = inventory.filter((item) => item.category === 'base');
    const sauces = inventory.filter((item) => item.category === 'sauce');
    const cheeses = inventory.filter((item) => item.category === 'cheese');
    const vegetables = inventory.filter((item) => item.category === 'vegetable');

    return res.status(200).json({
      bases,
      sauces,
      cheeses,
      vegetables,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPizzas, getPizzaOptions };
