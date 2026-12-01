const jwt = require('jsonwebtoken');
const db = require('../db');
const { HttpError } = require('./error');

module.exports = (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = db.get('SELECT id, name, email FROM users WHERE id = ?', [id]);
    if (!user) throw new Error('User not found');
    req.user = user;
    next();
  } catch {
    next(new HttpError(401, 'Invalid or missing token'));
  }
};
