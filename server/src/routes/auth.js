const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const auth = require('../middleware/auth');
const { HttpError, asyncHandler } = require('../middleware/error');
const { validateSignup, validateLogin } = require('../validate');

const sign = (user) => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = ({ id, name, email }) => ({ id, name, email });

router.post('/signup', asyncHandler(async (req, res) => {
  const { name, email, password } = validateSignup(req.body);
  if (db.get('SELECT id FROM users WHERE email = ?', [email])) throw new HttpError(409, 'Email already registered');
  const hash = await bcrypt.hash(password, 10);
  const { id } = db.run('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash]);
  const user = { id, name, email };
  res.status(201).json({ token: sign(user), user });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = validateLogin(req.body);
  const user = db.get('SELECT * FROM users WHERE email = ?', [email]);
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) throw new HttpError(401, 'Invalid email or password');
  res.json({ token: sign(user), user: publicUser(user) });
}));

router.get('/me', auth, (req, res) => res.json({ user: req.user }));

module.exports = router;
