import nodemailer from 'nodemailer';

export const sendLicenseReminderEmail = async (driver, daysRemaining) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.log(`[Email Service Stub] SMTP credentials missing in env. Mock notice: Driver ${driver.name}'s license ${driver.licenseNumber} expires in ${daysRemaining} days.`);
      return;
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', // fallback default
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: `"TransitOps Safety Alert" <${process.env.EMAIL_USER}>`,
      to: driver.contactNumber, // Or a mock email address
      subject: `TransitOps Alert: Driving License Expiry - ${driver.name}`,
      text: `Hello ${driver.name},\n\nThis is an automated safety alert reminding you that your commercial driver license (${driver.licenseNumber}) will expire in ${daysRemaining} days on ${new Date(driver.licenseExpiryDate).toLocaleDateString()}.\n\nPlease ensure your license is updated at the earliest to prevent your system status from being marked as Suspended.\n\nRegards,\nSafety Operations Team\nTransitOps Platform`,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Expiry email sent successfully to ${driver.name}. MsgID: ${info.messageId}`);
  } catch (error) {
    console.error(`[Email Service Error] Failed to dispatch email for ${driver.name}:`, error.message);
  }
};
