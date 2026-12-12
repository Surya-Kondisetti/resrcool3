const crypto = require('crypto');
const { sendWelcomeEmail } = require('./mailer');

const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://ldmvuqsfxcqlagdcluwl.supabase.co').trim();
const SUPABASE_KEY = (
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_KEY ||
  'sb_publishable_LOJ0QuaXcRhiVu5hhXDj4A_TXxw3Xck'
).trim();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    uid: row.id,
    name: row.name || '',
    email: row.email || '',
    phone: row.phone || '',
    created_at: row.created_at
  };
}

async function supabaseFetch(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const err = new Error(data?.message || data?.error || `Supabase request failed (${res.status})`);
    err.statusCode = res.status;
    err.details = data;
    throw err;
  }
  return data;
}

async function registerUser(payload) {
  const name = (payload.name || '').trim();
  const email = (payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');
  const phone = (payload.phone || '').trim();

  if (!name || !email || !password) {
    const err = new Error('Name, email, and password are required.');
    err.statusCode = 400;
    throw err;
  }

  if (password.length < 6) {
    const err = new Error('Password must be at least 6 characters.');
    err.statusCode = 400;
    throw err;
  }

  // Check if user already exists (case-insensitive)
  const existing = await supabaseFetch(
    `/users?email=ilike.${encodeURIComponent(email)}&select=id,email&limit=1`
  );

  if (Array.isArray(existing) && existing.length > 0) {
    const err = new Error('An account with this email already exists. Please log in.');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = hashPassword(password);
  const createdRows = await supabaseFetch('/users', {
    method: 'POST',
    headers: {
      Prefer: 'return=representation'
    },
    body: JSON.stringify({
      name,
      email,
      phone,
      password_hash: passwordHash
    })
  });

  const user = sanitizeUser(Array.isArray(createdRows) ? createdRows[0] : createdRows);

  // Send welcome email via Nodemailer (EMAIL_USER + EMAIL_PASS), non-blocking if SMTP errors
  try {
    await sendWelcomeEmail({ name, email });
  } catch (mailErr) {
    console.warn('Welcome email send warning:', mailErr.message);
  }

  return {
    ok: true,
    user
  };
}

async function loginUser(payload) {
  const email = (payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');

  if (!email || !password) {
    const err = new Error('Email and password are required.');
    err.statusCode = 400;
    throw err;
  }

  const rows = await supabaseFetch(
    `/users?email=ilike.${encodeURIComponent(email)}&select=id,name,email,phone,password_hash,created_at&limit=1`
  );

  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row || !verifyPassword(password, row.password_hash)) {
    const err = new Error('Invalid email or password.');
    err.statusCode = 401;
    throw err;
  }

  return {
    ok: true,
    user: sanitizeUser(row)
  };
}

module.exports = {
  registerUser,
  loginUser
};
