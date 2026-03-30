import { NavLink } from 'react-router-dom';
import { useDB } from '../utils/DBContext';

const NAV = [
  { section: 'Monitor', items: [
    { to: '/dashboard',    icon: '◈', label: 'Dashboard' },
    { to: '/alerts',       icon: '⚑', label: 'Fraud Alerts', badge: true },
    { to: '/transactions', icon: '⟳', label: 'Transactions' },
  ]},
  { section: 'Analyze', items: [
    { to: '/rules',     icon: '◇', label: 'Detection Rules' },
    { to: '/customers', icon: '◉', label: 'Customers' },
    { to: '/checker',   icon: '◎', label: 'Tx Checker' },
  ]},
  { section: 'Database', items: [
    { to: '/schema', icon: '▣', label: 'Schema View' },
    { to: '/sql',    icon: '⌘', label: 'SQL Console' },
  ]},
];

export default function Sidebar() {
  const { openAlerts } = useDB();

  return (
    <nav style={{
      width: 240, minHeight: '100vh', background: '#2A1F0E',
      position: 'fixed', top: 0, left: 0, zIndex: 100,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, background: '#E8831A', borderRadius: '50%', animation: 'pulse 2s infinite', display: 'inline-block' }} />
          FraudLens
        </div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', fontFamily: 'DM Mono, monospace', marginTop: 4, letterSpacing: 1, textTransform: 'uppercase' }}>
          Rule-Based Detection v2.4
        </div>
      </div>

      {/* Nav */}
      {NAV.map(group => (
        <div key={group.section} style={{ padding: '20px 12px 8px' }}>
          <div style={{ fontSize: 10, fontFamily: 'DM Mono, monospace', color: 'rgba(255,255,255,0.25)', letterSpacing: 1.5, textTransform: 'uppercase', padding: '0 12px', marginBottom: 8 }}>
            {group.section}
          </div>
          {group.items.map(item => (
            <NavLink key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
              {({ isActive }) => (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', borderRadius: 10, marginBottom: 2,
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.55)',
                  background: isActive ? '#D4520A' : 'transparent',
                  fontSize: 13.5, fontWeight: isActive ? 500 : 400,
                  transition: 'all 0.2s', cursor: 'pointer',
                }}>
                  <span style={{ width: 18, fontSize: 16 }}>{item.icon}</span>
                  {item.label}
                  {item.badge && openAlerts > 0 && (
                    <span style={{ marginLeft: 'auto', background: '#E8831A', color: '#fff', fontSize: 10, fontFamily: 'DM Mono, monospace', padding: '2px 7px', borderRadius: 20 }}>
                      {openAlerts}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          ))}
        </div>
      ))}

      {/* User */}
      <div style={{ marginTop: 'auto', padding: 20, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 34, height: 34, background: '#D4520A', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
          RD
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Rugveda Desai</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>Admin · Team 4</div>
        </div>
      </div>
    </nav>
  );
}
