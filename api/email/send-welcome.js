const { setCorsHeaders, sendWelcomeEmail } = require('../_lib/mailer');

module.exports = async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const result = await sendWelcomeEmail(body);
    return res.status(200).json(result);
  } catch (err) {
    console.error('send-welcome error:', err);
    return res.status(err.statusCode || 500).json({
      ok: false,
      error: err.message || 'Failed to send welcome email'
    });
  }
};
