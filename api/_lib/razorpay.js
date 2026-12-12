const crypto = require('crypto');

const DEFAULT_RAZORPAY_KEY_ID = 'rzp_live_UB3Z1199mEl8T2';

function getRazorpayConfig() {
  const keyId = (process.env.RAZORPAY_KEY_ID || DEFAULT_RAZORPAY_KEY_ID).trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  return {
    keyId,
    keySecret,
    configured: Boolean(keyId && keySecret)
  };
}

function setRazorpayCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function razorpayFetch(path, options = {}) {
  const { keyId, keySecret, configured } = getRazorpayConfig();
  if (!configured) {
    const err = new Error('RAZORPAY_KEY_SECRET is not configured.');
    err.statusCode = 500;
    err.configured = false;
    throw err;
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    ...options,
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const err = new Error(data?.error?.description || `Razorpay API error (${res.status})`);
    err.statusCode = res.status;
    err.details = data;
    throw err;
  }

  return data;
}

async function createRazorpayOrder(payload = {}) {
  const { keyId, configured } = getRazorpayConfig();
  const amountInPaise = Math.round(Number(payload.amountInPaise || 0));
  if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
    const err = new Error('Minimum payable amount is 100 paise (₹1.00).');
    err.statusCode = 400;
    throw err;
  }

  if (!configured) {
    return {
      ok: false,
      configured: false,
      keyId,
      reason: 'RAZORPAY_KEY_SECRET is not configured on the server.'
    };
  }

  const receipt = String(payload.receipt || `rc_${Date.now()}`).slice(0, 40);
  const notes = payload.notes && typeof payload.notes === 'object' ? payload.notes : {};

  const order = await razorpayFetch('/orders', {
    method: 'POST',
    body: JSON.stringify({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      payment_capture: 1,
      notes
    })
  });

  return {
    ok: true,
    configured: true,
    keyId,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    status: order.status
  };
}

async function getRazorpayOrderStatus(rzpOrderId) {
  const { configured } = getRazorpayConfig();
  const cleanOrderId = String(rzpOrderId || '').trim();
  if (!cleanOrderId) {
    const err = new Error('Missing Razorpay orderId.');
    err.statusCode = 400;
    throw err;
  }

  if (!configured) {
    return {
      ok: false,
      configured: false,
      paid: false,
      paymentId: null,
      status: 'unconfigured'
    };
  }

  const [order, paymentsRes] = await Promise.all([
    razorpayFetch(`/orders/${encodeURIComponent(cleanOrderId)}`, { method: 'GET' }),
    razorpayFetch(`/orders/${encodeURIComponent(cleanOrderId)}/payments`, { method: 'GET' })
  ]);

  const items = Array.isArray(paymentsRes?.items) ? paymentsRes.items : [];
  const successPayment = items.find(
    (p) => p && (p.status === 'captured' || p.status === 'authorized')
  );
  const failedPayment = !successPayment
    ? items.find((p) => p && p.status === 'failed')
    : null;

  const isPaid = Boolean(successPayment) || order?.status === 'paid';

  return {
    ok: true,
    configured: true,
    orderId: cleanOrderId,
    orderStatus: order?.status || 'created',
    paid: isPaid,
    paymentId: successPayment?.id || null,
    status: successPayment?.status || failedPayment?.status || order?.status || 'created',
    errorDescription: failedPayment?.error_description || failedPayment?.error_reason || null
  };
}

function verifyRazorpaySignature({ rzpOrderId, rzpPaymentId, rzpSignature }) {
  const { keySecret, configured } = getRazorpayConfig();
  if (!configured || !rzpOrderId || !rzpPaymentId || !rzpSignature) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${rzpOrderId}|${rzpPaymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(String(rzpSignature), 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

module.exports = {
  getRazorpayConfig,
  setRazorpayCorsHeaders,
  createRazorpayOrder,
  getRazorpayOrderStatus,
  verifyRazorpaySignature
};
