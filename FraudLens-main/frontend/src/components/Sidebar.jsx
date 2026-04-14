import { NavLink } from 'react-router-dom';
import { useDB } from '../utils/DBContext';

const NAV = [
  {
    section: 'Observe',
    items: [
      { to: '/dashboard', icon: '◐', label: 'Dashboard' },
      { to: '/alerts', icon: '✦', label: 'Fraud Alerts', badge: true },
      { to: '/transactions', icon: '↗', label: 'Transactions' },
    ],
  },
  {
    section: 'Interpret',
    items: [
      { to: '/rules', icon: '◇', label: 'Detection Rules' },
      { to: '/customers', icon: '◎', label: 'Customers' },
      { to: '/checker', icon: '◌', label: 'Tx Checker' },
    ],
  },
  {
    section: 'Archive',
    items: [
      { to: '/schema', icon: '▣', label: 'Schema View' },
      { to: '/sql', icon: '⌘', label: 'SQL Console' },
    ],
  },
];

export default function Sidebar() {
  const { openAlerts } = useDB();

  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-kicker">Artful signal review</div>
        <div className="sidebar-title">FraudLens</div>
        <div className="sidebar-copy">
          A warmer control room for pattern spotting, anomaly reading, and narrative-style fraud review.
        </div>
      </div>

      {NAV.map((group) => (
        <div key={group.section} className="sidebar-group">
          <div className="sidebar-group-label">{group.section}</div>
          {group.items.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && openAlerts > 0 && <span className="sidebar-badge">{openAlerts}</span>}
            </NavLink>
          ))}
        </div>
      ))}

      <div className="sidebar-footer">
        <div className="sidebar-quote">"Follow the texture, then follow the trail."</div>
        <div className="sidebar-user">
          <div className="sidebar-avatar">FL</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Studio Monitor</div>
            <div style={{ fontSize: 11, color: 'rgba(248, 239, 228, 0.6)' }}>Indie-house system profile</div>
          </div>
        </div>
      </div>
    </nav>
  );
}
