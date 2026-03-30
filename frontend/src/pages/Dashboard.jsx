import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart, registerables } from 'chart.js';
import { useDB } from '../utils/DBContext';
import StatCard from '../components/StatCard';
import { formatAmount, formatDate } from '../utils/ruleEngine';

Chart.register(...registerables);

function randInt(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

export default function Dashboard() {
  const { transactions, fraudAlerts, customers } = useDB();
  const navigate = useNavigate();
  const trendRef = useRef(null);
  const typeRef  = useRef(null);
  const trendChart = useRef(null);
  const typeChart  = useRef(null);

  const openAlerts   = fraudAlerts.filter(a => a.status === 'OPEN').length;
  const avgRisk      = Math.round(fraudAlerts.reduce((s, a) => s + a.risk_score, 0) / (fraudAlerts.length || 1));
  const flaggedTotal = fraudAlerts.reduce((s, a) => s + a.amount, 0);

  useEffect(() => {
    // Trend chart
    if (trendChart.current) trendChart.current.destroy();
    const labels = [], flagged = [], total = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      labels.push(d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }));
      total.push(randInt(8, 25));
      flagged.push(randInt(0, 5));
    }
    trendChart.current = new Chart(trendRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'Total', data: total, borderColor: '#B8A88A', backgroundColor: 'rgba(184,168,138,0.08)', tension: 0.4, fill: true, pointRadius: 3, borderWidth: 1.5 },
          { label: 'Flagged', data: flagged, borderColor: '#C0392B', backgroundColor: 'rgba(192,57,43,0.1)', tension: 0.4, fill: true, pointRadius: 4, borderWidth: 2 },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 10 }, maxTicksLimit: 7 } }, y: { grid: { color: 'rgba(42,31,14,0.05)' }, ticks: { font: { size: 10 } } } } },
    });

    // Alert type donut
    if (typeChart.current) typeChart.current.destroy();
    const ruleCounts = {};
    fraudAlerts.forEach(a => { ruleCounts[a.rule] = (ruleCounts[a.rule] || 0) + 1; });
    const ruleLabels = Object.keys(ruleCounts).slice(0, 5);
    typeChart.current = new Chart(typeRef.current, {
      type: 'doughnut',
      data: { labels: ruleLabels, datasets: [{ data: ruleLabels.map(k => ruleCounts[k]), backgroundColor: ['#C0392B','#E67E22','#D4520A','#7B2D8B','#1A4A8A'], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { font: { size: 10 }, boxWidth: 10, padding: 8 } } } },
    });

    return () => { trendChart.current?.destroy(); typeChart.current?.destroy(); };
  }, [fraudAlerts]);

  const geoData = [
    { city: 'Mumbai', count: 38, hot: true }, { city: 'Delhi', count: 27, hot: true },
    { city: 'Bangalore', count: 19, warm: true }, { city: 'Chennai', count: 14, warm: true },
    { city: 'Pune', count: 8 }, { city: 'Hyderabad', count: 11, warm: true },
    { city: 'Kolkata', count: 6 }, { city: 'Jaipur', count: 4 },
    { city: 'Surat', count: 3 }, { city: 'Others', count: 9 },
  ];

  const s = { card: { background: '#FFFCF7', border: '1.5px solid #E8D9C0', borderRadius: 20, padding: 20, marginBottom: 16 } };

  return (
    <div>
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 700, letterSpacing: -0.5, display: 'flex', alignItems: 'center', gap: 10 }}>
            Overview
            <span style={{ background: '#D4520A', color: '#fff', fontFamily: 'Syne, sans-serif', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 4, transform: 'rotate(-1deg)', display: 'inline-block', letterSpacing: 1 }}>LIVE</span>
          </div>
          <div style={{ fontSize: 13, color: '#7A6548', marginTop: 2 }}>Real-time fraud monitoring</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/checker')}>+ Check Transaction</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard icon="🚨" label="Active Alerts"   value={openAlerts}                           color="red"    delta="3 since yesterday" deltaDir="up" />
        <StatCard icon="📊" label="Avg Risk Score"  value={avgRisk}                              color="orange" delta="8pts this week"    deltaDir="up" />
        <StatCard icon="✅" label="Total Txns"      value={transactions.length.toLocaleString()} color="green"  delta="2% vs yesterday"  deltaDir="dn" />
        <StatCard icon="💰" label="Flagged Amount"  value={formatAmount(flaggedTotal)}            color="blue"   delta="₹80K new"         deltaDir="up" />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        <div style={s.card}>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700 }}>Fraud Trend — Last 14 Days</div>
            <div style={{ fontSize: 12, color: '#7A6548' }}>Daily flagged vs total</div>
          </div>
          <div style={{ position: 'relative', height: 220 }}><canvas ref={trendRef} /></div>
        </div>
        <div style={s.card}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Alert Types</div>
          <div style={{ fontSize: 12, color: '#7A6548', marginBottom: 12 }}>By detection rule</div>
          <div style={{ position: 'relative', height: 220 }}><canvas ref={typeRef} /></div>
        </div>
      </div>

      {/* Geo + Timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div style={s.card}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Geographic Anomalies</div>
          <div style={{ fontSize: 12, color: '#7A6548', marginBottom: 12 }}>Flagged transactions by city</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8 }}>
            {geoData.map(g => (
              <div key={g.city} style={{
                background: g.hot ? '#FFF0ED' : g.warm ? '#FFF5E6' : '#FAF0E2',
                border: `1px solid ${g.hot ? '#F5BCBC' : g.warm ? '#F0C98A' : 'transparent'}`,
                borderRadius: 8, padding: 10, textAlign: 'center',
                color: g.hot ? '#C0392B' : g.warm ? '#954A00' : '#7A6548',
              }}>
                <div style={{ fontSize: 11, fontWeight: 500 }}>{g.city}</div>
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 16, fontWeight: 500 }}>{g.count}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={s.card}>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Recent Activity</div>
          <div style={{ maxHeight: 240, overflowY: 'auto', paddingLeft: 24, position: 'relative' }}>
            <div style={{ position: 'absolute', left: 6, top: 0, bottom: 0, width: 2, background: '#E8D9C0', borderRadius: 1 }} />
            {fraudAlerts.slice(0, 8).map((a, i) => {
              const color = a.severity === 'HIGH' ? '#C0392B' : a.severity === 'MEDIUM' ? '#E67E22' : '#27AE60';
              return (
                <div key={a.id} style={{ position: 'relative', marginBottom: 14 }}>
                  <div style={{ position: 'absolute', left: -21, top: 2, width: 14, height: 14, borderRadius: '50%', background: color, border: '2px solid #FFFCF7' }} />
                  <div style={{ fontSize: 11, fontFamily: 'DM Mono, monospace', color: '#7A6548' }}>{formatDate(a.tx_time)}</div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{a.customer_name} <span className={`badge badge-${a.severity === 'HIGH' ? 'red' : a.severity === 'MEDIUM' ? 'orange' : 'green'}`}>{a.severity}</span></div>
                  <div style={{ fontSize: 12, color: '#7A6548' }}>{a.rule} · ₹{a.amount.toLocaleString()}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
