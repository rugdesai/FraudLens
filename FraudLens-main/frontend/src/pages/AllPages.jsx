// ─────────────────────────────────────────────
// Shared design tokens (inline — no extra file)
// ─────────────────────────────────────────────
import { useState } from 'react';
import { useDB } from '../utils/DBContext';
import RiskBar from '../components/RiskBar';
import { formatDate, runRuleEngine } from '../utils/ruleEngine';
import { showToast } from '../components/Toast';

const c = {
  card: {
    background: 'var(--color-background-primary, #fff)',
    border: '0.5px solid var(--color-border-tertiary, rgba(0,0,0,0.1))',
    borderRadius: 18,
    padding: 22,
    backdropFilter: 'blur(12px)',
    boxShadow: '0 18px 40px rgba(0, 0, 0, 0.28), inset 0 0 0 1px rgba(54,230,255,0.04)',
  },
  input: {
    padding: '10px 14px',
    border: '0.5px solid var(--color-border-secondary, rgba(0,0,0,0.2))',
    borderRadius: 12,
    background: 'rgba(10, 18, 35, 0.72)',
    fontFamily: 'inherit',
    fontSize: 13,
    outline: 'none',
    width: '100%',
    color: 'var(--color-text-primary)',
  },
  label: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: 'var(--color-text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 6,
    display: 'block',
  },
  th: {
    fontSize: 11,
    fontFamily: 'monospace',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: 'var(--color-text-secondary)',
    padding: '8px 12px',
    textAlign: 'left',
    borderBottom: '0.5px solid var(--color-border-tertiary, rgba(0,0,0,0.1))',
    fontWeight: 400,
  },
  td: {
    padding: '11px 12px',
    fontSize: 13,
    borderBottom: '0.5px solid var(--color-border-tertiary, rgba(0,0,0,0.08))',
    verticalAlign: 'middle',
  },
};
 
const SEV = {
  HIGH:   { background: 'rgba(255,95,122,0.12)', color: '#ff7d92' },
  MEDIUM: { background: 'rgba(255,184,77,0.12)', color: '#ffc76b' },
  LOW:    { background: 'rgba(61,242,164,0.12)', color: '#67f5b8' },
};
 
function Badge({ children, variant = 'neutral' }) {
  const map = {
    red:    { background: 'rgba(255,95,122,0.12)', color: '#ff7d92' },
    orange: { background: 'rgba(255,184,77,0.12)', color: '#ffc76b' },
    green:  { background: 'rgba(61,242,164,0.12)', color: '#67f5b8' },
    blue:   { background: 'rgba(76,125,255,0.12)', color: '#7ea3ff' },
    purple: { background: 'rgba(178,109,255,0.12)', color: '#ca98ff' },
    neutral:{ background: 'var(--color-background-secondary)', color: 'var(--color-text-secondary)' },
  };
  const s = map[variant] || map.neutral;
  return (
    <span style={{ ...s, fontSize: 10, fontWeight: 600, padding: '4px 9px', borderRadius: 999, letterSpacing: '0.04em', whiteSpace: 'nowrap', border: '1px solid rgba(76,125,255,0.14)' }}>
      {children}
    </span>
  );
}
 
function Tag({ children }) {
  return (
    <span style={{ fontFamily: 'monospace', fontSize: 11, background: 'rgba(54,230,255,0.08)', color: 'var(--color-text-secondary)', padding: '3px 8px', borderRadius: 999, border: '0.5px solid rgba(54,230,255,0.16)', whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}
 
function PageHeader({ title, subtitle, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, paddingBottom: 20, borderBottom: '0.5px solid var(--color-border-tertiary, rgba(0,0,0,0.1))' }}>
      <div>
        <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.4 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>{subtitle}</div>}
      </div>
      {children && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{children}</div>}
    </div>
  );
}
 
function Btn({ children, onClick, variant = 'default', disabled, style }) {
  const base = { fontSize: 13, fontWeight: 600, padding: '9px 16px', borderRadius: 999, cursor: disabled ? 'not-allowed' : 'pointer', border: '0.5px solid', transition: 'background 0.15s, transform 0.15s', opacity: disabled ? 0.5 : 1, ...style };
  const variants = {
    default: { background: 'rgba(255,255,255,0.72)', borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-primary)' },
    primary: { background: 'linear-gradient(135deg, #36e6ff, #4c7dff)', borderColor: 'transparent', color: '#07111f', boxShadow: '0 12px 24px rgba(54,230,255,0.18)' },
    success: { background: 'rgba(61,242,164,0.12)', borderColor: 'rgba(61,242,164,0.18)', color: '#67f5b8' },
    ghost:   { background: 'transparent', borderColor: 'var(--color-border-tertiary)', color: 'var(--color-text-secondary)' },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant] }}>{children}</button>;
}
 
 
// ── Alerts.jsx ───────────────────────────────────────────────
export function Alerts() {
  const { fraudAlerts, resolveAlert, resolveAllAlerts } = useDB();
  const [filter, setFilter] = useState('all');
 
  const data = filter === 'all' ? fraudAlerts : fraudAlerts.filter(a => a.severity === filter);
  const openCount = fraudAlerts.filter(a => a.status === 'OPEN').length;
 
  return (
    <div>
      <PageHeader
        title="Fraud alerts"
        subtitle={`${openCount} open · Auto-generated by DB triggers`}
      >
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={{ ...c.input, width: 'auto', padding: '8px 14px' }}
        >
          <option value="all">All alerts</option>
          <option value="HIGH">High risk</option>
          <option value="MEDIUM">Medium risk</option>
          <option value="LOW">Low risk</option>
        </select>
        <Btn variant="success" onClick={() => { resolveAllAlerts(); showToast('All alerts resolved', 'success'); }}>
          Resolve all
        </Btn>
      </PageHeader>
 
      <div style={c.card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Alert ID', 'Customer', 'Tx ID', 'Rule', 'Risk score', 'Amount', 'Status', ''].map(h => (
                <th key={h} style={c.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(a => (
              <tr key={a.id} style={{ transition: 'background 0.1s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={c.td}><Tag>{a.id}</Tag></td>
                <td style={c.td}>{a.customer_name}</td>
                <td style={c.td}><Tag>{a.tx_id}</Tag></td>
                <td style={{ ...c.td, color: 'var(--color-text-secondary)' }}>{a.rule}</td>
                <td style={{ ...c.td, minWidth: 120 }}><RiskBar score={a.risk_score} /></td>
                <td style={{ ...c.td, fontFamily: 'monospace' }}>₹{a.amount.toLocaleString()}</td>
                <td style={c.td}>
                  <Badge variant={a.status === 'OPEN' ? 'red' : 'green'}>{a.status}</Badge>
                </td>
                <td style={c.td}>
                  {a.status === 'OPEN'
                    ? <Btn variant="success" style={{ padding: '5px 12px', fontSize: 12 }}
                        onClick={() => { resolveAlert(a.id); showToast(`Alert ${a.id} resolved`, 'success'); }}>
                        Resolve
                      </Btn>
                    : <span style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
 
 
// ── Transactions.jsx ─────────────────────────────────────────
export function Transactions() {
  const { transactions, customers, addTransaction } = useDB();
  const [search, setSearch]   = useState('');
  const [typeF, setTypeF]     = useState('all');
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ customer_id: '', amount: '', type: 'transfer', location: '' });
 
  const filtered = transactions.filter(t => {
    const ms = !search || t.id.toLowerCase().includes(search.toLowerCase()) || t.customer_name.toLowerCase().includes(search.toLowerCase()) || String(t.amount).includes(search);
    const mt = typeF === 'all' || t.type === typeF;
    return ms && mt;
  }).slice(0, 50);
 
  function handleAdd() {
    if (!form.customer_id || !form.amount || !form.location) { showToast('Fill all fields', 'error'); return; }
    const tx = addTransaction({ ...form, amount: parseFloat(form.amount) });
    showToast(tx.flagged ? 'Fraud alert triggered' : 'Transaction added clean', tx.flagged ? 'error' : 'success');
    setModal(false);
    setForm({ customer_id: '', amount: '', type: 'transfer', location: '' });
  }
 
  return (
    <div>
      <PageHeader title="Transactions" subtitle="Full transaction log with fraud flags">
        <Btn variant="primary" onClick={() => setModal(true)}>+ Add transaction</Btn>
      </PageHeader>
 
      {/* Search / filter bar */}
      <div style={{ ...c.card, marginBottom: 12, padding: '14px 16px' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            style={{ ...c.input, flex: 1 }}
            placeholder="Search by ID, customer, amount…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select style={{ ...c.input, width: 'auto' }} value={typeF} onChange={e => setTypeF(e.target.value)}>
            {['all', 'transfer', 'purchase', 'withdrawal', 'deposit'].map(t => (
              <option key={t} value={t}>{t === 'all' ? 'All types' : t}</option>
            ))}
          </select>
        </div>
      </div>
 
      <div style={c.card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Tx ID', 'Customer', 'Type', 'Amount', 'Location', 'Time', 'Risk', 'Flag'].map(h => (
                <th key={h} style={c.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.id}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={c.td}><Tag>{t.id}</Tag></td>
                <td style={c.td}>{t.customer_name}</td>
                <td style={c.td}><Badge variant="blue">{t.type}</Badge></td>
                <td style={{ ...c.td, fontFamily: 'monospace' }}>₹{t.amount.toLocaleString()}</td>
                <td style={{ ...c.td, color: 'var(--color-text-secondary)' }}>{t.location}</td>
                <td style={{ ...c.td, fontFamily: 'monospace', fontSize: 11, color: 'var(--color-text-secondary)' }}>{formatDate(t.tx_time)}</td>
                <td style={{ ...c.td, minWidth: 120 }}><RiskBar score={t.risk_score} /></td>
                <td style={c.td}>
                  <Badge variant={t.flagged ? 'red' : 'green'}>{t.flagged ? 'Flagged' : 'Clean'}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
 
      {/* Add transaction modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ ...c.card, width: 480, padding: 28, boxShadow: '0 8px 40px rgba(0,0,0,0.12)' }}>
            <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 20 }}>Add transaction</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                { label: 'Customer', el:
                  <select style={c.input} value={form.customer_id} onChange={e => setForm(f => ({ ...f, customer_id: e.target.value }))}>
                    <option value="">Select…</option>
                    {customers.map(cu => <option key={cu.id} value={cu.id}>{cu.name}</option>)}
                  </select>
                },
                { label: 'Amount (₹)', el:
                  <input type="number" style={c.input} placeholder="e.g. 50000" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                },
                { label: 'Type', el:
                  <select style={c.input} value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    {['transfer', 'withdrawal', 'purchase', 'deposit'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                },
                { label: 'Location', el:
                  <input style={c.input} placeholder="City name" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                },
              ].map(({ label, el }) => (
                <div key={label}>
                  <span style={c.label}>{label}</span>
                  {el}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
              <Btn style={{ flex: 1 }} onClick={() => setModal(false)}>Cancel</Btn>
              <Btn variant="primary" style={{ flex: 1 }} onClick={handleAdd}>Add & analyze</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
 
 
// ── Rules.jsx ────────────────────────────────────────────────
export function Rules() {
  const { rules, toggleRule } = useDB();
 
  return (
    <div>
      <PageHeader
        title="Detection rules"
        subtitle="SQL rule logic powering fraud detection · toggle to enable / disable"
      />
 
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {rules.map(r => (
          <div key={r.id} style={{
            ...c.card,
            borderColor: r.enabled ? 'rgba(226,75,74,0.3)' : 'var(--color-border-tertiary)',
            transition: 'border-color 0.2s',
          }}>
            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{r.name}</div>
              <Badge variant="orange">{r.triggered} hits</Badge>
            </div>
 
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 12 }}>{r.desc}</div>
 
            {/* SQL block */}
            <pre style={{
              background: 'var(--color-background-secondary)',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: 8,
              padding: '10px 12px',
              fontFamily: 'monospace',
              fontSize: 11,
              color: 'var(--color-text-secondary)',
              lineHeight: 1.6,
              overflowX: 'auto',
              margin: '0 0 12px',
              whiteSpace: 'pre',
            }}>{r.sql}</pre>
 
            {/* Footer toggle */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, color: r.enabled ? '#3B6D11' : 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: r.enabled ? '#639922' : 'var(--color-border-secondary)', display: 'inline-block' }} />
                {r.enabled ? 'Active' : 'Disabled'}
              </span>
              {/* Toggle switch */}
              <div
                onClick={() => { toggleRule(r.id); showToast(`Rule "${r.name}" ${!r.enabled ? 'enabled' : 'disabled'}`, !r.enabled ? 'success' : 'info'); }}
                style={{ width: 36, height: 20, background: r.enabled ? '#E24B4A' : 'var(--color-border-secondary)', borderRadius: 10, position: 'relative', cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0 }}
              >
                <div style={{ width: 14, height: 14, background: '#fff', borderRadius: '50%', position: 'absolute', top: 3, left: r.enabled ? 19 : 3, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
 
 
// ── Customers.jsx ────────────────────────────────────────────
export function Customers() {
  const { customers, transactions, fraudAlerts } = useDB();
  const [selected, setSelected] = useState(null);
  const cust = customers.find(cu => cu.id === selected);
 
  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${customers.length} monitored accounts · 3NF normalized schema`}
      />
 
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* List */}
        <div style={c.card}>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Customer list</div>
          <div style={{ maxHeight: 480, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {customers.map(cu => {
              const alerts = fraudAlerts.filter(a => a.customer_id === cu.id).length;
              const initials = cu.name.split(' ').map(n => n[0]).join('').slice(0, 2);
              const isSelected = selected === cu.id;
              return (
                <div
                  key={cu.id}
                  onClick={() => setSelected(cu.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                    borderRadius: 8,
                    border: `0.5px solid ${isSelected ? 'rgba(226,75,74,0.4)' : 'var(--color-border-tertiary)'}`,
                    background: isSelected ? 'rgba(226,75,74,0.04)' : 'transparent',
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: cu.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, color: '#fff', flexShrink: 0 }}>
                    {initials}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{cu.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'monospace', marginTop: 1 }}>{cu.id} · {cu.city}</div>
                  </div>
                  <Badge variant={alerts > 0 ? 'red' : 'green'}>{alerts > 0 ? `${alerts} alert${alerts > 1 ? 's' : ''}` : 'Clean'}</Badge>
                </div>
              );
            })}
          </div>
        </div>
 
        {/* Detail */}
        <div style={c.card}>
          {!cust ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--color-text-secondary)' }}>
              <div style={{ fontSize: 28, marginBottom: 10, opacity: 0.3 }}>◎</div>
              <div style={{ fontSize: 13 }}>Select a customer to view details</div>
            </div>
          ) : (() => {
            const txns    = transactions.filter(t => t.customer_id === cust.id);
            const alerts2 = fraudAlerts.filter(a => a.customer_id === cust.id);
            const initials = cust.name.split(' ').map(n => n[0]).join('').slice(0, 2);
            return (
              <div>
                {/* Avatar + name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, paddingBottom: 16, borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: cust.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 500, color: '#fff' }}>
                    {initials}
                  </div>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 500 }}>{cust.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'monospace', marginTop: 2 }}>{cust.id} · {cust.account}</div>
                  </div>
                </div>
 
                {/* Mini stats */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 20 }}>
                  {[
                    ['Transactions', txns.length, 'var(--color-text-primary)'],
                    ['Alerts', alerts2.length, alerts2.length > 0 ? '#A32D2D' : '#3B6D11'],
                    ['Avg spend', `₹${(cust.avg_spend / 1000).toFixed(0)}K`, 'var(--color-text-primary)'],
                  ].map(([label, value, color]) => (
                    <div key={label} style={{ background: 'var(--color-background-secondary)', borderRadius: 8, padding: '12px 10px', textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: 'var(--color-text-secondary)', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
                      <div style={{ fontSize: 22, fontWeight: 500, color }}>{value}</div>
                    </div>
                  ))}
                </div>
 
                <span style={c.label}>Home city</span>
                <div style={{ fontSize: 14, marginBottom: 16 }}>{cust.city}</div>
 
                <span style={c.label}>Recent alerts</span>
                {alerts2.length === 0 ? (
                  <div style={{ fontSize: 13, color: '#3B6D11', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#639922', display: 'inline-block' }} />
                    No fraud alerts
                  </div>
                ) : (
                  alerts2.slice(0, 3).map(a => (
                    <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '0.5px solid var(--color-border-tertiary)', fontSize: 13 }}>
                      <span style={{ color: 'var(--color-text-secondary)' }}>{a.rule}</span>
                      <Badge variant={a.severity === 'HIGH' ? 'red' : a.severity === 'MEDIUM' ? 'orange' : 'green'}>{a.severity}</Badge>
                    </div>
                  ))
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
 
 
// ── Checker.jsx ──────────────────────────────────────────────
export function Checker() {
  const { customers, addTransaction } = useDB();
  const [form, setForm]     = useState({ customer_id: '', amount: '', type: 'transfer', location: '', merchant_cat: 'retail', hour: '12' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
 
  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }
 
  function check() {
    if (!form.customer_id || !form.amount || !form.location) { showToast('Fill all required fields', 'error'); return; }
    setLoading(true); setResult(null);
    setTimeout(() => {
      const cust = customers.find(cu => cu.id === form.customer_id);
      const tx = { ...form, amount: parseFloat(form.amount), tx_time: (() => { const d = new Date(); d.setHours(parseInt(form.hour)); return d; })() };
      const res = runRuleEngine(tx, cust);
      setResult({ ...res, cust, tx });
      setLoading(false);
      if (res.flagged) addTransaction({ ...form, amount: parseFloat(form.amount) });
    }, 900);
  }
 
  const fields = [
    { label: 'Customer', el: <select style={c.input} value={form.customer_id} onChange={e => setF('customer_id', e.target.value)}><option value="">Select…</option>{customers.map(cu => <option key={cu.id} value={cu.id}>{cu.name}</option>)}</select> },
    { label: 'Amount (₹)', el: <input type="number" style={c.input} placeholder="e.g. 50000" value={form.amount} onChange={e => setF('amount', e.target.value)} /> },
    { label: 'Type', el: <select style={c.input} value={form.type} onChange={e => setF('type', e.target.value)}>{['transfer', 'withdrawal', 'purchase', 'deposit'].map(t => <option key={t} value={t}>{t}</option>)}</select> },
    { label: 'Location', el: <input style={c.input} placeholder="City name" value={form.location} onChange={e => setF('location', e.target.value)} /> },
    { label: 'Merchant category', el: <select style={c.input} value={form.merchant_cat} onChange={e => setF('merchant_cat', e.target.value)}>{['retail', 'online', 'atm', 'crypto', 'gambling', 'luxury'].map(m => <option key={m} value={m}>{m}</option>)}</select> },
    { label: 'Hour of day (0–23)', el: <input type="number" min="0" max="23" style={c.input} placeholder="e.g. 14" value={form.hour} onChange={e => setF('hour', e.target.value)} /> },
  ];
 
  const scoreColor = !result ? '#000' : result.finalScore >= 80 ? '#A32D2D' : result.finalScore >= 55 ? '#854F0B' : '#3B6D11';
 
  return (
    <div>
      <PageHeader title="Transaction checker" subtitle="Simulate rule-based fraud scoring on a new transaction" />
 
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Input form */}
        <div style={c.card}>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>Transaction details</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {fields.map(({ label, el }) => (
              <div key={label}>
                <span style={c.label}>{label}</span>
                {el}
              </div>
            ))}
          </div>
 
          <Btn
            variant="primary"
            disabled={loading}
            style={{ marginTop: 16, width: '100%', justifyContent: 'center' }}
            onClick={check}
          >
            {loading ? 'Running rules…' : 'Run fraud detection'}
          </Btn>
 
          {/* Result card */}
          {result && (
            <div style={{
              marginTop: 16, borderRadius: 10, padding: 16,
              background: result.flagged ? '#FCEBEB' : '#EAF3DE',
              border: `0.5px solid ${result.flagged ? '#F7C1C1' : '#C0DD97'}`,
            }}>
              <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 12, color: result.flagged ? '#A32D2D' : '#3B6D11' }}>
                {result.flagged ? 'Fraud alert triggered' : 'Transaction cleared'}
              </div>
              <div style={{ display: 'flex', gap: 24, marginBottom: result.triggeredRules.length ? 12 : 0 }}>
                <div>
                  <span style={{ ...c.label, color: 'inherit', opacity: 0.6 }}>Risk score</span>
                  <div style={{ fontSize: 28, fontWeight: 500, color: scoreColor, letterSpacing: -0.5 }}>
                    {result.finalScore}<span style={{ fontSize: 13, opacity: 0.5 }}>/100</span>
                  </div>
                </div>
                <div>
                  <span style={{ ...c.label, color: 'inherit', opacity: 0.6 }}>Severity</span>
                  <div style={{ fontSize: 18, fontWeight: 500 }}>{result.severity}</div>
                </div>
              </div>
              {result.triggeredRules.length > 0 && (
                <div>
                  <span style={{ ...c.label, color: '#A32D2D' }}>Triggered rules</span>
                  {result.triggeredRules.map(r => (
                    <div key={r} style={{ fontSize: 13, color: '#A32D2D', padding: '2px 0' }}>→ {r}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
 
        {/* Rule evaluation panel */}
        <div style={c.card}>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Rule evaluation</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(result ? result.ruleResults : [
              { rule: 'High amount threshold',   triggered: null },
              { rule: 'Geographic mismatch',      triggered: null },
              { rule: 'Spending spike',            triggered: null },
              { rule: 'Risky merchant category',   triggered: null },
              { rule: 'Night-time high value',     triggered: null },
            ]).map(r => (
              <div key={r.rule} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px', borderRadius: 8,
                border: '0.5px solid var(--color-border-tertiary)',
                background: r.triggered === true ? 'rgba(226,75,74,0.04)' : 'transparent',
                transition: 'background 0.15s',
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{r.rule}</div>
                  {r.detail && <div style={{ fontSize: 11, color: r.triggered ? '#A32D2D' : 'var(--color-text-secondary)', marginTop: 2 }}>{r.detail}</div>}
                  {r.points > 0 && <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#A32D2D', marginTop: 2 }}>+{r.points} pts</div>}
                </div>
                <Badge variant={r.triggered === null ? 'neutral' : r.triggered ? 'red' : 'green'}>
                  {r.triggered === null ? 'Pending' : r.triggered ? 'Triggered' : 'Passed'}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
 
 
// ── Schema.jsx ───────────────────────────────────────────────
export function Schema() {
  const tables = [
    { name: 'customers',    color: '#185FA5', cols: ['id PK', 'name', 'email', 'phone', 'home_city', 'created_at'] },
    { name: 'accounts',     color: '#3B6D11', cols: ['id PK', 'customer_id FK', 'account_type', 'balance', 'opened_at', 'status'] },
    { name: 'transactions', color: '#D85A30', cols: ['id PK', 'account_id FK', 'customer_id FK', 'amount', 'type', 'location', 'merchant_cat', 'tx_time', 'flagged', 'risk_score'] },
    { name: 'fraud_alerts', color: '#A32D2D', cols: ['id PK', 'tx_id FK', 'customer_id FK', 'rule_name', 'risk_score', 'severity', 'status', 'created_at'] },
    { name: 'rules_config', color: '#534AB7', cols: ['id PK', 'rule_name', 'threshold', 'enabled', 'updated_at'] },
  ];
 
  return (
    <div>
      <PageHeader title="Database schema" subtitle="3NF normalized · PostgreSQL · FraudLens v2.4" />
 
      {/* ERD */}
      <div style={{ ...c.card, overflowX: 'auto', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, minWidth: 860 }}>
          {tables.map(t => (
            <div key={t.name} style={{ flex: 1, borderRadius: 10, overflow: 'hidden', border: `0.5px solid ${t.color}40`, minWidth: 150 }}>
              <div style={{ background: t.color, color: '#fff', padding: '9px 14px', fontSize: 12, fontWeight: 500, fontFamily: 'monospace', letterSpacing: '0.04em' }}>
                {t.name}
              </div>
              {t.cols.map(col => (
                <div key={col} style={{
                  padding: '6px 12px',
                  fontFamily: 'monospace',
                  fontSize: 11,
                  borderBottom: '0.5px solid var(--color-border-tertiary)',
                  color: col.includes('PK') ? t.color : col.includes('FK') ? '#534AB7' : 'var(--color-text-secondary)',
                  background: (col.includes('PK') || col.includes('FK')) ? `${t.color}06` : 'transparent',
                }}>
                  {col}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
 
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Indexes */}
        <div style={c.card}>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Indexes</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>{['Table', 'Column', 'Type', 'Purpose'].map(h => <th key={h} style={c.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[
                ['transactions', 'account_id',   'BTREE', 'Account lookups'],
                ['transactions', 'tx_time',       'BTREE', 'Time-range scans'],
                ['transactions', 'amount',        'BTREE', 'Threshold queries'],
                ['fraud_alerts', 'risk_score',    'BTREE', 'Risk sorting'],
                ['fraud_alerts', 'customer_id',   'BTREE', 'Customer alerts'],
                ['accounts',     'customer_id',   'BTREE', 'FK join opt.'],
              ].map(([table, col, type, purpose]) => (
                <tr key={col + table}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={c.td}><Tag>{table}</Tag></td>
                  <td style={{ ...c.td, fontFamily: 'monospace', fontSize: 12 }}>{col}</td>
                  <td style={c.td}><Badge variant="blue">{type}</Badge></td>
                  <td style={{ ...c.td, color: 'var(--color-text-secondary)' }}>{purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
 
        {/* Triggers */}
        <div style={c.card}>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Triggers</div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>{['Trigger', 'Event', 'Action'].map(h => <th key={h} style={c.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[
                ['trg_high_amount', 'AFTER INSERT', 'Flag if amount > 1L'],
                ['trg_freq_check',  'AFTER INSERT', 'Flag if >5 txns/hr'],
                ['trg_geo_anom',    'AFTER INSERT', 'Flag city mismatch'],
                ['trg_spike_check', 'AFTER INSERT', 'Flag 3× avg spend'],
                ['trg_night_txn',   'AFTER INSERT', 'Flag 1AM–4AM high val'],
              ].map(([trigger, event, action]) => (
                <tr key={trigger}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ ...c.td, fontFamily: 'monospace', fontSize: 11 }}>{trigger}</td>
                  <td style={c.td}><Badge variant="orange">{event}</Badge></td>
                  <td style={{ ...c.td, color: 'var(--color-text-secondary)' }}>{action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
 
 
// ── SQLConsole.jsx ───────────────────────────────────────────
function randIntSQL(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
 
const PRESETS = {
  freq: `-- Frequency burst detection (window function)\nSELECT\n  t.id,\n  t.customer_id,\n  t.amount,\n  t.tx_time,\n  COUNT(*) OVER (\n    PARTITION BY t.account_id\n    ORDER BY t.tx_time\n    RANGE INTERVAL '1 hour' PRECEDING\n  ) AS txn_count_1hr\nFROM transactions t\nORDER BY txn_count_1hr DESC;`,
  geo:  `-- Geographic mismatch detection\nSELECT\n  t.id AS tx_id,\n  c.name AS customer,\n  t.amount,\n  t.location AS tx_city,\n  c.home_city,\n  CASE WHEN t.location <> c.home_city\n       THEN 'MISMATCH' ELSE 'OK' END AS geo_status\nFROM transactions t\nJOIN customers c ON t.customer_id = c.id\nWHERE t.amount > 10000\nORDER BY t.amount DESC\nLIMIT 20;`,
  spike:`-- Spending spike analysis\nSELECT\n  id, customer_id, amount,\n  ROUND(AVG(amount) OVER (\n    PARTITION BY customer_id\n    ORDER BY tx_time\n    ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING\n  ), 2) AS rolling_avg,\n  ROUND(amount / NULLIF(AVG(amount) OVER (\n    PARTITION BY customer_id\n    ORDER BY tx_time\n    ROWS BETWEEN 30 PRECEDING AND 1 PRECEDING\n  ), 0), 2) AS spike_ratio\nFROM transactions\nORDER BY spike_ratio DESC;`,
  risk: `-- Risk score calculation\nSELECT\n  t.id,\n  c.name AS customer,\n  t.amount,\n  t.location,\n  t.merchant_cat,\n  (\n    CASE WHEN t.amount > 100000 THEN 40\n         WHEN t.amount > 50000 THEN 25\n         ELSE 10 END\n    + CASE WHEN t.location <> c.home_city THEN 25 ELSE 0 END\n    + CASE WHEN t.merchant_cat IN ('crypto','gambling') THEN 20 ELSE 0 END\n  ) AS computed_risk_score\nFROM transactions t\nJOIN customers c ON t.customer_id = c.id\nORDER BY computed_risk_score DESC\nLIMIT 15;`,
};
 
export function SQLConsole() {
  const [sql, setSql]         = useState(PRESETS.freq);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [explain, setExplain] = useState('');
  const [activePreset, setActivePreset] = useState('freq');
 
  function run() {
    setLoading(true);
    setTimeout(() => {
      const rows = Array.from({ length: 10 }, (_, i) => ({
        id: 'TX' + (1000 + i),
        customer_id: 'C00' + (i % 8 + 1),
        amount: '₹' + randIntSQL(500, 250000).toLocaleString(),
        tx_city: ['Mumbai', 'Delhi', 'Bangalore'][i % 3],
        home_city: ['Mumbai', 'Delhi', 'Chennai'][i % 3],
        geo_status: i % 4 === 0 ? 'MISMATCH' : 'OK',
        txn_count_1hr: randIntSQL(1, 8),
        spike_ratio: (Math.random() * 5).toFixed(2),
        computed_risk_score: randIntSQL(0, 100),
      }));
      setResults(rows);
      setExplain(
        `Seq Scan on transactions  (cost=0.00..${randIntSQL(100, 500)}.00 rows=${rows.length} width=48)\n` +
        `  Filter: (amount > ${randIntSQL(10000, 100000)})\n` +
        `  Rows Removed: ${randIntSQL(50, 200)}\n` +
        `Index Scan using idx_tx_time  (cost=0.28..${randIntSQL(10, 50)}.00)\n` +
        `Planning Time: ${(Math.random() * 2).toFixed(3)} ms\n` +
        `Execution Time: ${(Math.random() * 20 + 5).toFixed(3)} ms`
      );
      setLoading(false);
    }, 700);
  }
 
  return (
    <div>
      <PageHeader title="SQL console" subtitle="Run queries against the FraudLens database" />
 
      {/* Editor */}
      <div style={{ ...c.card, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 500 }}>Query editor</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {Object.keys(PRESETS).map(k => (
              <button
                key={k}
                onClick={() => { setSql(PRESETS[k]); setActivePreset(k); }}
                style={{
                  fontSize: 11, fontFamily: 'monospace', padding: '5px 10px', borderRadius: 6,
                  border: '0.5px solid var(--color-border-secondary)',
                  background: activePreset === k ? 'var(--color-background-secondary)' : 'transparent',
                  color: activePreset === k ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {k}
              </button>
            ))}
            <Btn variant="primary" style={{ padding: '6px 14px', fontSize: 12 }} onClick={run} disabled={loading}>
              {loading ? '…' : '▶ Run'}
            </Btn>
          </div>
        </div>
        <textarea
          value={sql}
          onChange={e => setSql(e.target.value)}
          spellCheck={false}
          style={{
            width: '100%', fontFamily: 'monospace', fontSize: 12,
            padding: 14,
            background: 'var(--color-background-secondary)',
            color: 'var(--color-text-primary)',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: 8,
            lineHeight: 1.7, resize: 'vertical', minHeight: 140, outline: 'none',
          }}
        />
      </div>
 
      {/* Results */}
      {results && (
        <div style={c.card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Results</div>
            <Badge variant="green">{results.length} rows</Badge>
          </div>
 
          <div style={{ overflowX: 'auto', marginBottom: 16 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>{Object.keys(results[0]).map(k => <th key={k} style={{ ...c.th, whiteSpace: 'nowrap' }}>{k}</th>)}</tr>
              </thead>
              <tbody>
                {results.map((row, i) => (
                  <tr key={i}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-background-secondary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    {Object.entries(row).map(([k, v]) => (
                      <td key={k} style={{
                        ...c.td,
                        fontFamily: 'monospace',
                        fontSize: 12,
                        color: v === 'MISMATCH' ? '#A32D2D'
                          : (k === 'computed_risk_score' && Number(v) > 60) ? '#A32D2D'
                          : 'var(--color-text-primary)',
                      }}>
                        {String(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
 
          {/* Explain output */}
          <div style={{
            background: 'var(--color-background-secondary)',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: 8,
            padding: 14,
          }}>
            <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'monospace', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              EXPLAIN ANALYZE
            </div>
            <pre style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--color-text-secondary)', lineHeight: 1.7, margin: 0 }}>{explain}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
