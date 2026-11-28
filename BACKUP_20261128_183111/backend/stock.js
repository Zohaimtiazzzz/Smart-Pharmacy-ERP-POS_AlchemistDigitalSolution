const router = require('express').Router();
const { z } = require('zod');
const { query, withTransaction } = require('../db');
const { requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { dateStr, money, text, posInt } = require('../utils/schemas');

const manualSchema = z.object({
  medicine_id: z.number().int().positive(),
  batch_no: text(64),
  expiry_date: dateStr,
  quantity: posInt,
  purchase_price: money,
  mrp: money,
  supplier_id: z.number().int().positive().nullable().optional(),
}).strict();

const today = () => new Date().toISOString().slice(0, 10);

// Manual stock entry. A medicine + batch_no + expiry that already exists gets its quantity increased
// (and its prices/supplier updated to the values entered); otherwise a new batch is created.
router.post('/manual', requireRole('ADMIN'), validate({ body: manualSchema }), asyncHandler(async (req, res) => {
  const b = req.valid.body;
  if (b.expiry_date < today()) throw new HttpError(400, 'Cannot add stock that is already expired');
  if (b.mrp < b.purchase_price) throw new HttpError(400, 'MRP cannot be lower than the purchase price');
  const result = await withTransaction(async (client) => {
    const med = await client.query('SELECT id, is_active FROM medicines WHERE id = $1', [b.medicine_id]);
    if (!med.rows[0]) throw new HttpError(404, 'Medicine not found');
    if (!med.rows[0].is_active) throw new HttpError(400, 'Medicine is deactivated');
    const batch = await client.query(
      `INSERT INTO medicine_batches (medicine_id, supplier_id, batch_no, expiry_date, purchase_price, mrp, quantity)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (medicine_id, batch_no, expiry_date) DO UPDATE
         SET quantity = medicine_batches.quantity + EXCLUDED.quantity,
             purchase_price = EXCLUDED.purchase_price, mrp = EXCLUDED.mrp,
             supplier_id = COALESCE(EXCLUDED.supplier_id, medicine_batches.supplier_id)
       RETURNING *`,
      [b.medicine_id, b.supplier_id ?? null, b.batch_no, b.expiry_date, b.purchase_price, b.mrp, b.quantity]);
    await client.query(
      `INSERT INTO inventory_transactions (batch_id, type, quantity_change, reference_type, user_id)
       VALUES ($1, 'MANUAL_ADD', $2, 'manual_entry', $3)`, [batch.rows[0].id, b.quantity, req.user.id]);
    return batch.rows[0];
  });
  res.status(201).json(result);
}));

const txQuery = z.object({
  batch_id: z.coerce.number().int().positive().optional(),
  medicine_id: z.coerce.number().int().positive().optional(),
  type: z.enum(['PURCHASE', 'MANUAL_ADD', 'SALE', 'CUSTOMER_RETURN', 'SUPPLIER_RETURN', 'ADJUSTMENT']).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
  offset: z.coerce.number().int().min(0).default(0),
}).strict();

// Stock movement history
router.get('/transactions', requireRole('ADMIN'), validate({ query: txQuery }), asyncHandler(async (req, res) => {
  const f = req.valid.query;
  const { rows } = await query(
    `SELECT t.id, t.type, t.quantity_change, t.reference_type, t.reference_id, t.note, t.created_at,
            b.id AS batch_id, b.batch_no, m.name AS medicine_name, u.name AS user_name
       FROM inventory_transactions t
       JOIN medicine_batches b ON b.id = t.batch_id
       JOIN medicines m ON m.id = b.medicine_id
       LEFT JOIN users u ON u.id = t.user_id
      WHERE ($1::int IS NULL OR t.batch_id = $1) AND ($2::int IS NULL OR b.medicine_id = $2) AND ($3::text IS NULL OR t.type = $3)
      ORDER BY t.id DESC LIMIT $4 OFFSET $5`,
    [f.batch_id || null, f.medicine_id || null, f.type || null, f.limit, f.offset]);
  res.json({ data: rows });
}));

module.exports = router;
