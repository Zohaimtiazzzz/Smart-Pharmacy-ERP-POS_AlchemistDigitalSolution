const router = require('express').Router();
const { z } = require('zod');
const { query } = require('../db');
const { requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { buildUpdate } = require('../utils/sql');
const { idParam, text, optText } = require('../utils/schemas');

const createSchema = z.object({ name: text(100), description: optText(500) }).strict();
const updateSchema = createSchema.partial();
const listQuery = z.object({ q: z.string().trim().max(100).optional() }).strict();

router.get('/', validate({ query: listQuery }), asyncHandler(async (req, res) => {
  const q = req.valid.query.q;
  const { rows } = await query(
    `SELECT c.*, COUNT(m.id) FILTER (WHERE m.is_active)::int AS medicine_count
       FROM categories c LEFT JOIN medicines m ON m.category_id = c.id
      WHERE ($1::text IS NULL OR c.name ILIKE '%' || $1 || '%')
      GROUP BY c.id ORDER BY c.name`, [q || null]);
  res.json({ data: rows });
}));

router.post('/', requireRole('ADMIN'), validate({ body: createSchema }), asyncHandler(async (req, res) => {
  const { name, description } = req.valid.body;
  const { rows } = await query('INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *', [name, description ?? null]);
  res.status(201).json(rows[0]);
}));

router.put('/:id', requireRole('ADMIN'), validate({ params: idParam, body: updateSchema }), asyncHandler(async (req, res) => {
  const q = buildUpdate('categories', req.valid.params.id, req.valid.body);
  const { rows } = await query(q.text, q.values);
  if (!rows[0]) throw new HttpError(404, 'Category not found');
  res.json(rows[0]);
}));

router.delete('/:id', requireRole('ADMIN'), validate({ params: idParam }), asyncHandler(async (req, res) => {
  const { rowCount } = await query('DELETE FROM categories WHERE id = $1', [req.valid.params.id]); // 409 if medicines use it
  if (!rowCount) throw new HttpError(404, 'Category not found');
  res.status(204).end();
}));

module.exports = router;
