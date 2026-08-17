const User = require('../models/User');
const Inventory = require('../models/Inventory');
const PizzaOption = require('../models/PizzaOption');

const seedInitialData = async () => {
  try {
    // 1. Seed Admin User
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@pizzaslice.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPass123!';
    
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Master Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isVerified: true,
      });
      console.log(`[Seed] Created initial Admin account: ${adminEmail}`);
    }

    // 2. Seed Inventory Items if empty
    const inventoryCount = await Inventory.countDocuments();
    if (inventoryCount === 0) {
      const defaultInventory = [
        // Bases (5 options)
        { name: 'Thin Crust', category: 'base', stock: 50, threshold: 20, price: 100, description: 'Crispy and light handmade thin dough base.' },
        { name: 'Thick Crust', category: 'base', stock: 50, threshold: 20, price: 120, description: 'Soft, fluffy deep dish dough crust.' },
        { name: 'Cheese Burst', category: 'base', stock: 50, threshold: 20, price: 180, description: 'Oozing with liquid mozzarella inside the crust.' },
        { name: 'Wheat Thin', category: 'base', stock: 45, threshold: 20, price: 110, description: 'Healthy 100% whole wheat crisp crust.' },
        { name: 'Gluten-Free', category: 'base', stock: 40, threshold: 15, price: 150, description: 'Special artisan gluten-free crust.' },

        // Sauces (5 options)
        { name: 'Classic Tomato', category: 'sauce', stock: 60, threshold: 20, price: 30, description: 'Rich Italian ripe tomato marinara sauce.' },
        { name: 'Barbeque', category: 'sauce', stock: 55, threshold: 20, price: 40, description: 'Smoky, tangy Texas-style BBQ glaze.' },
        { name: 'Spicy Red', category: 'sauce', stock: 50, threshold: 20, price: 35, description: 'Fiery chili infused red pepper sauce.' },
        { name: 'Garlic Parmesan', category: 'sauce', stock: 50, threshold: 20, price: 45, description: 'Creamy roasted garlic and parmesan sauce.' },
        { name: 'Pesto', category: 'sauce', stock: 40, threshold: 15, price: 50, description: 'Fresh basil and pine nut pesto sauce.' },

        // Cheeses (5 options)
        { name: 'Mozzarella', category: 'cheese', stock: 70, threshold: 25, price: 50, description: 'Traditional stretchy gooey mozzarella cheese.' },
        { name: 'Cheddar', category: 'cheese', stock: 60, threshold: 20, price: 55, description: 'Sharp aged golden cheddar blend.' },
        { name: 'Vegan Cheese', category: 'cheese', stock: 40, threshold: 15, price: 70, description: 'Plant-based dairy-free melted cheese.' },
        { name: 'Gouda', category: 'cheese', stock: 45, threshold: 15, price: 65, description: 'Smoky Dutch creamy gouda cheese.' },
        { name: 'Ricotta', category: 'cheese', stock: 40, threshold: 15, price: 60, description: 'Soft, creamy Italian dolloped ricotta.' },

        // Vegetables (8 options)
        { name: 'Onion', category: 'vegetable', stock: 80, threshold: 25, price: 20, description: 'Freshly diced red onions.' },
        { name: 'Capsicum', category: 'vegetable', stock: 80, threshold: 25, price: 25, description: 'Crisp green bell peppers.' },
        { name: 'Mushroom', category: 'vegetable', stock: 65, threshold: 20, price: 35, description: 'Sliced button mushrooms.' },
        { name: 'Olive', category: 'vegetable', stock: 60, threshold: 20, price: 30, description: 'Black Spanish sliced olives.' },
        { name: 'Jalapeno', category: 'vegetable', stock: 55, threshold: 20, price: 30, description: 'Pickled spicy green jalapeno coins.' },
        { name: 'Tomato', category: 'vegetable', stock: 75, threshold: 25, price: 20, description: 'Juicy sliced Roma tomatoes.' },
        { name: 'Sweet Corn', category: 'vegetable', stock: 70, threshold: 20, price: 25, description: 'Golden tender sweet corn kernels.' },
        { name: 'Paneer', category: 'vegetable', stock: 50, threshold: 20, price: 45, description: 'Soft marinated cottage cheese cubes.' },
      ];

      await Inventory.insertMany(defaultInventory);
      console.log('[Seed] Inserted initial 23 inventory items.');
    }

    // 3. Seed Preset Pizza Options if empty
    const pizzaCount = await PizzaOption.countDocuments();
    if (pizzaCount === 0) {
      const defaultPizzas = [
        {
          name: 'Classic Margherita',
          description: 'A timeless Italian classic with authentic ripe tomato sauce and melted fresh mozzarella.',
          price: 249,
          image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=80',
          base: 'Thin Crust',
          sauce: 'Classic Tomato',
          cheese: 'Mozzarella',
          vegetables: ['Tomato'],
        },
        {
          name: 'Farmhouse Garden',
          description: 'Loaded with fresh crisp capsicum, juicy tomatoes, sweet corn, and crunchy red onions.',
          price: 349,
          image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80',
          base: 'Wheat Thin',
          sauce: 'Classic Tomato',
          cheese: 'Mozzarella',
          vegetables: ['Capsicum', 'Onion', 'Tomato', 'Sweet Corn'],
        },
        {
          name: 'Smoky BBQ Paneer Feast',
          description: 'Tangy barbecue glaze topped with marinated paneer cubes, sweet corn, and jalapenos.',
          price: 399,
          image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
          base: 'Thick Crust',
          sauce: 'Barbeque',
          cheese: 'Cheddar',
          vegetables: ['Paneer', 'Sweet Corn', 'Jalapeno'],
        },
        {
          name: 'Cheese Burst Supreme',
          description: 'Oozing cheese burst crust with spicy red sauce, button mushrooms, black olives & capsicum.',
          price: 449,
          image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
          base: 'Cheese Burst',
          sauce: 'Spicy Red',
          cheese: 'Mozzarella',
          vegetables: ['Mushroom', 'Olive', 'Capsicum'],
        },
      ];

      await PizzaOption.insertMany(defaultPizzas);
      console.log('[Seed] Inserted initial 4 preset pizza options.');
    }
  } catch (error) {
    console.error(`[Seed Error] ${error.message}`);
  }
};

module.exports = { seedInitialData };
