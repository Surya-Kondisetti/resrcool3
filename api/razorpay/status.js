const { setRazorpayCorsHeaders, getRazorpayOrderStatus } = require('../_lib/razorpay');

module.exports = async function handler(req, res) {
  setRazorpayCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body =
      req.method === 'POST'
        ? (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}))
        : {};
    const orderId = (req.query && req.query.orderId) || body.orderId || '';
    const result = await getRazorpayOrderStatus(orderId);
    return res.status(200).json(result);
  } catch (err) {
    console.error('razorpay status error:', err);
    return res.status(err.statusCode || 500).json({
      ok: false,
      paid: false,
      error: err.message || 'Failed to check Razorpay order status'
    });
  }
};
