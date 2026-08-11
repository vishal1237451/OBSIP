const getVerificationEmailTemplate = (name, verifyUrl) => {
  return `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #e63946;">Welcome to PizzaSlice, ${name}! 🍕</h2>
      <p>Thank you for creating an account with us. Please verify your email address to complete your registration.</p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="${verifyUrl}" style="background-color: #e63946; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Verify Email Address</a>
      </div>
      <p style="font-size: 12px; color: #777;">If you did not sign up for PizzaSlice, please ignore this email.</p>
    </div>
  `;
};

const getPasswordResetTemplate = (name, resetUrl) => {
  return `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #e63946;">Reset Your Password 🔑</h2>
      <p>Hello ${name},</p>
      <p>We received a request to reset your password. Click the button below to set up a new password:</p>
      <div style="margin: 30px 0; text-align: center;">
        <a href="${resetUrl}" style="background-color: #e63946; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Reset Password</a>
      </div>
      <p style="font-size: 12px; color: #777;">This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
    </div>
  `;
};

const getLowStockAlertTemplate = (lowStockItems) => {
  const itemsListHtml = lowStockItems
    .map(
      (item) => `
      <tr style="border-bottom: 1px solid #ddd;">
        <td style="padding: 10px; font-weight: bold;">${item.name} (${item.category})</td>
        <td style="padding: 10px; color: #d90429; font-weight: bold;">${item.stock} units</td>
        <td style="padding: 10px; color: #555;">Threshold: ${item.threshold} units</td>
      </tr>
    `
    )
    .join('');

  return `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 650px; margin: 0 auto; border: 2px solid #d90429; border-radius: 8px;">
      <h2 style="color: #d90429;">⚠️ Inventory Low Stock Alert - PizzaSlice Admin</h2>
      <p>The automated inventory checker has detected that the following ingredients have dropped below their configured stock threshold:</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr style="background-color: #f8f9fa; text-align: left;">
            <th style="padding: 10px;">Item</th>
            <th style="padding: 10px;">Current Stock</th>
            <th style="padding: 10px;">Threshold</th>
          </tr>
        </thead>
        <tbody>
          ${itemsListHtml}
        </tbody>
      </table>
      <p>Please log in to your Admin Dashboard to update ingredient inventory stock immediately.</p>
    </div>
  `;
};

module.exports = {
  getVerificationEmailTemplate,
  getPasswordResetTemplate,
  getLowStockAlertTemplate,
};
