const http = require('http');
const fs = require('fs');
const path = require('path');
const { setCorsHeaders, sendOrderEmail, sendOtpEmail, sendWelcomeEmail } = require('../api/_lib/mailer');
const { registerUser, loginUser } = require('../api/_lib/auth');
const { createRazorpayOrder, getRazorpayOrderStatus } = require('../api/_lib/razorpay');

// Load .env from project root if present
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex > 0) {
      const key = trimmed.slice(0, eqIndex).trim();
      const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

const PORT = Number(process.env.PORT) || 3000;

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '').split('?')[0];

  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.writeHead(200);
    return res.end();
  }

  if (req.method === 'GET' && urlPath === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'restcool-mail-backend' });
  }

  if (req.method === 'POST' && urlPath === '/api/email/send-order') {
    try {
      const body = await readJsonBody(req);
      const result = await sendOrderEmail(body);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('Local send-order error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Failed to send order email'
      });
    }
  }

  if (req.method === 'POST' && urlPath === '/api/email/send-otp') {
    try {
      const body = await readJsonBody(req);
      const result = await sendOtpEmail(body);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('Local send-otp error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Failed to send OTP email'
      });
    }
  }

  if (req.method === 'POST' && urlPath === '/api/email/send-welcome') {
    try {
      const body = await readJsonBody(req);
      const result = await sendWelcomeEmail(body);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('Local send-welcome error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Failed to send welcome email'
      });
    }
  }

  if (req.method === 'POST' && urlPath === '/api/auth/register') {
    try {
      const body = await readJsonBody(req);
      const result = await registerUser(body);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('Local register error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Registration failed'
      });
    }
  }

  if (req.method === 'POST' && urlPath === '/api/auth/login') {
    try {
      const body = await readJsonBody(req);
      const result = await loginUser(body);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('Local login error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Login failed'
      });
    }
  }

  if (req.method === 'POST' && urlPath === '/api/razorpay/create-order') {
    try {
      const body = await readJsonBody(req);
      const result = await createRazorpayOrder(body);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('Local create-order error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        error: err.message || 'Failed to create Razorpay order'
      });
    }
  }

  if ((req.method === 'GET' || req.method === 'POST') && urlPath === '/api/razorpay/status') {
    try {
      const urlObj = new URL(req.url || '/', `http://localhost:${PORT}`);
      const body = req.method === 'POST' ? await readJsonBody(req) : {};
      const orderId = urlObj.searchParams.get('orderId') || body.orderId || '';
      const result = await getRazorpayOrderStatus(orderId);
      return sendJson(res, 200, result);
    } catch (err) {
      console.error('Local razorpay status error:', err);
      return sendJson(res, err.statusCode || 500, {
        ok: false,
        paid: false,
        error: err.message || 'Failed to check Razorpay order status'
      });
    }
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`RestCool mail backend listening on http://localhost:${PORT}`);
});
