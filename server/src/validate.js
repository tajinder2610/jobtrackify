const { HttpError } = require('./middleware/error');

const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (v) => (typeof v === 'string' ? v.trim() : '');

function fail(errors) {
  if (Object.keys(errors).length) throw new HttpError(400, 'Validation failed', errors);
}

function validateSignup(b = {}) {
  const e = {};
  const name = str(b.name), email = str(b.email).toLowerCase(), password = typeof b.password === 'string' ? b.password : '';
  if (name.length < 2) e.name = 'Name must be at least 2 characters';
  if (!EMAIL_RE.test(email)) e.email = 'Enter a valid email';
  if (password.length < 8) e.password = 'Password must be at least 8 characters';
  fail(e);
  return { name, email, password };
}

function validateLogin(b = {}) {
  const e = {};
  const email = str(b.email).toLowerCase(), password = typeof b.password === 'string' ? b.password : '';
  if (!EMAIL_RE.test(email)) e.email = 'Enter a valid email';
  if (!password) e.password = 'Password is required';
  fail(e);
  return { email, password };
}

module.exports = { STATUSES, validateSignup, validateLogin };
