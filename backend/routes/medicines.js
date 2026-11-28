const router = require('express').Router();
const { z } = require('zod');
const { query } = require('../db');
const { requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { buildUpdate } = require('../utils/sql');
const { idParam, text, optText } = require('../utils/schemas');

const nullableInt = (min) => z.number().int().min(min).max(100000).nullable().optional();

const createSchema = z.object({
  name: text(200),
  generic_name: optText(200),
  category_id: z.number().int().positive(),
  barcode: optText(64),
  tax_rate: z.number().min(0).max(100).default(0),
  low_stock_threshold: nullableInt(0),   // null = use global default
  expiry_alert_days: nullableInt(1),     // null = use global default
}).strict();
const updateSchema = createSchema.partial().extend({ is_active: z.boolean().optional() }).strict();

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category_id: z.coerce.number().int().positive().optional(),
  active: z.enum(['true', 'false', 'all']).default('true'),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
}).strict();

const BASE = `
  SELECT m.*, c.name AS category_name,
         COALESCE(SUM(b.quantity) FILTER (WHERE b.expiry_date >= CURRENT_DATE), 0)::int AS available_stock,
         COALESCE(SUM(b.quantity) FILTER (WHERE b.expiry_date <  CURRENT_DATE), 0)::int AS expired_stock,
         MIN(b.expiry_date) FILTER (WHERE b.quantity > 0 AND b.expiry_date >= CURRENT_DATE) AS next_expiry,
         fb.mrp AS current_mrp
    FROM medicines m
    JOIN categories c ON c.id = m.category_id
    LEFT JOIN medicine_batches b ON b.medicine_id = m.id
    LEFT JOIN LATERAL (
      SELECT mrp FROM medicine_batches
       WHERE medicine_id = m.id AND quantity > 0 AND expiry_date >= CURRENT_DATE
       ORDER BY expiry_date LIMIT 1) fb ON TRUE`;

router.get('/', validate({ query: listQuery }), asyncHandler(async (req, res) => {
  const f = req.valid.query;
  const active = req.user.role === 'ADMIN' ? f.active : 'true'; // cashiers only see active medicines
  const where = `WHERE ($1::text IS NULL OR m.name ILIKE '%' || $1 || '%' OR m.generic_name ILIKE '%' || $1 || '%' OR m.barcode = $1)
                   AND ($2::int IS NULL OR m.category_id = $2)
                   AND ($3 = 'all' OR m.is_active = ($3 = 'true'))`;
  const params = [f.q || null, f.category_id || null, active];
  const [list, count] = await Promise.all([
    query(`${BASE} ${where} GROUP BY m.id, c.name, fb.mrp ORDER BY m.name LIMIT $4 OFFSET $5`, [...params, f.limit, f.offset]),
    query(`SELECT COUNT(*)::int AS total FROM medicines m ${where}`, params),
  ]);
  res.json({ data: list.rows, total: count.rows[0].total, limit: f.limit, offset: f.offset });
}));

router.get('/:id', validate({ params: idParam }), asyncHandler(async (req, res) => {
  const id = req.valid.params.id;
  const med = await query(`${BASE} WHERE m.id = $1 GROUP BY m.id, c.name, fb.mrp`, [id]);
  if (!med.rows[0]) throw new HttpError(404, 'Medicine not found');
  const batches = await query(
    `SELECT id, batch_no, expiry_date, purchase_price, mrp, quantity, supplier_id,
            (expiry_date - CURRENT_DATE) AS days_to_expiry
       FROM medicine_batches WHERE medicine_id = $1 ORDER BY expiry_date`, [id]);
  const rows = req.user.role === 'ADMIN' ? batches.rows : batches.rows.map(({ purchase_price, ...rest }) => rest);
  res.json({ ...med.rows[0], batches: rows });
}));

router.post('/', requireRole('ADMIN'), validate({ body: createSchema }), asyncHandler(async (req, res) => {
  const b = req.valid.body;
  const { rows } = await query(
    `INSERT INTO medicines (name, generic_name, category_id, barcode, tax_rate, low_stock_threshold, expiry_alert_days)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [b.name, b.generic_name ?? null, b.category_id, b.barcode ?? null, b.tax_rate, b.low_stock_threshold ?? null, b.expiry_alert_days ?? null]);
  res.status(201).json(rows[0]);
}));

router.put('/:id', requireRole('ADMIN'), validate({ params: idParam, body: updateSchema }), asyncHandler(async (req, res) => {
  const q = buildUpdate('medicines', req.valid.params.id, req.valid.body);
  const { rows } = await query(q.text, q.values);
  if (!rows[0]) throw new HttpError(404, 'Medicine not found');
  res.json(rows[0]);
}));

// Soft delete: sales and batch history must stay intact, so the medicine is only deactivated.
router.delete('/:id', requireRole('ADMIN'), validate({ params: idParam }), asyncHandler(async (req, res) => {
  const { rows } = await query('UPDATE medicines SET is_active = FALSE WHERE id = $1 RETURNING id, is_active', [req.valid.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Medicine not found');
  res.json(rows[0]);
}));

module.exports = router;
