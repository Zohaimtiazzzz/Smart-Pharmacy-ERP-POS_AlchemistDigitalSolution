const router = require('express').Router();
const { query, withTransaction } = require('../db');

const positive = n => Number.isInteger(Number(n)) && Number(n) > 0;
const fail = (res, message) => res.status(400).json({error:message});

router.get('/sales', async (req,res,next) => {
 try {
  const r = await query(`SELECT s.*, c.name AS customer_name
   FROM pharmacy_sales s LEFT JOIN customers c ON c.id=s.customer_id
   ORDER BY s.id DESC LIMIT 100`);
  res.json({data:r.rows});
 } catch(e){next(e);}
});

router.get('/sale-items', async (req,res,next) => {
 try {
  const r = await query(`SELECT si.id,si.sale_id,si.quantity,si.returned_quantity,
   m.name AS medicine_name,b.batch_no
   FROM pharmacy_sale_items si
   JOIN medicines m ON m.id=si.medicine_id
   JOIN medicine_batches b ON b.id=si.batch_id
   ORDER BY si.id DESC LIMIT 100`);
  res.json({data:r.rows});
 } catch(e){next(e);}
});

router.get('/purchases', async (req,res,next) => {
 try {
  const r = await query(`SELECT p.*,s.name AS supplier_name
   FROM pharmacy_purchases p LEFT JOIN suppliers s ON s.id=p.supplier_id
   ORDER BY p.id DESC LIMIT 100`);
  res.json({data:r.rows});
 } catch(e){next(e);}
});

router.get('/returns', async (req,res,next) => {
 try {
  const r = await query(`SELECT r.*,m.name AS medicine_name,b.batch_no
   FROM pharmacy_returns r JOIN medicine_batches b ON b.id=r.batch_id
   JOIN medicines m ON m.id=b.medicine_id ORDER BY r.id DESC LIMIT 100`);
  res.json({data:r.rows});
 } catch(e){next(e);}
});

// FEFO sale
router.post('/sales', async (req,res,next) => {
 try {
  const {items,customer_id}=req.body;
  if(!Array.isArray(items)||!items.length) return fail(res,'Add a medicine.');
  if(items.some(x=>!positive(x.medicine_id)||!positive(x.quantity)))
   return fail(res,'Invalid medicine or quantity.');

  const sale = await withTransaction(async c => {
   if(customer_id) {
    const customer=await c.query('SELECT id FROM customers WHERE id=$1',[customer_id]);
    if(!customer.rows[0]) throw new Error('Customer not found.');
   }
   const s=(await c.query(
    'INSERT INTO pharmacy_sales(customer_id,user_id) VALUES($1,$2) RETURNING *',
    [customer_id||null,req.user.id])).rows[0];

   let total=0;
   for(const item of items) {
    let remaining=Number(item.quantity);
    const batches=await c.query(`SELECT b.* FROM medicine_batches b
     JOIN medicines m ON m.id=b.medicine_id
     WHERE b.medicine_id=$1 AND b.quantity>0
     AND b.expiry_date>=CURRENT_DATE AND m.is_active=TRUE
     ORDER BY b.expiry_date,b.id FOR UPDATE OF b`,[item.medicine_id]);

    for(const b of batches.rows) {
     if(!remaining) break;
     const qty=Math.min(remaining,Number(b.quantity));
     const price=Number(b.mrp);
     await c.query('UPDATE medicine_batches SET quantity=quantity-$1 WHERE id=$2',[qty,b.id]);
     await c.query(`INSERT INTO pharmacy_sale_items
      (sale_id,medicine_id,batch_id,quantity,unit_price)
      VALUES($1,$2,$3,$4,$5)`,[s.id,item.medicine_id,b.id,qty,price]);
     await c.query(`INSERT INTO inventory_transactions
      (batch_id,type,quantity_change,reference_type,reference_id,user_id)
      VALUES($1,'SALE',$2,'sale',$3,$4)`,[b.id,-qty,s.id,req.user.id]);
     total+=qty*price;
     remaining-=qty;
    }
    if(remaining) throw new Error('Insufficient unexpired stock for medicine ID '+item.medicine_id);
   }
   return (await c.query('UPDATE pharmacy_sales SET total=$1 WHERE id=$2 RETURNING *',[total,s.id])).rows[0];
  });
  res.status(201).json({message:'Sale completed',sale});
 } catch(e){next(e);}
});

// Admin-only purchases
router.post('/purchases', async (req,res,next) => {
 try {
  if(req.user.role!=='ADMIN') return res.status(403).json({error:'Admin access required.'});
  const {supplier_id,items}=req.body;
  if(!positive(supplier_id)||!Array.isArray(items)||!items.length)
   return fail(res,'Supplier and items required.');

  const purchase=await withTransaction(async c=>{
   const sup=await c.query('SELECT id FROM suppliers WHERE id=$1',[supplier_id]);
   if(!sup.rows[0]) throw new Error('Supplier not found.');
   const p=(await c.query(
    'INSERT INTO pharmacy_purchases(supplier_id,user_id) VALUES($1,$2) RETURNING *',
    [supplier_id,req.user.id])).rows[0];
   let total=0;

   for(const x of items) {
    if(!positive(x.medicine_id)||!positive(x.quantity)||!x.batch_no||
       !x.expiry_date||Number(x.purchase_price)<0||
       Number(x.mrp)<Number(x.purchase_price))
       throw new Error('Invalid purchase details.');
    if(x.expiry_date<new Date().toISOString().slice(0,10))
       throw new Error('Expired stock cannot be purchased.');

    const med=await c.query('SELECT id FROM medicines WHERE id=$1 AND is_active=TRUE',[x.medicine_id]);
    if(!med.rows[0]) throw new Error('Active medicine not found.');

    const b=(await c.query(`INSERT INTO medicine_batches
     (medicine_id,supplier_id,batch_no,expiry_date,purchase_price,mrp,quantity)
     VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
     [x.medicine_id,supplier_id,x.batch_no,x.expiry_date,x.purchase_price,x.mrp,x.quantity])).rows[0];

    await c.query(`INSERT INTO pharmacy_purchase_items
     (purchase_id,medicine_id,batch_id,quantity,purchase_price)
     VALUES($1,$2,$3,$4,$5)`,
     [p.id,x.medicine_id,b.id,x.quantity,x.purchase_price]);

    await c.query(`INSERT INTO inventory_transactions
     (batch_id,type,quantity_change,reference_type,reference_id,user_id)
     VALUES($1,'PURCHASE',$2,'purchase',$3,$4)`,
     [b.id,x.quantity,p.id,req.user.id]);

    total+=Number(x.quantity)*Number(x.purchase_price);
   }
   return (await c.query('UPDATE pharmacy_purchases SET total=$1 WHERE id=$2 RETURNING *',[total,p.id])).rows[0];
  });
  res.status(201).json({message:'Purchase saved and stock updated',purchase});
 } catch(e){next(e);}
});

// Customer and supplier returns
router.post('/returns', async (req,res,next) => {
 try {
  const {return_type,quantity}=req.body;
  if(!['CUSTOMER','SUPPLIER'].includes(return_type)||!positive(quantity))
   return fail(res,'Invalid return details.');
  if(return_type==='SUPPLIER' && req.user.role!=='ADMIN')
   return res.status(403).json({error:'Admin access required.'});

  const result=await withTransaction(async c=>{
   let batchId;
   if(return_type==='CUSTOMER') {
    if(!positive(req.body.sale_item_id)) throw new Error('Sale item ID required.');
    const item=(await c.query(`SELECT si.*,b.expiry_date
     FROM pharmacy_sale_items si JOIN medicine_batches b ON b.id=si.batch_id
     WHERE si.id=$1 FOR UPDATE OF si,b`,[req.body.sale_item_id])).rows[0];
    if(!item) throw new Error('Sale item not found.');
    if(Number(quantity)>Number(item.quantity)-Number(item.returned_quantity))
     throw new Error('Return quantity exceeds remaining sale quantity.');
    if(item.expiry_date<new Date().toISOString().slice(0,10))
     throw new Error('Expired batch cannot be restored to sellable stock.');
    batchId=item.batch_id;
    await c.query('UPDATE pharmacy_sale_items SET returned_quantity=returned_quantity+$1 WHERE id=$2',[quantity,item.id]);
    await c.query('UPDATE medicine_batches SET quantity=quantity+$1 WHERE id=$2',[quantity,batchId]);
   } else {
    if(!positive(req.body.batch_id)) throw new Error('Batch ID required.');
    const b=(await c.query('SELECT * FROM medicine_batches WHERE id=$1 FOR UPDATE',[req.body.batch_id])).rows[0];
    if(!b||Number(quantity)>Number(b.quantity)) throw new Error('Invalid batch or insufficient stock.');
    batchId=b.id;
    await c.query('UPDATE medicine_batches SET quantity=quantity-$1 WHERE id=$2',[quantity,batchId]);
   }

   const r=(await c.query(`INSERT INTO pharmacy_returns
    (return_type,sale_item_id,batch_id,quantity,user_id)
    VALUES($1,$2,$3,$4,$5) RETURNING *`,
    [return_type,return_type==='CUSTOMER'?req.body.sale_item_id:null,batchId,quantity,req.user.id])).rows[0];

   await c.query(`INSERT INTO inventory_transactions
    (batch_id,type,quantity_change,reference_type,reference_id,user_id)
    VALUES($1,$2,$3,'return',$4,$5)`,
    [batchId,return_type==='CUSTOMER'?'CUSTOMER_RETURN':'SUPPLIER_RETURN',
     return_type==='CUSTOMER'?Number(quantity):-Number(quantity),r.id,req.user.id]);
   return r;
  });
  res.status(201).json({message:'Return saved',return:result});
 } catch(e){next(e);}
});

module.exports=router;
