const { z } = require('zod');
const { requireRole } = require('../middleware/auth');
const { text, optText } = require('../utils/schemas');
const contactRouter = require('../utils/crud');

const email = z.string().trim().toLowerCase().email().max(200).or(z.literal('')).transform((s) => s || null).nullable().optional();
const createSchema = z.object({ name: text(150), phone: optText(30), email }).strict();

// Cashiers may add customers at the counter; only admins edit or delete them.
module.exports = contactRouter({
  table: 'customers',
  createSchema,
  label: 'Customer',
  createSchema,
  columns: ['name', 'phone', 'email'],
  createRoles: ['ADMIN', 'CASHIER'],
  requireRole,
});
