// Seeds DEMO data only. Safe to run more than once (skips what already exists).
// Demo records are identifiable: suppliers/customers start with "DEMO", batch numbers start with "DEMO-".
const bcrypt = require('bcryptjs');
const config = require('./config');
const { pool, withTransaction } = require('./db');

const USERS = [
  { name: 'Demo Admin', email: 'admin@mednex.demo', password: 'Admin@12345', role: 'ADMIN' },
  { name: 'Demo Cashier', email: 'cashier@mednex.demo', password: 'Cashier@12345', role: 'CASHIER' },
];
const SUPPLIERS = [
  ['DEMO MediSupply Distributors', '0300-0000001', 'orders@medisupply.demo', 'Demo Street 1, Peshawar'],
  ['DEMO HealthLine Pharma', '0300-0000002', 'sales@healthline.demo', 'Demo Street 2, Islamabad'],
  ['DEMO CarePlus Traders', '0300-0000003', 'info@careplus.demo', 'Demo Street 3, Lahore'],
];
const CUSTOMERS = [['DEMO Walk-in Customer', null, null], ['DEMO Regular Customer', '0300-1111111', 'regular@customer.demo']];
// name, generic, category, tax %, low-stock threshold (null = global default)
const MEDS = [
  ['Paracetamol 500mg Tablets', 'Paracetamol', 'Tablets', 0, 50],
  ['Ibuprofen 400mg Tablets', 'Ibuprofen', 'Tablets', 0, 40],
  ['Amoxicillin 500mg Capsules', 'Amoxicillin', 'Capsules', 0, 30],
  ['Omeprazole 20mg Capsules', 'Omeprazole', 'Capsules', 0, 10],
  ['Cough Syrup 100ml', 'Dextromethorphan', 'Syrups', 0, 10],
  ['Ceftriaxone 1g Injection', 'Ceftriaxone', 'Injections', 0, 15],
  ['Lubricating Eye Drops 10ml', 'Carboxymethylcellulose', 'Drops', 0, 10],
  ['Hydrocortisone Cream 15g', 'Hydrocortisone', 'Ointments', 0, 10],
  ['Digital Thermometer', null, 'Surgical/Medical Devices', 17, 5],
  ['Vitamin C 1000mg Tablets', 'Ascorbic acid', 'Nutraceuticals', 0, 20],
];
// medicine index, batch suffix, expiry offset in days from today, qty, cost, MRP
const BATCHES = [
  [0, 'A1', 400, 200, 1.2, 2], [0, 'A2', 25, 60, 1.1, 2],      // second batch is near expiry
  [1, 'B1', 330, 150, 2.5, 4],
  [2, 'C1', 300, 120, 12, 18], [2, 'C2', -10, 15, 11, 18],      // expired batch (blocked from sale in Phase 3)
  [3, 'D1', 45, 70, 9, 15],
  [4, 'E1', 200, 8, 90, 130],                                   // below its low-stock threshold of 10
  [5, 'F1', 500, 40, 150, 220],
  [6, 'G1', 150, 25, 110, 160], [6, 'G2', 75, 10, 108, 160],
  [7, 'H1', 250, 30, 70, 105],
  [8, 'I1', 1500, 12, 450, 650],
  [9, 'J1', 365, 90, 8, 14],
];

(async () => {
  try {
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, config.bcryptRounds);
      await pool.query(
        `INSERT INTO users (name, email, password_hash, role_id)
         VALUES ($1, $2, $3, (SELECT id FROM roles WHERE name = $4)) ON CONFLICT (email) DO NOTHING`,
        [u.name, u.email, hash, u.role]);
    }
    const demoExists = (await pool.query("SELECT 1 FROM medicine_batches WHERE batch_no LIKE 'DEMO-%' LIMIT 1")).rows[0];
    if (demoExists) {
      console.log('Demo accounts ensured. Demo inventory already present, skipping.');
      return;
    }
    await withTransaction(async (c) => {
      const supplierIds = [];
      for (const s of SUPPLIERS) supplierIds.push((await c.query('INSERT INTO suppliers (name, phone, email, address) VALUES ($1,$2,$3,$4) RETURNING id', s)).rows[0].id);
      for (const cu of CUSTOMERS) await c.query('INSERT INTO customers (name, phone, email) VALUES ($1,$2,$3)', cu);
      const medIds = [];
      for (const [name, generic, cat, tax, low] of MEDS) {
        const r = await c.query(
          `INSERT INTO medicines (name, generic_name, category_id, tax_rate, low_stock_threshold)
           VALUES ($1, $2, (SELECT id FROM categories WHERE name = $3), $4, $5) RETURNING id`, [name, generic, cat, tax, low]);
        medIds.push(r.rows[0].id);
      }
      for (const [mi, suffix, days, qty, cost, mrp] of BATCHES) {
        const b = await c.query(
          `INSERT INTO medicine_batches (medicine_id, supplier_id, batch_no, expiry_date, purchase_price, mrp, quantity)
           VALUES ($1, $2, $3, CURRENT_DATE + $4::int, $5, $6, $7) RETURNING id`,
          [medIds[mi], supplierIds[mi % supplierIds.length], `DEMO-${suffix}`, days, cost, mrp, qty]);
        await c.query(
          `INSERT INTO inventory_transactions (batch_id, type, quantity_change, reference_type, note)
           VALUES ($1, 'MANUAL_ADD', $2, 'seed', 'DEMO seed data')`, [b.rows[0].id, qty]);
      }
    });
    console.log('Seeded demo suppliers, customers, medicines and batches.');
    console.log('Demo logins:\n  admin@mednex.demo / Admin@12345\n  cashier@mednex.demo / Cashier@12345');
  } catch (e) {
    console.error('Seed failed:', e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
