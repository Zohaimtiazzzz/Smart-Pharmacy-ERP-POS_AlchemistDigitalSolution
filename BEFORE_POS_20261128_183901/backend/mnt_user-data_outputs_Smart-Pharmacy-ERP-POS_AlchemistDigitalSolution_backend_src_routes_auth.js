const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const config = require('../config');
const { query } = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { idParam, text } = require('../utils/schemas');

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10); // keeps timing similar for unknown emails

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
}).strict();

const userSchema = z.object({
  name: text(100),
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(8, 'Password must be at least 8 characters').max(200),
  role: z.enum(['ADMIN', 'CASHIER']),
}).strict();

router.post('/login', validate({ body: loginSchema }), asyncHandler(async (req, res) => {
  const { email, password } = req.valid.body;
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.password_hash, u.is_active, r.name AS role
       FROM users u JOIN roles r ON r.id = u.role_id WHERE u.email = $1`, [email]);
  const user = rows[0];
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok || !user.is_active) throw new HttpError(401, 'Invalid email or password');
  const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}));

router.get('/me', authenticate, (req, res) => {
  const { id, name, email, role } = req.user;
  res.json({ id, name, email, role });
});

// Admin-only user management
router.get('/users', authenticate, requireRole('ADMIN'), asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.is_active, r.name AS role, u.created_at
       FROM users u JOIN roles r ON r.id = u.role_id ORDER BY u.id`);
  res.json({ data: rows });
}));

router.post('/users', authenticate, requireRole('ADMIN'), validate({ body: userSchema }), asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.valid.body;
  const hash = await bcrypt.hash(password, config.bcryptRounds);
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role_id)
     VALUES ($1, $2, $3, (SELECT id FROM roles WHERE name = $4))
     RETURNING id, name, email, is_active, created_at`, [name, email, hash, role]);
  res.status(201).json({ ...rows[0], role });
}));

router.patch('/users/:id/active', authenticate, requireRole('ADMIN'),
  validate({ params: idParam, body: z.object({ is_active: z.boolean() }).strict() }),
  asyncHandler(async (req, res) => {
    if (req.valid.params.id === req.user.id) throw new HttpError(400, 'You cannot disable your own account');
    const { rows } = await query('UPDATE users SET is_active = $1 WHERE id = $2 RETURNING id, name, email, is_active',
      [req.valid.body.is_active, req.valid.params.id]);
    if (!rows[0]) throw new HttpError(404, 'User not found');
    res.json(rows[0]);
  }));

module.exports = router;
