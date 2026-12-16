import nodemailer from 'nodemailer';

let cachedEtherealAccount = null;

// Create a Nodemailer transporter: uses .env SMTP settings if provided, otherwise Ethereal test email
const createTransporter = async () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  // Create and reuse an Ethereal test account for local development
  if (!cachedEtherealAccount) {
    cachedEtherealAccount = await nodemailer.createTestAccount();
  }

  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: cachedEtherealAccount.user,
      pass: cachedEtherealAccount.pass
    }
  });
};

// Send rental confirmation email after a successful checkout
export const sendRentalConfirmationEmail = async ({ toEmail, userName, order }) => {
  const transporter = await createTransporter();

  const formattedOrderDate = new Date(order.orderDate).toDateString();
  const formattedDueDate = new Date(order.dueDate).toDateString();

  // Build plain-text list of rented books
  const bookLinesText = order.books
    .map(
      (item, index) =>
        `${index + 1}. ${item.title} | Format: ${item.selectedFormat} | Qty: ${item.quantity} | Fee: $${item.rentalFee}`
    )
    .join('\n');

  // Build HTML table rows for a clean email layout
  const bookRowsHtml = order.books
    .map(
      (item) => `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.title}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.selectedFormat}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${item.quantity}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">$${item.rentalFee}</td>
        </tr>
      `
    )
    .join('');

  const mailOptions = {
    from: '"Library Rental System" <no-reply@libraryrental.local>',
    to: toEmail,
    subject: `Rental Confirmation - Order #${order._id}`,
    text: [
      `Hello ${userName},`,
      '',
      'Thank you for renting with the Library & Book Rental Management System!',
      `Order ID: ${order._id}`,
      `Order Date: ${formattedOrderDate}`,
      `Due Date: ${formattedDueDate}`,
      '',
      'Rental Summary:',
      bookLinesText,
      '',
      `Total Rental Fee: $${order.totalRentalFee}`,
      '',
      'Please return physical books by the due date.'
    ].join('\n'),
    html: `
      <h2>Rental Confirmation</h2>
      <p>Hello <strong>${userName}</strong>,</p>
      <p>Your book rental order has been confirmed.</p>
      <p>
        <strong>Order ID:</strong> ${order._id}<br />
        <strong>Order Date:</strong> ${formattedOrderDate}<br />
        <strong>Due Date:</strong> ${formattedDueDate}
      </p>
      <h3>Rental Summary</h3>
      <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
        <thead>
          <tr style="background-color: #f3f4f6;">
            <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Book Title</th>
            <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Format</th>
            <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Qty</th>
            <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Fee</th>
          </tr>
        </thead>
        <tbody>
          ${bookRowsHtml}
        </tbody>
      </table>
      <p style="margin-top: 12px;"><strong>Total Rental Fee:</strong> $${order.totalRentalFee}</p>
    `
  };

  const info = await transporter.sendMail(mailOptions);
  const previewUrl = nodemailer.getTestMessageUrl(info);

  if (previewUrl) {
    console.log(`Ethereal Email Preview URL: ${previewUrl}`);
  }

  return {
    messageId: info.messageId,
    previewUrl: previewUrl || null
  };
};
