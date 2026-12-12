const nodemailer = require('nodemailer');

const DEFAULT_OWNER_EMAIL = 'restcool634@gmail.com';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getMailConfig() {
  const user = (process.env.EMAIL_USER || DEFAULT_OWNER_EMAIL).trim();
  const pass = (process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD || '').trim();
  return { user, pass };
}

function createTransporter() {
  const { user, pass } = getMailConfig();
  if (!pass) {
    const err = new Error(
      'Missing EMAIL_PASS (Gmail App Password) environment variable.'
    );
    err.statusCode = 500;
    throw err;
  }

  return {
    user,
    transporter: nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    })
  };
}

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function sendOrderEmail(payload) {
  const { user, transporter } = createTransporter();
  const ownerRecipient = (payload.to || user).trim();
  const customer = payload.customer || {};
  const customerEmail = (payload.customerEmail || customer.email || '').trim();
  const orderId = payload.orderId || payload.firebaseOrderId || 'NEW-ORDER';
  const subject =
    payload.subject ||
    `New Order #${orderId} - ₹${payload.totalPrice ?? 0}`;

  const items = Array.isArray(payload.items) ? payload.items : [];
  const fallbackText =
    payload.text ||
    [
      `New RestCool Order #${orderId}`,
      `Total: ₹${payload.totalPrice ?? 0}`,
      `Payment ID: ${payload.paymentId || 'N/A'}`,
      `Customer: ${customer.name || 'N/A'} (${customerEmail || 'N/A'})`,
      `Phone: ${customer.phone || 'N/A'}`,
      `Address: ${customer.address || 'N/A'}`,
      '',
      'Items:',
      ...items.map(
        (it, i) =>
          `${i + 1}. ${it.name || 'Product'} (${it.category || 'Item'} | ${it.selectedSize || 'Standard'}) x ${it.quantity || 1} = ₹${it.totalPrice ?? 0}`
      )
    ].join('\n');

  const ownerMailResult = await transporter.sendMail({
    from: `"RestCool Orders" <${user}>`,
    to: ownerRecipient,
    replyTo: customerEmail || user,
    subject,
    text: fallbackText,
    html: payload.html || undefined
  });

  // Also send an order confirmation copy to the customer if a valid customer email was provided
  let customerMailId = null;
  if (customerEmail && customerEmail !== ownerRecipient) {
    try {
      const customerSubject = `Order Confirmed #${escapeHtml(orderId)} - RestCool`;
      const customerResult = await transporter.sendMail({
        from: `"RestCool" <${user}>`,
        to: customerEmail,
        subject: customerSubject,
        text: fallbackText,
        html: payload.html || undefined
      });
      customerMailId = customerResult.messageId;
    } catch (customerErr) {
      console.warn('Customer confirmation email failed:', customerErr.message);
    }
  }

  return {
    ok: true,
    ownerMessageId: ownerMailResult.messageId,
    customerMessageId: customerMailId,
    sentTo: ownerRecipient
  };
}

async function sendOtpEmail(payload) {
  const email = (payload.email || payload.to || '').trim();
  const otp = String(payload.otp || '').trim();

  if (!email || !otp) {
    const err = new Error('Both email and otp are required.');
    err.statusCode = 400;
    throw err;
  }

  const { user, transporter } = createTransporter();
  const result = await transporter.sendMail({
    from: `"RestCool Verification" <${user}>`,
    to: email,
    subject: 'Your RestCool Verification Code',
    text: `Your RestCool verification code is: ${otp}. It expires in 10 minutes.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="margin:0 0 12px;color:#092A5E;">RestCool Verification</h2>
        <p style="color:#334155;">Use the verification code below to complete your checkout:</p>
        <div style="font-size:28px;font-weight:700;letter-spacing:6px;color:#166BDB;background:#f1f5f9;padding:14px 20px;border-radius:8px;text-align:center;margin:16px 0;">
          ${escapeHtml(otp)}
        </div>
        <p style="font-size:12px;color:#64748b;margin:0;">This code expires in 10 minutes.</p>
      </div>
    `
  });

  return {
    ok: true,
    messageId: result.messageId,
    sentTo: email
  };
}

async function sendWelcomeEmail(payload) {
  const email = (payload.email || payload.to || '').trim();
  const name = (payload.name || 'Customer').trim();

  if (!email) {
    const err = new Error('Email is required.');
    err.statusCode = 400;
    throw err;
  }

  const { user, transporter } = createTransporter();
  const result = await transporter.sendMail({
    from: `"RestCool" <${user}>`,
    to: email,
    subject: 'Welcome to RestCool!',
    text: `Hi ${name},\n\nWelcome to RestCool! Your account has been created.\n\nHappy shopping,\nRestCool Team`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="margin:0 0 12px;color:#092A5E;">Welcome to RestCool, ${escapeHtml(name)}!</h2>
        <p style="color:#334155;line-height:1.6;">Thank you for creating your RestCool account. You can now track orders, view product details, and check out faster.</p>
        <p style="font-size:12px;color:#64748b;margin-top:16px;">RestCool Furnishings</p>
      </div>
    `
  });

  return {
    ok: true,
    messageId: result.messageId,
    sentTo: email
  };
}

module.exports = {
  setCorsHeaders,
  sendOrderEmail,
  sendOtpEmail,
  sendWelcomeEmail
};
