const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');
const db = require('../db');
const { HttpError } = require('./error');

module.exports = async function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Authentication required'));

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new HttpError(401, 'Invalid or expired token'));
    }
    return next(error);
  }
  if (!payload || typeof payload !== 'object' || typeof payload.id !== 'string' || !ObjectId.isValid(payload.id)) {
    return next(new HttpError(401, 'Invalid or expired token'));
  }

  try {
    const user = await db.collection('users').findOne(
      { _id: new ObjectId(payload.id) },
      { projection: { name: 1, email: 1 } },
    );
    if (!user) return next(new HttpError(401, 'Invalid or expired token'));
    req.user = { id: user._id.toString(), name: user.name, email: user.email };
    return next();
  } catch (error) {
    return next(error);
  }
};
