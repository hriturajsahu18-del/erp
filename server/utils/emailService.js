// server/utils/emailService.js - Nodemailer Email Sending Service
const nodemailer = require('nodemailer');
require('dotenv').config();

// Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || 587),
  secure: false, // Use TLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

/**
 * Send ticket created notification
 */
const sendTicketCreatedEmail = async (customerEmail, ticket) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: customerEmail,
      subject: `Ticket #${ticket.id} Created - ${process.env.APP_NAME}`,
      html: `
        <h2>Service Ticket Created</h2>
        <p>Your service ticket has been successfully created.</p>
        <p><strong>Ticket ID:</strong> #${ticket.id}</p>
        <p><strong>Issue:</strong> ${ticket.issue_description}</p>
        <p><strong>Priority:</strong> ${ticket.priority}</p>
        <p><strong>Status:</strong> ${ticket.status}</p>
        <p>We will contact you soon with updates.</p>
        <p>Best regards,<br>${process.env.APP_NAME}</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✓ Ticket created email sent to ${customerEmail}`);
  } catch (error) {
    console.warn(`✗ Failed to send ticket created email: ${error.message}`);
  }
};

/**
 * Send ticket status change notification
 */
const sendTicketStatusChangeEmail = async (customerEmail, ticketId, oldStatus, newStatus) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: customerEmail,
      subject: `Ticket #${ticketId} Status Updated - ${process.env.APP_NAME}`,
      html: `
        <h2>Service Ticket Status Updated</h2>
        <p>Your service ticket status has been updated.</p>
        <p><strong>Ticket ID:</strong> #${ticketId}</p>
        <p><strong>Previous Status:</strong> ${oldStatus}</p>
        <p><strong>Current Status:</strong> ${newStatus}</p>
        <p>Thank you for your business!</p>
        <p>Best regards,<br>${process.env.APP_NAME}</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✓ Ticket status update email sent to ${customerEmail}`);
  } catch (error) {
    console.warn(`✗ Failed to send ticket status email: ${error.message}`);
  }
};

/**
 * Send invoice generated notification
 */
const sendInvoiceEmail = async (customerEmail, invoiceNumber, totalAmount) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: customerEmail,
      subject: `Invoice ${invoiceNumber} Generated - ${process.env.APP_NAME}`,
      html: `
        <h2>Invoice Generated</h2>
        <p>Your service invoice has been generated.</p>
        <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>
        <p><strong>Total Amount:</strong> $${totalAmount.toFixed(2)}</p>
        <p>Please login to view and download your invoice.</p>
        <p>Payment terms: Due upon receipt</p>
        <p>Best regards,<br>${process.env.APP_NAME}</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✓ Invoice email sent to ${customerEmail}`);
  } catch (error) {
    console.warn(`✗ Failed to send invoice email: ${error.message}`);
  }
};

/**
 * Send generic email (for future use)
 */
const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    };

    await transporter.sendMail(mailOptions);
    console.log(`✓ Email sent to ${to}`);
  } catch (error) {
    console.warn(`✗ Failed to send email: ${error.message}`);
  }
};

module.exports = {
  sendTicketCreatedEmail,
  sendTicketStatusChangeEmail,
  sendInvoiceEmail,
  sendEmail,
};
