require('dotenv').config();
const {pool}=require('./db');

(async()=>{
 try {
  const cols=await pool.query(`
   SELECT column_name,data_type
   FROM information_schema.columns
   WHERE table_name='inventory_transactions'
   ORDER BY ordinal_position
  `);
  console.log('INVENTORY COLUMNS:');
  console.table(cols.rows);

  const checks=await pool.query(`
   SELECT pg_get_constraintdef(oid) AS rule
   FROM pg_constraint
   WHERE conrelid='inventory_transactions'::regclass
   AND contype='c'
  `);
  console.log('CHECK RULES:');
  console.table(checks.rows);

  const files=require('fs');
  console.log('Operations route exists:',files.existsSync('./routes/operations.js'));
  console.log('Frontend component exists:',files.existsSync('../frontend/src/Operations.jsx'));
 } catch(e) {
  console.log('ERROR:',e.message);
 } finally {
  await pool.end();
 }
})();
