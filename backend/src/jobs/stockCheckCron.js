const cron = require('node-cron');
const Inventory = require('../models/Inventory');
const { getTransporter } = require('../config/mailer');
const { getLowStockAlertTemplate } = require('../utils/emailTemplates');

const checkLowStockAndNotify = async () => {
  try {
    const allItems = await Inventory.find({});
    const lowStockItems = allItems.filter((item) => item.stock < item.threshold);

    if (lowStockItems.length > 0) {
      console.log(`[Cron Job] Alert! Found ${lowStockItems.length} low stock inventory item(s). Sending email to admin...`);

      const adminEmail = process.env.ADMIN_EMAIL || 'admin@pizzaslice.com';
      const htmlContent = getLowStockAlertTemplate(lowStockItems);

      const transporter = await getTransporter();
      await transporter.sendMail({
        from: '"PizzaSlice Inventory Alert" <inventory@pizzaslice.com>',
        to: adminEmail,
        subject: `⚠️ Low Stock Warning (${lowStockItems.length} item(s) below threshold)`,
        html: htmlContent,
      });

      console.log(`[Cron Job] Low stock alert email sent successfully to ${adminEmail}`);
    } else {
      console.log('[Cron Job] Inventory check clean: All stock levels above configured thresholds.');
    }
  } catch (error) {
    console.error(`[Cron Job Error] ${error.message}`);
  }
};

const initStockCheckCron = () => {
  // Run every 10 minutes (* /10 * * * *)
  cron.schedule('*/10 * * * *', () => {
    console.log('[Cron Job] Triggering scheduled inventory stock threshold check...');
    checkLowStockAndNotify();
  });

  console.log('[Cron Job] Stock threshold monitoring cron service initialized (Interval: Every 10 mins).');
};

module.exports = { initStockCheckCron, checkLowStockAndNotify };
