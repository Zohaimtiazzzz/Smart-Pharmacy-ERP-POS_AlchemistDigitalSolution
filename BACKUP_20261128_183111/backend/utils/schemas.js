const { z } = require('zod');

const idParam = z.object({ id: z.coerce.number().int().positive() }).strict();

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').refine((s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}, 'Invalid calendar date');

const text = (max = 200) => z.string().trim().min(1).max(max);
// Optional text: empty string becomes null.
const optText = (max = 200) =>
  z.string().trim().max(max).transform((s) => (s === '' ? null : s)).nullable().optional();
const money = z.number().min(0).max(10000000);
const posInt = z.number().int().positive().max(1000000);

module.exports = { idParam, dateStr, text, optText, money, posInt };
