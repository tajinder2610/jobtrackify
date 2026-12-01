const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { HttpError, asyncHandler } = require('../middleware/error');
const { validateSignup } = require('../validate');

const sign = (user) => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/signup', asyncHandler(async (req, res) => {
  const { name, email, password } = validateSignup(req.body);
  if (db.get('SELECT id FROM users WHERE email = ?', [email])) throw new HttpError(409, 'Email already registered');
  const hash = await bcrypt.hash(password, 10);
  const { id } = db.run('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash]);
  const user = { id, name, email };
  res.status(201).json({ token: sign(user), user });
}));

module.exports = router;
