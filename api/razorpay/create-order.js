const { setRazorpayCorsHeaders, createRazorpayOrder } = require('../_lib/razorpay');

module.exports = async function handler(req, res) {
  setRazorpayCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const result = await createRazorpayOrder(body);
    return res.status(200).json(result);
  } catch (err) {
    console.error('create-order error:', err);
    return res.status(err.statusCode || 500).json({
      ok: false,
      error: err.message || 'Failed to create Razorpay order'
    });
  }
};
