const mongoose = require('mongoose');

const pizzaOptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    isCustomPreset: {
      type: Boolean,
      default: false,
    },
    base: String,
    sauce: String,
    cheese: String,
    vegetables: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('PizzaOption', pizzaOptionSchema);
