const { HttpError } = require('./middleware/error');

const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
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

function validateApplication(b = {}) {
  const e = {};
  const company = str(b.company), role = str(b.role), status = str(b.status) || 'applied';
  const applied_date = str(b.applied_date), notes = typeof b.notes === 'string' ? b.notes.trim() : '';
  if (!company) e.company = 'Company is required';
  else if (company.length > 100) e.company = 'Max 100 characters';
  if (!role) e.role = 'Role is required';
  else if (role.length > 100) e.role = 'Max 100 characters';
  if (!STATUSES.includes(status)) e.status = `Status must be one of: ${STATUSES.join(', ')}`;
  if (!DATE_RE.test(applied_date) || Number.isNaN(Date.parse(applied_date))) e.applied_date = 'Use a valid date (YYYY-MM-DD)';
  if (notes.length > 2000) e.notes = 'Max 2000 characters';
  fail(e);
  return { company, role, status, applied_date, notes };
}

module.exports = { STATUSES, validateSignup, validateLogin, validateApplication };
