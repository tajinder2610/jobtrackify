const jwt = require('jsonwebtoken');
const db = require('../db');
const { HttpError } = require('./error');

module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Authentication required'));
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = db.get('SELECT id, name, email FROM users WHERE id = ?', [id]);
    if (!user) throw new Error('no user');
    req.user = user;
    next();
  } catch {
    next(new HttpError(401, 'Invalid or expired token'));
  }
};
