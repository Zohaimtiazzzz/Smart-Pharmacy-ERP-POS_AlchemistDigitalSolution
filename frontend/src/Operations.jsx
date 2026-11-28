import {useEffect,useState} from "react";

const API=import.meta.env.VITE_API_URL||"http://localhost:4000/api";

async function api(path,options={}) {
 const token=sessionStorage.getItem("mednex_token");
 const r=await fetch(API+path,{
  ...options,
  headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`,...options.headers}
 });
 const data=await r.json().catch(()=>({}));
 if(!r.ok) throw new Error(data.error||data.message||"Request failed");
 return data;
}

const panel={background:"#fff",padding:20,border:"1px solid #e5eaf0",borderRadius:12,marginBottom:18};
const button={background:"#159b83",color:"#fff",border:0,padding:"11px 16px",borderRadius:7,cursor:"pointer",margin:"5px"};
const small={color:"#64748b",fontSize:13};

export default function Operations({page,isAdmin,onDone}) {
 const [meds,setMeds]=useState([]);
 const [batches,setBatches]=useState([]);
 const [suppliers,setSuppliers]=useState([]);
 const [sales,setSales]=useState([]);
 const [saleItems,setSaleItems]=useState([]);
 const [purchases,setPurchases]=useState([]);
 const [returns,setReturns]=useState([]);
 const [msg,setMsg]=useState("");
 const [busy,setBusy]=useState(false);

 async function refresh(){
  const [m,b,s,sa,si,p,r]=await Promise.all([
   api("/medicines?limit=200"),
   api("/batches?status=all&limit=200"),
   api("/suppliers"),
   api("/operations/sales"),
   api("/operations/sale-items"),
   api("/operations/purchases"),
   api("/operations/returns")
  ]);
  setMeds(m.data||[]);setBatches(b.data||[]);setSuppliers(s.data||[]);
  setSales(sa.data||[]);setSaleItems(si.data||[]);
  setPurchases(p.data||[]);setReturns(r.data||[]);
 }

 useEffect(()=>{refresh().catch(e=>setMsg(e.message));},[]);

 async function run(fn){
  setBusy(true);setMsg("");
  try {
   const r=await fn();
   setMsg(r.message||"Saved successfully.");
   await refresh();
   if(onDone) onDone();
  } catch(e){setMsg(e.message);}
  finally{setBusy(false);}
 }

 const ask=(label)=>window.prompt(label);
 const medList=meds.map(m=>`${m.id}: ${m.name}`).join("\n");
 const supplierList=suppliers.map(s=>`${s.id}: ${s.name}`).join("\n");
 const batchList=batches.map(b=>`${b.id}: ${b.medicine_name} / ${b.batch_no} / Stock ${b.quantity}`).join("\n");

 return <section style={panel}>
  <h2>{page}</h2>
  <p style={small}>Connected to MEDNEX database.</p>

  {page==="Point of Sale"&&<>
   <b>Medicines</b><pre style={small}>{medList||"No medicines found"}</pre>
   <button style={button} disabled={busy} onClick={()=>run(async()=>{
    const medicine_id=Number(ask("Medicine ID:"));
    const quantity=Number(ask("Quantity:"));
    if(!medicine_id||!quantity)throw Error("Enter valid medicine ID and quantity.");
    const customer=ask("Customer ID (optional, blank for walk-in):");
    const r=await api("/operations/sales",{method:"POST",body:JSON.stringify({
     items:[{medicine_id,quantity}],customer_id:customer?Number(customer):null
    })});
    return {message:`Sale #${r.sale.id} completed. Total Rs ${r.sale.total}`};
   })}>New Sale / Checkout</button>
   <h3>Recent Sales</h3>
   {sales.map(s=><p key={s.id}>Sale #{s.id} — Rs {s.total}</p>)}
  </>}

  {page==="Purchases"&&<>
   <b>Suppliers</b><pre style={small}>{supplierList||"No suppliers found"}</pre>
   <b>Medicines</b><pre style={small}>{medList||"No medicines found"}</pre>
   {isAdmin&&<button style={button} disabled={busy} onClick={()=>run(async()=>{
    const supplier_id=Number(ask("Supplier ID:"));
    const medicine_id=Number(ask("Medicine ID:"));
    const batch_no=ask("Batch number:");
    const expiry_date=ask("Expiry date YYYY-MM-DD:");
    const quantity=Number(ask("Quantity:"));
    const purchase_price=Number(ask("Purchase price:"));
    const mrp=Number(ask("MRP:"));
    if(!supplier_id||!medicine_id||!batch_no||!expiry_date||!quantity)throw Error("Complete all required fields.");
    const r=await api("/operations/purchases",{method:"POST",body:JSON.stringify({
     supplier_id,items:[{medicine_id,batch_no,expiry_date,quantity,purchase_price,mrp}]
    })});
    return {message:`Purchase #${r.purchase.id} saved. Total Rs ${r.purchase.total}`};
   })}>Add Purchase / Stock</button>}
   {!isAdmin&&<p>Admin access required.</p>}
   <h3>Recent Purchases</h3>
   {purchases.map(p=><p key={p.id}>Purchase #{p.id} — {p.supplier_name} — Rs {p.total}</p>)}
  </>}

  {page==="Returns"&&<>
   <b>Recent sale items</b>
   {saleItems.map(x=><p key={x.id} style={small}>Item ID {x.id}: {x.medicine_name}, Sale #{x.sale_id}, sold {x.quantity}, returned {x.returned_quantity}</p>)}
   <button style={button} disabled={busy} onClick={()=>run(async()=>{
    const sale_item_id=Number(ask("Original sale item ID:"));
    const quantity=Number(ask("Return quantity:"));
    if(!sale_item_id||!quantity)throw Error("Enter valid IDs and quantity.");
    return await api("/operations/returns",{method:"POST",body:JSON.stringify({return_type:"CUSTOMER",sale_item_id,quantity})});
   })}>Customer Return</button>
   {isAdmin&&<button style={button} disabled={busy} onClick={()=>run(async()=>{
    const batch_id=Number(ask("Batch ID:"));
    const quantity=Number(ask("Return quantity:"));
    if(!batch_id||!quantity)throw Error("Enter valid IDs and quantity.");
    return await api("/operations/returns",{method:"POST",body:JSON.stringify({return_type:"SUPPLIER",batch_id,quantity})});
   })}>Supplier Return</button>}
   <h3>Available batches</h3><pre style={small}>{batchList||"No batches found"}</pre>
   <h3>Return history</h3>
   {returns.map(r=><p key={r.id}>Return #{r.id} — {r.return_type} — {r.medicine_name} — Qty {r.quantity}</p>)}
  </>}

  {msg&&<p style={{background:"#eef8f4",padding:12,borderRadius:7,color:"#176b56"}}>{msg}</p>}
 </section>;
}
