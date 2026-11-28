import { useEffect, useState } from "react";
import {
  LayoutDashboard, Pill, Boxes, ShoppingCart, Truck,
  Users, FileText, RotateCcw, ScanLine, LogOut,
  RefreshCw, Plus, Search, AlertTriangle
} from "lucide-react";
import "./index.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const token = sessionStorage.getItem("mednex_token");
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.message || result.error || `Error ${response.status}`);
  return result;
}

const navigation = [
  ["Dashboard", LayoutDashboard],
  ["Medicines", Pill],
  ["Inventory", Boxes],
  ["Categories", FileText],
  ["Suppliers", Truck],
  ["Customers", Users],
  ["Stock Transactions", RefreshCw],
  ["Point of Sale", ShoppingCart],
  ["Purchases", FileText],
  ["Returns", RotateCcw],
  ["Reports", FileText],
  ["AI Invoice Scanner", ScanLine]
];

const emptyData = {
  medicines: [], batches: [], categories: [],
  suppliers: [], customers: [], transactions: []
};

const styles = {
  app: { display: "flex", minHeight: "100vh", background: "#f5f7fb", color: "#202b3c", fontFamily: "Arial,sans-serif" },
  sidebar: { width: 245, background: "#142b3b", color: "white", padding: 22, display: "flex", flexDirection: "column", flexShrink: 0 },
  brand: { display: "flex", alignItems: "center", gap: 12, marginBottom: 35, fontSize: 18 },
  logo: { background: "#16a085", color: "white", width: 55, height: 55, borderRadius: 14, display: "grid", placeItems: "center", fontSize: 27, fontWeight: "bold" },
  logoSmall: { background: "#16a085", width: 38, height: 38, borderRadius: 10, display: "grid", placeItems: "center", fontWeight: "bold", fontSize: 21 },
  menuTitle: { color: "#91a5b4", fontSize: 11, letterSpacing: 1.5, marginBottom: 12 },
  navButton: { border: 0, background: "transparent", color: "#c4d1d9", padding: "12px 10px", display: "flex", alignItems: "center", gap: 12, textAlign: "left", borderRadius: 8, marginBottom: 4, cursor: "pointer", fontSize: 14 },
  activeNav: { background: "#1caa91", color: "white" },
  sidebarBottom: { marginTop: "auto", borderTop: "1px solid #38505e", paddingTop: 18, display: "flex", alignItems: "center", gap: 10, fontSize: 12 },
  avatar: { width: 35, height: 35, borderRadius: "50%", background: "#1caa91", display: "grid", placeItems: "center", fontWeight: "bold" },
  logout: { border: 0, color: "white", background: "transparent", cursor: "pointer" },
  main: { flex: 1, padding: "25px 32px", minWidth: 0 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #e2e8f0", paddingBottom: 18, marginBottom: 25 },
  headerRight: { display: "flex", alignItems: "center", gap: 18, color: "#64748b", fontSize: 13 },
  refreshButton: { display: "flex", alignItems: "center", gap: 7, border: "1px solid #dbe3ea", background: "white", padding: "9px 13px", borderRadius: 7, cursor: "pointer" },
  subtext: { color: "#718096", fontSize: 13 },
  cards: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 18, margin: "25px 0" },
  statCard: { background: "white", border: "1px solid #e5eaf0", borderRadius: 12, padding: 20 },
  panel: { background: "white", border: "1px solid #e5eaf0", borderRadius: 12, padding: 22, marginBottom: 22 },
  listRow: { display: "flex", justifyContent: "space-between", padding: 12, borderBottom: "1px solid #edf0f4" },
  tableHeading: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 15, marginBottom: 15 },
  primaryButton: { width: "100%", background: "#159b83", color: "white", padding: 13, border: 0, borderRadius: 7, fontWeight: "bold", cursor: "pointer", marginTop: 15 },
  primarySmall: { background: "#159b83", color: "white", padding: "10px 14px", border: 0, borderRadius: 7, display: "flex", gap: 7, alignItems: "center", cursor: "pointer" },
  searchBox: { display: "flex", gap: 10, alignItems: "center", border: "1px solid #dfe6ed", borderRadius: 7, padding: "9px 12px", marginBottom: 18, maxWidth: 400 },
  table: { borderCollapse: "collapse", width: "100%", fontSize: 13, textAlign: "left" },
  input: { width: "100%", boxSizing: "border-box", border: "1px solid #d5dee7", padding: 12, borderRadius: 7, fontSize: 14 },
  label: { display: "block", fontSize: 13, margin: "15px 0 7px", fontWeight: "bold" },
  loginPage: { minHeight: "100vh", display: "grid", placeItems: "center", background: "#edf3f6", fontFamily: "Arial,sans-serif" },
  loginCard: { width: "min(390px,85vw)", background: "white", padding: 35, borderRadius: 14, boxShadow: "0 8px 35px #142b3b15" },
  hint: { color: "#718096", fontSize: 12, marginTop: 18 },
  error: { color: "#c0392b", fontSize: 13 },
  warning: { display: "flex", gap: 10, background: "#fff5dd", color: "#8a5b00", padding: 13, borderRadius: 8, marginBottom: 18 },
  warningText: { color: "#a16207", fontSize: 13 },
  loading: { padding: 50, textAlign: "center" }
};

function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@mednex.demo");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      if (!result.token) throw new Error("Login token nahi mila.");
      sessionStorage.setItem("mednex_token", result.token);
      onLogin(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return <div style={styles.loginPage}>
    <form onSubmit={submit} style={styles.loginCard}>
      <div style={styles.logo}>M</div>
      <h1>MEDNEX</h1>
      <p style={styles.subtext}>Pharmacy Management System</p>
      <h2>Welcome back</h2>
      <label style={styles.label}>Email address</label>
      <input style={styles.input} type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      <label style={styles.label}>Password</label>
      <input style={styles.input} type="password" value={password} onChange={e => setPassword(e.target.value)} required />
      {error && <p style={styles.error}>{error}</p>}
      <button style={styles.primaryButton} disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
      <p style={styles.hint}>Demo admin account</p>
    </form>
  </div>;
}

function Stat({ title, value }) {
  return <div style={styles.statCard}><p>{title}</p><h2>{value}</h2></div>;
}

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [page, setPage] = useState("Dashboard");
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const isAdmin = user?.role === "ADMIN";

  useEffect(() => {
    if (!sessionStorage.getItem("mednex_token")) {
      setChecking(false);
      return;
    }
    request("/auth/me")
      .then(result => setUser(result.user || result))
      .catch(() => sessionStorage.removeItem("mednex_token"))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  async function loadData() {
    setLoading(true);
    setError("");
    const endpoints = [
      ["medicines", "/medicines?active=all&limit=200"],
      ["batches", "/batches?status=all&limit=200"],
      ["categories", "/categories"],
      ["suppliers", "/suppliers"],
      ["customers", "/customers"],
      ["transactions", "/stock/transactions?limit=100"]
    ];
    const updated = { ...emptyData };
    const results = await Promise.allSettled(endpoints.map(async ([key, path]) => {
      const result = await request(path);
      updated[key] = Array.isArray(result) ? result : (result.data || []);
    }));
    setData(updated);
    if (results.some(x => x.status === "rejected")) {
      setError("Kuch records load nahi hue. Backend permissions check karein.");
    }
    setLoading(false);
  }

  function logout() {
    sessionStorage.removeItem("mednex_token");
    setUser(null);
    setData(emptyData);
    setPage("Dashboard");
  }

  async function addRecord(type) {
    try {
      let path = "";
      let payload = {};

      if (type === "categories") {
        const name = prompt("Category name:");
        if (!name) return;
        path = "/categories";
        payload = { name, description: prompt("Description (optional):") || "" };
      } else if (type === "medicines") {
        const name = prompt("Medicine name:");
        if (!name) return;
        const category_id = Number(prompt("Category ID:"));
        if (!category_id) return alert("Valid Category ID enter karein.");
        path = "/medicines";
        payload = {
          name,
          generic_name: prompt("Generic name (optional):") || "",
          category_id,
          barcode: prompt("Barcode (optional):") || "",
          tax_rate: 0,
          low_stock_threshold: 10,
          expiry_alert_days: 30
        };
      } else if (type === "suppliers" || type === "customers") {
        const name = prompt("Name:");
        if (!name) return;
        path = `/${type}`;
        payload = {
          name,
          phone: prompt("Phone (optional):") || "",
          email: prompt("Email (optional):") || ""
        };
        if (type === "suppliers") payload.address = prompt("Address (optional):") || "";
      } else if (type === "stock") {
        const medicine_id = Number(prompt("Medicine ID:"));
        const batch_no = prompt("Batch number:");
        const expiry_date = prompt("Expiry date YYYY-MM-DD:");
        const quantity = Number(prompt("Quantity:"));
        const purchase_price = Number(prompt("Purchase price:"));
        const mrp = Number(prompt("MRP:"));
        if (!medicine_id || !batch_no || !expiry_date || !quantity || mrp < purchase_price) {
          return alert("Stock details sahi enter karein.");
        }
        path = "/stock/manual";
        payload = { medicine_id, batch_no, expiry_date, quantity, purchase_price, mrp };
      }

      if (!path) return;
      await request(path, { method: "POST", body: JSON.stringify(payload) });
      alert("Record save ho gaya.");
      loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  if (checking) return <div style={styles.loading}>MEDNEX load ho raha hai...</div>;
  if (!user) return <Login onLogin={setUser} />;

  const titles = {
    Medicines: ["medicines", "Medicine"],
    Inventory: ["batches", "Batch"],
    Categories: ["categories", "Category"],
    Suppliers: ["suppliers", "Supplier"],
    Customers: ["customers", "Customer"],
    "Stock Transactions": ["transactions", "Transaction"]
  };

  const selected = titles[page];
  const records = selected ? data[selected[0]] : [];
  const filtered = records.filter(item => JSON.stringify(item).toLowerCase().includes(search.toLowerCase()));
  const cols = filtered.length ? Object.keys(filtered[0]).filter(k => k !== "password_hash").slice(0, 9) : [];

  const missing = {
    "Point of Sale": "POS checkout aur FEFO sales backend abhi implement nahi hua.",
    Purchases: "Purchase Orders aur supplier invoice processing backend abhi implement nahi hua.",
    Returns: "Customer aur supplier returns backend abhi implement nahi hua.",
    Reports: "Sales aur financial reports backend abhi implement nahi hua.",
    "AI Invoice Scanner": "AI invoice scanning aur bill-to-stock reconciliation abhi implement nahi hui."
  };

  return <div style={styles.app}>
    <aside style={styles.sidebar}>
      <div style={styles.brand}><div style={styles.logoSmall}>M</div><div><b>MEDNEX</b><small style={{ display: "block" }}>PHARMACY ERP</small></div></div>
      <p style={styles.menuTitle}>MAIN MENU</p>
      {navigation.map(([label, Icon]) => <button key={label} onClick={() => { setPage(label); setSearch(""); }} style={{ ...styles.navButton, ...(page === label ? styles.activeNav : {}) }}><Icon size={18} />{label}</button>)}
      <div style={styles.sidebarBottom}>
        <div style={styles.avatar}>{user.name?.[0] || "U"}</div>
        <div style={{ flex: 1 }}><b>{user.name}</b><small style={{ display: "block" }}>{user.role}</small></div>
        <button onClick={logout} style={styles.logout}><LogOut size={18} /></button>
      </div>
    </aside>

    <main style={styles.main}>
      <header style={styles.header}>
        <div><h2 style={{ margin: 0 }}>{page}</h2><p style={styles.subtext}>Pharmacy Management System</p></div>
        <div style={styles.headerRight}><span>{user.email}</span><button onClick={loadData} style={styles.refreshButton}><RefreshCw size={17} /> Refresh</button></div>
      </header>

      {error && <div style={styles.warning}><AlertTriangle size={18} />{error}</div>}

      {page === "Dashboard" && <>
        <h2>Good day, {user.name || "User"}</h2>
        <p style={styles.subtext}>Live pharmacy overview</p>
        <div style={styles.cards}>
          <Stat title="Total Medicines" value={data.medicines.length} />
          <Stat title="Inventory Batches" value={data.batches.length} />
          <Stat title="Categories" value={data.categories.length} />
          <Stat title="Suppliers" value={data.suppliers.length} />
        </div>
        <section style={styles.panel}>
          <h3>Low Stock Alerts</h3>
          {data.medicines.filter(m => Number(m.available_stock || 0) <= Number(m.low_stock_threshold || 10)).length === 0
            ? <p>No low-stock alerts found.</p>
            : data.medicines.filter(m => Number(m.available_stock || 0) <= Number(m.low_stock_threshold || 10)).slice(0, 10).map(m =>
              <div key={m.id} style={styles.listRow}><span>{m.name}</span><b>{m.available_stock ?? 0} available</b></div>)}
        </section>
        <section style={styles.panel}>
          <h3>System Status</h3>
          <p>Login: Connected</p>
          <p>API data: Loaded from backend</p>
          <p style={styles.warningText}>Sales figures are not displayed because POS sales backend is not implemented.</p>
        </section>
      </>}

      {selected && <section style={styles.panel}>
        <div style={styles.tableHeading}>
          <div><h3>{page} Records</h3><p style={styles.subtext}>{records.length} records loaded</p></div>
          {((isAdmin && ["medicines", "categories", "suppliers"].includes(selected[0])) || selected[0] === "customers" || (isAdmin && page === "Inventory")) &&
            <button style={styles.primarySmall} onClick={() => addRecord(page === "Inventory" ? "stock" : selected[0])}><Plus size={16} />Add {page === "Inventory" ? "Stock" : selected[1]}</button>}
        </div>
        <div style={styles.searchBox}><Search size={17} /><input style={{ border: 0, outline: 0, width: "100%" }} value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${page}...`} /></div>
        {loading ? <p>Loading...</p> : filtered.length === 0 ? <p style={styles.subtext}>No records found.</p> :
          <div style={{ overflowX: "auto" }}><table style={styles.table}>
            <thead><tr>{cols.map(col => <th key={col} style={{ padding: 12, borderBottom: "1px solid #ddd" }}>{col.replaceAll("_", " ")}</th>)}</tr></thead>
            <tbody>{filtered.map((item, i) => <tr key={item.id || i}>{cols.map(col => <td key={col} style={{ padding: 12, borderBottom: "1px solid #eee" }}>{item[col] == null ? "-" : typeof item[col] === "object" ? JSON.stringify(item[col]) : String(item[col])}</td>)}</tr>)}</tbody>
          </table></div>}
      </section>}

      {missing[page] && <section style={styles.panel}>
        <AlertTriangle size={28} />
        <h2>{page} module</h2>
        <p>{missing[page]}</p>
        <p style={styles.warningText}>Is module ko functional banane ke liye backend aur database implementation zaroori hai.</p>
      </section>}
    </main>
  </div>;
}

export default App;
