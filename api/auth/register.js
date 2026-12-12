const { setCorsHeaders } = require('../_lib/mailer');
const { registerUser } = require('../_lib/auth');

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
    const result = await registerUser(body);
    return res.status(200).json(result);
  } catch (err) {
    console.error('register error:', err);
    return res.status(err.statusCode || 500).json({
      ok: false,
      error: err.message || 'Registration failed'
    });
  }
};
