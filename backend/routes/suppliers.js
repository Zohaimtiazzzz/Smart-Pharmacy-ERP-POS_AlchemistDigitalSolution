const { z } = require('zod');
const { requireRole } = require('../middleware/auth');
const { text, optText } = require('../utils/schemas');
const contactRouter = require('../utils/crud');

const email = z.string().trim().toLowerCase().email().max(200).or(z.literal('')).transform((s) => s || null).nullable().optional();
const createSchema = z.object({ name: text(150), phone: optText(30), email, address: optText(300) }).strict();

module.exports = contactRouter({
  table: 'suppliers',
  label: 'Supplier',
  createSchema,
  columns: ['name', 'phone', 'email', 'address'],
  createRoles: ['ADMIN'],
  requireRole,
});
