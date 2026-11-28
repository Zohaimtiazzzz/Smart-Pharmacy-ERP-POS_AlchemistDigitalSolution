const router = require('express').Router();
const { z } = require('zod');
const { query, withTransaction } = require('../db');
const { requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { buildUpdate } = require('../utils/sql');
const { idParam, dateStr, money, text } = require('../utils/schemas');

const listQuery = z.object({
  medicine_id: z.coerce.number().int().positive().optional(),
  category_id: z.coerce.number().int().positive().optional(),
  status: z.enum(['valid', 'expired', 'all']).default('all'),
  in_stock: z.enum(['true', 'false']).default('false'),
  limit: z.coerce.number().int().min(1).max(500).default(100),
  offset: z.coerce.number().int().min(0).default(0),
}).strict();

const updateSchema = z.object({
  expiry_date: dateStr, purchase_price: money, mrp: money,
  supplier_id: z.number().int().positive().nullable(),
}).partial().strict();

const adjustSchema = z.object({
  quantity_change: z.number().int().refine((n) => n !== 0, 'Must not be zero').refine((n) => Math.abs(n) <= 1000000, 'Too large'),
  reason: text(200),
}).strict();

// Cashiers can look up stock but never see purchase (cost) prices.
const hideCost = (user, row) => {
  if (user.role === 'ADMIN') return row;
  const { purchase_price, ...rest } = row;
  return rest;
};

router.get('/', validate({ query: listQuery }), asyncHandler(async (req, res) => {
  const f = req.valid.query;
  const { rows } = await query(
    `SELECT b.id, b.medicine_id, m.name AS medicine_name, m.generic_name, c.name AS category_name,
            b.batch_no, b.expiry_date, b.purchase_price, b.mrp, b.quantity, b.supplier_id,
            (b.expiry_date - CURRENT_DATE) AS days_to_expiry,
            (b.expiry_date < CURRENT_DATE) AS is_expired
       FROM medicine_batches b
       JOIN medicines m ON m.id = b.medicine_id
       JOIN categories c ON c.id = m.category_id
      WHERE ($1::int IS NULL OR b.medicine_id = $1)
        AND ($2::int IS NULL OR m.category_id = $2)
        AND ($3 = 'all' OR ($3 = 'expired' AND b.expiry_date < CURRENT_DATE) OR ($3 = 'valid' AND b.expiry_date >= CURRENT_DATE))
        AND ($4 = 'false' OR b.quantity > 0)
      ORDER BY b.expiry_date, b.id LIMIT $5 OFFSET $6`,
    [f.medicine_id || null, f.category_id || null, f.status, f.in_stock, f.limit, f.offset]);
  res.json({ data: rows.map((r) => hideCost(req.user, r)) });
}));

router.get('/:id', validate({ params: idParam }), asyncHandler(async (req, res) => {
  const { rows } = await query(
    `SELECT b.*, m.name AS medicine_name, (b.expiry_date - CURRENT_DATE) AS days_to_expiry
       FROM medicine_batches b JOIN medicines m ON m.id = b.medicine_id WHERE b.id = $1`, [req.valid.params.id]);
  if (!rows[0]) throw new HttpError(404, 'Batch not found');
  res.json(hideCost(req.user, rows[0]));
}));

// Correct a batch's expiry, prices or supplier. Quantity is NOT editable here; use /adjust so it is logged.
router.put('/:id', requireRole('ADMIN'), validate({ params: idParam, body: updateSchema }), asyncHandler(async (req, res) => {
  const q = buildUpdate('medicine_batches', req.valid.params.id, req.valid.body);
  const { rows } = await query(q.text, q.values);
  if (!rows[0]) throw new HttpError(404, 'Batch not found');
  res.json(rows[0]);
}));

// Logged quantity correction (stock count, damage, etc.). Quantity can never go below zero.
router.post('/:id/adjust', requireRole('ADMIN'), validate({ params: idParam, body: adjustSchema }), asyncHandler(async (req, res) => {
  const { quantity_change, reason } = req.valid.body;
  const result = await withTransaction(async (client) => {
    const cur = await client.query('SELECT id, quantity FROM medicine_batches WHERE id = $1 FOR UPDATE', [req.valid.params.id]);
    if (!cur.rows[0]) throw new HttpError(404, 'Batch not found');
    const newQty = cur.rows[0].quantity + quantity_change;
    if (newQty < 0) throw new HttpError(400, `Cannot remove ${-quantity_change}; only ${cur.rows[0].quantity} in stock`);
    const upd = await client.query('UPDATE medicine_batches SET quantity = $1 WHERE id = $2 RETURNING *', [newQty, cur.rows[0].id]);
    await client.query(
      `INSERT INTO inventory_transactions (batch_id, type, quantity_change, reference_type, user_id, note)
       VALUES ($1, 'ADJUSTMENT', $2, 'adjustment', $3, $4)`, [cur.rows[0].id, quantity_change, req.user.id, reason]);
    return upd.rows[0];
  });
  res.json(result);
}));

// Delete is only for correcting a wrong entry: refused once the batch has sales, returns or invoice history.
router.delete('/:id', requireRole('ADMIN'), validate({ params: idParam }), asyncHandler(async (req, res) => {
  await withTransaction(async (client) => {
    const id = req.valid.params.id;
    const b = await client.query('SELECT id FROM medicine_batches WHERE id = $1 FOR UPDATE', [id]);
    if (!b.rows[0]) throw new HttpError(404, 'Batch not found');
    const hist = await client.query(
      `SELECT COUNT(*)::int AS n FROM inventory_transactions
        WHERE batch_id = $1 AND type IN ('SALE','CUSTOMER_RETURN','SUPPLIER_RETURN')`, [id]);
    if (hist.rows[0].n > 0) throw new HttpError(409, 'This batch has sales or returns history. Use a stock adjustment to set it to zero instead.');
    await client.query('DELETE FROM inventory_transactions WHERE batch_id = $1', [id]);
    await client.query('DELETE FROM medicine_batches WHERE id = $1', [id]); // other references raise 409
  });
  res.status(204).end();
}));

module.exports = router;
