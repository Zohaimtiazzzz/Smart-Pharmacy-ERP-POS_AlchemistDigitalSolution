@'
import { useState } from 'react';
import {
  LayoutDashboard, Pill, Boxes, ShoppingCart, Truck,
  Users, FileText, RotateCcw, Bell, Search, Menu,
  ChevronDown, TrendingUp, TrendingDown, Package,
  AlertTriangle, CalendarDays, ArrowUpRight, Plus,
  Activity, Settings, LogOut, ScanLine, Clock
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, CartesianGrid
} from 'recharts';
import './index.css';

const salesData = [
  { day: 'Mon', sales: 4200 },
  { day: 'Tue', sales: 5800 },
  { day: 'Wed', sales: 4600 },
  { day: 'Thu', sales: 7200 },
  { day: 'Fri', sales: 6100 },
  { day: 'Sat', sales: 8900 },
  { day: 'Sun', sales: 7600 },
];

const transactions = [
  { id: 'INV-2048', customer: 'Ahmed Khan', date: 'Today, 10:42 AM', amount: 'Rs. 2,450', status: 'Completed' },
  { id: 'INV-2047', customer: 'Sara Ali', date: 'Today, 10:18 AM', amount: 'Rs. 1,850', status: 'Completed' },
  { id: 'INV-2046', customer: 'Usman Tariq', date: 'Today, 09:56 AM', amount: 'Rs. 3,200', status: 'Pending' },
  { id: 'INV-2045', customer: 'Ayesha Malik', date: 'Today, 09:30 AM', amount: 'Rs. 950', status: 'Completed' },
];

const navigation = [
  { title: 'OVERVIEW' },
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Point of Sale', icon: ShoppingCart },
  { label: 'Medicines', icon: Pill },
  { label: 'Inventory', icon: Boxes },
  { title: 'MANAGEMENT' },
  { label: 'Purchases', icon: Truck },
  { label: 'Suppliers', icon: Users },
  { label: 'Customers', icon: Users },
  { label: 'Returns', icon: RotateCcw },
  { title: 'INSIGHTS' },
  { label: 'Reports', icon: FileText },
  { label: 'AI Invoice Scanner', icon: ScanLine },
];

function App() {
  const [active, setActive] = useState('Dashboard');
  const [menuOpen, setMenuOpen] = useState(false);

  const stats = [
    { label: "Today's Sales", value: 'Rs. 48,250', change: '+12.8%', positive: true, icon: TrendingUp, color: 'teal' },
    { label: 'Total Medicines', value: '1,284', change: '+4.2%', positive: true, icon: Pill, color: 'blue' },
    { label: 'Inventory Value', value: 'Rs. 8.4M', change: '+6.5%', positive: true, icon: Boxes, color: 'purple' },
    { label: 'Low Stock Items', value: '18', change: 'Needs attention', positive: false, icon: AlertTriangle, color: 'orange' },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>        <div className="brand">
          <div className="brand-icon"><Activity size={24} /></div>
          <div>
            <h2>MEDNEX</h2>
            <span>PHARMACY ERP</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav>
          {navigation.map((item, index) =>
            item.title ? (
              <div className="nav-heading" key={index}>{item.title}</div>
            ) : (
              <button
                key={item.label}
                className={`nav-item ${active === item.label ? 'active' : ''}`}
                onClick={() => { setActive(item.label); setMenuOpen(false); }}
              >
                <item.icon size={19} />
                <span>{item.label}</span>
                {item.label === 'AI Invoice Scanner' && <span className="ai-tag">AI</span>}
              </button>
            )
          )}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => setActive('Settings')}>
            <Settings size={19} /><span>Settings</span>
          </button>
          <div className="profile">
            <div className="avatar">A</div>
            <div className="profile-info">
              <strong>Admin User</strong>
              <span>Administrator</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>
              <Menu size={22} />
            </button>
            <div>
              <div className="breadcrumb">Workspace / <strong>{active}</strong></div>
              <h1>{active === 'Dashboard' ? 'Dashboard Overview' : active}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <span>? K</span>
            </div>
            <button className="icon-button notification">
              <Bell size={19} /><i></i>
            </button>
            <div className="top-user">
              <div className="avatar">A</div>
              <div><strong>Admin</strong><span>Administrator</span></div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        {active === 'Dashboard' ? (
          <div className="dashboard">
            <div className="welcome-row">
              <div>
                <h2>Good morning, Admin ??</h2>
                <p>Here's what's happening at your pharmacy today.</p>
              </div>
              <div className="date-pill"><CalendarDays size={16} /> November 28, 2026</div>
            </div>

            <section className="stats-grid">
              {stats.map((stat) => (
                <div className="stat-card" key={stat.label}>
                  <div className="stat-top">
                    <span>{stat.label}</span>
                    <div className={`stat-icon ${stat.color}`}><stat.icon size={20} /></div>
                  </div>
                  <h2>{stat.value}</h2>
                  <div className={`stat-change ${stat.positive ? 'positive' : 'warning'}`}>
                    {stat.positive ? <TrendingUp size={14} /> : <AlertTriangle size={14} />}
                    {stat.change}
                    {stat.positive && <span> vs last week</span>}
                  </div>
                </div>
              ))}
            </section>

            <section className="middle-grid">
              <div className="panel sales-panel">
                <div className="panel-heading">
                  <div><h3>Sales Overview</h3><p>Weekly sales performance</p></div>
                  <button className="select-button">This Week <ChevronDown size={15} /></button>
                </div>
                <div className="sales-total">
                  <strong>Rs. 42,850</strong>
                  <span><TrendingUp size={14} /> 8.4%</span>
                </div>
                <div className="chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesData}>
                      <defs>
                        <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0d9488" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#edf0f3" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#87919e', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#87919e', fontSize: 11 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="sales" stroke="#0d9488" strokeWidth={3} fill="url(#salesGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel inventory-panel">
                <div className="panel-heading">
                  <div><h3>Inventory Health</h3><p>Current stock status</p></div>
                  <button className="more-button"></button>
                </div>
                <div className="inventory-circle">
                  <div className="circle-inner"><strong>1,284</strong><span>Total Items</span></div>
                </div>
                <div className="inventory-legend">
                  <div><i className="dot green"></i><span>In Stock</span><strong>1,180</strong></div>
                  <div><i className="dot orange"></i><span>Low Stock</span><strong>18</strong></div>
                  <div><i className="dot red"></i><span>Expiring Soon</span><strong>86</strong></div>
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel transactions-panel">
                <div className="panel-heading">
                  <div><h3>Recent Transactions</h3><p>Latest pharmacy sales</p></div>
                  <button className="view-all" onClick={() => setActive('Reports')}>View all <ArrowUpRight size={15} /></button>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>INVOICE</th><th>CUSTOMER</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead>
                    <tbody>
                      {transactions.map((t) => (
                        <tr key={t.id}>
                          <td className="invoice-id">{t.id}</td>
                          <td>{t.customer}</td>
                          <td className="date-cell">{t.date}</td>
                          <td className="amount-cell">{t.amount}</td>                          <td><span className={`status ${t.status.toLowerCase()}`}>{t.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel alerts-panel">
                <div className="panel-heading">
                  <div><h3>Stock Alerts</h3><p>Items requiring attention</p></div>
                  <span className="alert-count">3</span>
                </div>
                <div className="alert-item">
                  <div className="alert-icon orange-bg"><Package size={18} /></div>
                  <div><strong>Panadol 500mg</strong><span>Only 5 units remaining</span></div>
                  <span className="alert-level">Low</span>
                </div>
                <div className="alert-item">
                  <div className="alert-icon red-bg"><Clock size={18} /></div>
                  <div><strong>Augmentin 625mg</strong><span>Expires in 12 days</span></div>
                  <span className="alert-level danger">Expiry</span>
                </div>
                <div className="alert-item">
                  <div className="alert-icon orange-bg"><Package size={18} /></div>
                  <div><strong>Brufen 400mg</strong><span>Only 8 units remaining</span></div>
                  <span className="alert-level">Low</span>
                </div>
                <button className="all-alerts" onClick={() => setActive('Inventory')}>View all alerts <ArrowUpRight size={15} /></button>
              </div>
            </section>

            <div className="footer-note">
              <span>MEDNEX Pharmacy Management System</span>
              <span>Dashboard preview · Demo data</span>
            </div>
          </div>
        ) : (
          <div className="placeholder-page">
            <div className="placeholder-icon"><Boxes size={32} /></div>
            <h2>{active}</h2>
            <p>This module is ready for development and backend integration.</p>
            <button onClick={() => setActive('Dashboard')}>Back to Dashboard</button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
'@ | Set-Content .\src\App.jsx -Encoding utf8

@'
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

:root {
  font-family: 'DM Sans', sans-serif;
  color: #202b3c;
  background: #f5f7fa;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  font-optical-sizing: auto;
}

* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; min-height: 100vh; }
button, input { font: inherit; }
button { cursor: pointer; }

.app-shell { display: flex; min-height: 100vh; }

.sidebar {
  width: 250px; background: #14283b; color: #c2d0dc;
  padding: 25px 16px 18px; display: flex; flex-direction: column;
  flex-shrink: 0;
}
.brand { display: flex; align-items: center; gap: 12px; padding: 0 9px 34px; }
.brand-icon { width: 43px; height: 43px; border-radius: 12px; background: #0d9488; display: grid; place-items: center; color: white; }
.brand h2 { margin: 0; color: white; font-size: 21px; letter-spacing: 1.3px; font-weight: 800; }
.brand span { font-size: 9px; letter-spacing: 2px; color: #9eb2c2; }
.sidebar-label, .nav-heading { font-size: 10px; font-weight: 700; letter-spacing: 1.5px; color: #71899c; padding: 0 12px; margin: 10px 0 12px; }
.nav-heading { margin-top: 27px; }
.sidebar nav { flex: 1; }
.nav-item { width: 100%; border: 0; display: flex; align-items: center; gap: 13px; padding: 11px 13px; border-radius: 8px; color: #aebfcd; background: transparent; font-size: 13px; text-align: left; margin: 3px 0; transition: .2s; }
.nav-item:hover { background: #20394e; color: white; }
.nav-item.active { background: #0d9488; color: white; font-weight: 600; box-shadow: 0 5px 14px #071d2d55; }
.ai-tag { margin-left: auto; font-size: 9px; padding: 2px 6px; border-radius: 4px; background: #294c62; color: #8de0d3; }
.sidebar-bottom { border-top: 1px solid #2b4052; padding-top: 14px; }.profile { display: flex; align-items: center; gap: 10px; padding: 17px 5px 0; }
.avatar { height: 34px; width: 34px; border-radius: 50%; background: #d9f0eb; color: #087d72; display: grid; place-items: center; font-weight: 700; font-size: 13px; flex-shrink: 0; }
.profile-info, .top-user > div:nth-child(2) { display: flex; flex-direction: column; flex: 1; gap: 3px; }
.profile-info strong { font-size: 12px; color: white; }
.profile-info span { font-size: 10px; color: #8da4b5; }

.main-content { flex: 1; min-width: 0; }
.topbar { height: 82px; background: white; border-bottom: 1px solid #e9edf1; display: flex; align-items: center; justify-content: space-between; padding: 0 34px; }
.topbar-left, .topbar-actions { display: flex; align-items: center; gap: 18px; }
.breadcrumb { font-size: 11px; color: #8994a2; margin-bottom: 4px; }
.breadcrumb strong { color: #455365; font-weight: 600; }
.topbar h1 { margin: 0; font-size: 19px; color: #1b2939; font-weight: 700; }
.search-box { height: 38px; width: 230px; border: 1px solid #e7ebef; border-radius: 7px; display: flex; align-items: center; gap: 8px; padding: 0 10px; color: #84909c; }
.search-box input { border: 0; outline: 0; width: 100%; font-size: 11px; }
.search-box > span { white-space: nowrap; font-size: 10px; background: #f2f4f6; padding: 3px 5px; border-radius: 4px; }
.icon-button { position: relative; border: 1px solid #e8edf0; border-radius: 8px; background: white; width: 38px; height: 38px; color: #5d6b7b; display: grid; place-items: center; }
.notification i { position: absolute; right: 8px; top: 7px; height: 7px; width: 7px; background: #ed786d; border: 1px solid white; border-radius: 50%; }
.top-user { display: flex; align-items: center; gap: 9px; }
.top-user strong { font-size: 11px; color: #27374a; }
.top-user span { font-size: 10px; color: #8b96a2; }
.top-user > svg { color: #8793a0; }
.mobile-menu { display: none; background: transparent; border: 0; color: #34495e; }

.dashboard { padding: 27px 34px; max-width: 1600px; margin: auto; }
.welcome-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.welcome-row h2 { font-size: 20px; margin: 0 0 5px; color: #202d3d; }.welcome-row p { color: #8b96a3; font-size: 12px; margin: 0; }
.date-pill { border: 1px solid #e5eaee; background: white; color: #647284; border-radius: 7px; padding: 9px 12px; display: flex; align-items: center; gap: 8px; font-size: 11px; }

.stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 17px; }
.stat-card, .panel { background: white; border: 1px solid #e9edf1; border-radius: 10px; }
.stat-card { padding: 18px 19px; min-height: 137px; }
.stat-top { display: flex; align-items: center; justify-content: space-between; color: #7d8996; font-size: 11px; font-weight: 500; }
.stat-icon { height: 36px; width: 36px; border-radius: 9px; display: grid; place-items: center; }
.stat-icon.teal { color: #0d9488; background: #e7f6f3; }
.stat-icon.blue { color: #4389d8; background: #edf4fc; }
.stat-icon.purple { color: #8872d7; background: #f1effb; }
.stat-icon.orange { color: #dc9441; background: #fff5e8; }
.stat-card h2 { font-size: 24px; letter-spacing: -.7px; margin: 11px 0 6px; color: #253448; }
.stat-change { display: flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 600; }
.stat-change.positive { color: #0c9b78; }
.stat-change.warning { color: #d68b36; }
.stat-change span { color: #9aa4af; font-weight: 400; }

.middle-grid { display: grid; grid-template-columns: 1.75fr 1fr; gap: 17px; margin-top: 19px; }
.panel { padding: 20px; min-width: 0; }
.panel-heading { display: flex; align-items: flex-start; justify-content: space-between; }
.panel-heading h3 { margin: 0 0 5px; font-size: 13px; color: #263548; }
.panel-heading p { margin: 0; color: #9aa4af; font-size: 10px; }
.select-button { display: flex; align-items: center; gap: 8px; border: 1px solid #e8edf0; background: white; border-radius: 6px; padding: 7px 9px; font-size: 10px; color: #677587; }
.sales-total { display: flex; align-items: center; gap: 10px; margin: 19px 0 0; }
.sales-total strong { font-size: 23px; color: #253448; }
.sales-total span { color: #0c9b78; background: #e9f8f2; padding: 4px 6px; border-radius: 5px; display: flex; align-items: center; gap: 3px; font-size: 10px; }
.chart { height: 205px; margin-top: 8px; }

.inventory-panel { display: flex; flex-direction: column; }
.more-button { background: transparent; border: 0; color: #8995a2; letter-spacing: 2px; }
.inventory-circle { height: 155px; width: 155px; border-radius: 50%; margin: 20px auto 14px; display: grid; place-items: center; background: conic-gradient(#0d9488 0% 79%, #e9a34f 79% 83%, #e16c68 83% 100%); position: relative; }
.inventory-circle::before { content: ''; position: absolute; width: 119px; height: 119px; border-radius: 50%; background: white; }
.circle-inner { position: relative; display: flex; flex-direction: column; align-items: center; }
.circle-inner strong { font-size: 23px; color: #26364a; }
.circle-inner span { font-size: 10px; color: #929daa; }
.inventory-legend { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 8px; padding: 5px 5px 0; }
.inventory-legend div { display: flex; align-items: center; gap: 6px; font-size: 10px; color: #7e8996; }
.inventory-legend strong { color: #344357; margin-left: auto; }
.dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }.dot.green { background: #0d9488; }
.dot.orange { background: #e9a34f; }
.dot.red { background: #e16c68; }

.bottom-grid { display: grid; grid-template-columns: 1.75fr 1fr; gap: 17px; margin-top: 19px; }
.view-all { border: 0; background: transparent; color: #0d9488; font-size: 10px; display: flex; align-items: center; gap: 4px; }
.table-wrap { overflow-x: auto; margin-top: 17px; }
table { width: 100%; border-collapse: collapse; text-align: left; white-space: nowrap; }
th { font-size: 9px; letter-spacing: .6px; color: #9aa4af; font-weight: 600; padding: 10px 8px; background: #f8fafb; }
td { padding: 13px 8px; border-bottom: 1px solid #f0f2f4; font-size: 10px; color: #536173; }
tbody tr:last-child td { border-bottom: 0; }
.invoice-id { color: #0d9488; font-weight: 600; }
.date-cell { color: #909ba7; }
.amount-cell { font-weight: 600; color: #334256; }
.status { font-size: 9px; border-radius: 20px; padding: 4px 8px; }
.status.completed { color: #13896c; background: #e8f7f1; }
.status.pending { color: #bd8737; background: #fff5e6; }

.alert-count { color: #d87939; background: #fff0e2; font-size: 10px; font-weight: 700; border-radius: 5px; padding: 4px 8px; }
.alert-item { display: flex; align-items: center; gap: 10px; padding: 14px 0; border-bottom: 1px solid #f0f2f4; }
.alert-icon { width: 33px; height: 33px; border-radius: 8px; display: grid; place-items: center; flex-shrink: 0; }
.orange-bg { color: #d78c37; background: #fff3e4; }
.red-bg { color: #d76d69; background: #fff0ef; }
.alert-item > div:nth-child(2) { display: flex; flex-direction: column; gap: 4px; flex: 1; }
.alert-item strong { font-size: 10px; color: #364456; }
.alert-item span { font-size: 9px; color: #98a2ad; }
.alert-level { background: #fff3e5; color: #c88b3b !important; padding: 4px 6px; border-radius: 4px; }
.alert-level.danger { color: #d76d69 !important; background: #fff0ef; }
.all-alerts { margin-top: 13px; border: 0; background: transparent; color: #0d9488; font-size: 10px; display: flex; align-items: center; gap: 5px; }
.footer-note { display: flex; justify-content: space-between; margin-top: 22px; color: #a1aab4; font-size: 9px; }

.placeholder-page { min-height: 70vh; display: flex; align-items: center; justify-content: center; flex-direction: column; text-align: center; }
.placeholder-icon { height: 65px; width: 65px; display: grid; place-items: center; border-radius: 16px; color: #0d9488; background: #e6f5f2; margin-bottom: 15px; }
.placeholder-page h2 { font-size: 23px; margin: 0 0 8px; }
.placeholder-page p { color: #8995a2; font-size: 12px; }
.placeholder-page button { margin-top: 20px; padding: 10px 16px; background: #0d9488; border: 0; border-radius: 7px; color: white; font-size: 11px; }

@media (max-width: 1100px) {
  .sidebar { width: 220px; }
  .dashboard { padding: 24px 20px; }
  .topbar { padding: 0 20px; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 760px) {
  .sidebar { position: fixed; z-index: 10; top: 0; bottom: 0; left: -260px; transition: .25s; }
  .sidebar.sidebar-open { left: 0; }
  .mobile-menu { display: block; }
  .topbar { padding: 0 14px; height: 70px; }
  .topbar-actions { gap: 8px; }
  .search-box, .top-user > div:nth-child(2), .top-user > svg { display: none; }
  .dashboard { padding: 20px 14px; }
  .welcome-row { align-items: flex-start; gap: 12px; flex-direction: column; }
  .stats-grid { gap: 10px; }
  .stat-card { padding: 13px; }
  .stat-card h2 { font-size: 20px; }
  .middle-grid, .bottom-grid { grid-template-columns: 1fr; }
  .footer-note { gap: 10px; flex-wrap: wrap; }
}
'@ | Set-Content .\src\index.css -Encoding utf8

npm.cmd run build
