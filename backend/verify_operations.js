require('dotenv').config();
const {pool}=require('./db');

(async()=>{
 try {
  const r=await pool.query(`
   SELECT table_name
   FROM information_schema.tables
   WHERE table_schema='public'
   AND table_name IN (
    'pharmacy_sales',
    'pharmacy_sale_items',
    'pharmacy_purchases',
    'pharmacy_purchase_items',
    'pharmacy_returns'
   )
   ORDER BY table_name
  `);
  console.log('CREATED TABLES:');
  r.rows.forEach(x=>console.log('OK:',x.table_name));
  console.log('TOTAL:',r.rows.length,'/ 5');
 } catch(e) {
  console.log('ERROR:',e.message);
 } finally {
  await pool.end();
 }
})();
