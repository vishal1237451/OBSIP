const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = async () => {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Number(port) === 465,
      auth: { user, pass },
    });
  } else {
    // Fallback to test ethereal account or console logger
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log(`[Mailer] Initialized Ethereal Test Account: ${testAccount.user}`);
    } catch (err) {
      console.warn('[Mailer] Could not create Ethereal test account. Using console logger fallback.');
      transporter = {
        sendMail: async (mailOptions) => {
          console.log('\n========= [CONSOLE MAIL PREVIEW] =========');
          console.log(`To: ${mailOptions.to}`);
          console.log(`Subject: ${mailOptions.subject}`);
          console.log(`Body (Text): ${mailOptions.text || 'HTML Content Included'}`);
          console.log('===========================================\n');
          return { messageId: 'console-mock-id-' + Date.now() };
        },
      };
    }
  }

  return transporter;
};

module.exports = { getTransporter };
