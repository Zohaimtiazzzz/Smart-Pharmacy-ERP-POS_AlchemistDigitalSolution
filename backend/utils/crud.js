const { z } = require('zod');
const { query } = require('../db');
const validate = require('../middleware/validate');
const asyncHandler = require('./asyncHandler');
const HttpError = require('./httpError');
const { buildUpdate } = require('./sql');
const { idParam } = require('./schemas');

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
}).strict();

// Shared list/get/create/update/delete for simple contact tables (suppliers, customers).
// table and columns are fixed constants from the calling route files, never user input.
function contactRouter({ table, label, createSchema, columns, createRoles, requireRole }) {
  const router = require('express').Router();
  const updateSchema = createSchema.partial();
  const search = "WHERE ($1::text IS NULL OR name ILIKE '%' || $1 || '%' OR phone ILIKE '%' || $1 || '%')";

  router.get('/', validate({ query: listQuery }), asyncHandler(async (req, res) => {
    const f = req.valid.query;
    const [list, count] = await Promise.all([
      query(`SELECT * FROM ${table} ${search} ORDER BY name LIMIT $2 OFFSET $3`, [f.q || null, f.limit, f.offset]),
      query(`SELECT COUNT(*)::int AS total FROM ${table} ${search}`, [f.q || null]),
    ]);
    res.json({ data: list.rows, total: count.rows[0].total });
  }));

  router.get('/:id', validate({ params: idParam }), asyncHandler(async (req, res) => {
    const { rows } = await query(`SELECT * FROM ${table} WHERE id = $1`, [req.valid.params.id]);
    if (!rows[0]) throw new HttpError(404, `${label} not found`);
    res.json(rows[0]);
  }));

  router.post('/', requireRole(...createRoles), validate({ body: createSchema }), asyncHandler(async (req, res) => {
    const b = req.valid.body;
    const marks = columns.map((_, i) => `$${i + 1}`).join(', ');
    const { rows } = await query(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${marks}) RETURNING *`, columns.map((c) => b[c] ?? null));
    res.status(201).json(rows[0]);
  }));

  router.put('/:id', requireRole('ADMIN'), validate({ params: idParam, body: updateSchema }), asyncHandler(async (req, res) => {
    const q = buildUpdate(table, req.valid.params.id, req.valid.body);
    const { rows } = await query(q.text, q.values);
    if (!rows[0]) throw new HttpError(404, `${label} not found`);
    res.json(rows[0]);
  }));

  router.delete('/:id', requireRole('ADMIN'), validate({ params: idParam }), asyncHandler(async (req, res) => {
    const { rowCount } = await query(`DELETE FROM ${table} WHERE id = $1`, [req.valid.params.id]); // 409 if referenced
    if (!rowCount) throw new HttpError(404, `${label} not found`);
    res.status(204).end();
  }));

  return router;
  return router;
}

module.exports = contactRouter;
