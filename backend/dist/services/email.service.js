"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendOrderReceiptEmail = exports.sendTwoFactorEmail = exports.sendResetPasswordEmail = exports.sendVerificationEmail = exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const transporter = nodemailer_1.default.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
    port: parseInt(process.env.EMAIL_PORT || '2525'),
    auth: {
        user: process.env.EMAIL_USER || '',
        pass: process.env.EMAIL_PASS || '',
    },
});
const sendEmail = async (to, subject, html) => {
    try {
        // If running in development with dummy mock credentials, log to console for quick developer feedback
        if (!process.env.EMAIL_USER ||
            process.env.EMAIL_USER === 'mock_user' ||
            !process.env.EMAIL_PASS) {
            console.log('========================================================================');
            console.log(`[SMTP MOCK] Sending Email to: ${to}`);
            console.log(`[SMTP MOCK] Subject: ${subject}`);
            console.log(`[SMTP MOCK] Body:\n${html.replace(/<[^>]*>/g, '')}`); // strip tags for clean console view
            console.log('========================================================================');
            return true;
        }
        const mailOptions = {
            from: process.env.EMAIL_FROM || 'noreply@printstyle.com',
            to,
            subject,
            html,
        };
        const info = await transporter.sendMail(mailOptions);
        console.log(`[Email Sent] MessageID: ${info.messageId}`);
        return true;
    }
    catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
};
exports.sendEmail = sendEmail;
const sendVerificationEmail = async (email, name, token) => {
    const url = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; text-align: center;">Verify Your PrintStyle Account</h2>
      <p>Hi ${name},</p>
      <p>Thank you for registering at PrintStyle Store! Please verify your email address by clicking the link below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${url}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Verify Email Address</a>
      </div>
      <p>If the button doesn't work, copy and paste this link into your browser:</p>
      <p><a href="${url}">${url}</a></p>
      <p>This verification link will expire in 24 hours.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 40px; margin-bottom: 20px;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">PrintStyle Store © 2026</p>
    </div>
  `;
    return (0, exports.sendEmail)(email, 'Verify your email address - PrintStyle Store', html);
};
exports.sendVerificationEmail = sendVerificationEmail;
const sendResetPasswordEmail = async (email, name, token) => {
    const url = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; text-align: center;">Reset Your Password</h2>
      <p>Hi ${name},</p>
      <p>We received a request to reset the password for your account. Click the link below to set a new password:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${url}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Reset Password</a>
      </div>
      <p>If the button doesn't work, copy and paste this link into your browser:</p>
      <p><a href="${url}">${url}</a></p>
      <p>This link will expire in 1 hour.</p>
      <p>If you did not request a password reset, you can safely ignore this email.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 40px; margin-bottom: 20px;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">PrintStyle Store © 2026</p>
    </div>
  `;
    return (0, exports.sendEmail)(email, 'Reset your password - PrintStyle Store', html);
};
exports.sendResetPasswordEmail = sendResetPasswordEmail;
const sendTwoFactorEmail = async (email, code) => {
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; text-align: center;">Your Two-Factor Authentication Code</h2>
      <p>Hi,</p>
      <p>Use the following code to complete your verification and sign-in request:</p>
      <div style="text-align: center; margin: 30px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4f46e5; background-color: #f1f5f9; padding: 10px 20px; border-radius: 6px; border: 1px dashed #cbd5e1;">${code}</span>
      </div>
      <p>This code is valid for 10 minutes.</p>
      <p>If you did not trigger this request, please change your account password immediately.</p>
      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 40px; margin-bottom: 20px;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">PrintStyle Store © 2026</p>
    </div>
  `;
    return (0, exports.sendEmail)(email, 'Two-Factor Authentication Code - PrintStyle Store', html);
};
exports.sendTwoFactorEmail = sendTwoFactorEmail;
const sendOrderReceiptEmail = async (email, name, order) => {
    const itemsHtml = order.items
        .map((item) => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">
        <strong>${item.product.title}</strong><br/>
        <span style="font-size: 12px; color: #64748b;">Variant: ${item.variant.size} / ${item.variant.colorName}</span>
        ${item.designUrl ? `<br/><span style="font-size: 11px; color: #4f46e5;">(Includes Custom Design)</span>` : ''}
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right;">$${item.price.toFixed(2)}</td>
    </tr>
  `)
        .join('');
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #4f46e5; text-align: center;">Order Confirmed!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for shopping at PrintStyle Store! Your order has been placed successfully. Below are your details:</p>
      
      <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Order ID:</strong> ${order.id}</p>
        <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
        <p style="margin: 5px 0;"><strong>Payment Status:</strong> ${order.paymentStatus}</p>
        <p style="margin: 5px 0;"><strong>Shipping Status:</strong> ${order.status}</p>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <thead>
          <tr style="background-color: #f1f5f9;">
            <th style="padding: 10px; text-align: left;">Item</th>
            <th style="padding: 10px; text-align: center;">Qty</th>
            <th style="padding: 10px; text-align: right;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div style="text-align: right; font-size: 16px; margin-top: 20px;">
        <p style="margin: 5px 0;">Subtotal: $${(order.totalAmount - order.shippingFee + order.discountAmount).toFixed(2)}</p>
        ${order.discountAmount > 0 ? `<p style="margin: 5px 0; color: #16a34a;">Discount: -$${order.discountAmount.toFixed(2)}</p>` : ''}
        <p style="margin: 5px 0;">Shipping: $${order.shippingFee.toFixed(2)}</p>
        <p style="margin: 5px 0; font-size: 18px; font-weight: bold; color: #4f46e5;">Total Paid: $${order.totalAmount.toFixed(2)}</p>
      </div>

      <p style="margin-top: 40px;">You can track your package progress on our store by using our tracking tool.</p>

      <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 40px; margin-bottom: 20px;" />
      <p style="font-size: 12px; color: #64748b; text-align: center;">PrintStyle Store © 2026</p>
    </div>
  `;
    return (0, exports.sendEmail)(email, `Order Confirmation - ${order.id}`, html);
};
exports.sendOrderReceiptEmail = sendOrderReceiptEmail;
