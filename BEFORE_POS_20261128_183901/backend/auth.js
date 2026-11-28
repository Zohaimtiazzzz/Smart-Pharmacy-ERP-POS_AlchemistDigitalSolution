const jwt = require('jsonwebtoken');
const config = require('../config');
const { query } = require('../db');
const HttpError = require('../utils/httpError');

async function authenticate(req, res, next) {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Authentication required');
    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret);
    } catch (_) {
      throw new HttpError(401, 'Invalid or expired token');
    }
    // Re-check the database so deactivated users or changed roles take effect immediately.
    const { rows } = await query(
      `SELECT u.id, u.name, u.email, u.is_active, r.name AS role
         FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = $1`, [payload.sub]);
    if (!rows[0] || !rows[0].is_active) throw new HttpError(401, 'Account not found or disabled');
    req.user = rows[0];
    next();
  } catch (err) {
    next(err);
  }
}

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new HttpError(403, 'You do not have permission to do this'));

module.exports = { authenticate, requireRole };
