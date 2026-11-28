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
                <h2>Good morning, Admin</h2>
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
              <span>Dashboard preview - Demo data</span>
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
