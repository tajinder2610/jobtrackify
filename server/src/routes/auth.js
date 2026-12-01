const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const auth = require('../middleware/auth');
const { HttpError, asyncHandler } = require('../middleware/error');
const { validateSignup, validateLogin } = require('../validate');

const sign = (user) => jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
const publicUser = (user) => ({ id: user._id.toString(), name: user.name, email: user.email });

router.post('/signup', asyncHandler(async (req, res) => {
  const { name, email, password } = validateSignup(req.body);
  const user = {
    name,
    email,
    password_hash: await bcrypt.hash(password, 10),
    createdAt: new Date(),
  };
  let result;
  try {
    result = await db.collection('users').insertOne(user);
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, 'Email already registered');
    throw error;
  }
  const createdUser = { ...user, _id: result.insertedId };
  res.status(201).json({ token: sign(createdUser), user: publicUser(createdUser) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = validateLogin(req.body);
  const user = await db.collection('users').findOne({ email });
  const validPassword = user && await bcrypt.compare(password, user.password_hash);
  if (!validPassword) throw new HttpError(401, 'Invalid email or password');
  res.json({ token: sign(user), user: publicUser(user) });
}));

router.get('/me', auth, (req, res) => res.json({ user: req.user }));

module.exports = router;
