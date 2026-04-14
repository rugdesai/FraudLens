import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart, registerables } from 'chart.js';
import { useDB } from '../utils/DBContext';
import { formatAmount, formatDate } from '../utils/ruleEngine';

Chart.register(...registerables);

function randInt(a, b) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

const RULE_COLORS = ['#c26b4f', '#d7a852', '#5f7f68', '#5e7f9e', '#7e6b8a'];

export default function Dashboard() {
  const { transactions, fraudAlerts } = useDB();
  const navigate = useNavigate();
  const trendRef = useRef(null);
  const trendChart = useRef(null);

  const openAlerts = fraudAlerts.filter((alert) => alert.status === 'OPEN').length;
  const avgRisk = Math.round(fraudAlerts.reduce((sum, alert) => sum + alert.risk_score, 0) / (fraudAlerts.length || 1));
  const flaggedTotal = fraudAlerts.reduce((sum, alert) => sum + alert.amount, 0);
  const latestAlert = fraudAlerts[0];

  const ruleCounts = {};
  fraudAlerts.forEach((alert) => {
    ruleCounts[alert.rule] = (ruleCounts[alert.rule] || 0) + 1;
  });
  const ruleRows = Object.entries(ruleCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const ruleMax = ruleRows[0]?.[1] || 1;

  useEffect(() => {
    if (!trendRef.current) return;
    trendChart.current?.destroy();

    const labels = [];
    const total = [];
    const flagged = [];

    for (let i = 13; i >= 0; i -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }));
      total.push(randInt(10, 28));
      flagged.push(randInt(1, 6));
    }

    trendChart.current = new Chart(trendRef.current, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'All transactions',
            data: total,
            borderColor: 'rgba(120, 100, 90, 0.35)',
            backgroundColor: 'transparent',
            tension: 0.35,
            pointRadius: 0,
            borderWidth: 1.5,
          },
          {
            label: 'Flagged',
            data: flagged,
            borderColor: '#c26b4f',
            backgroundColor: 'rgba(194, 107, 79, 0.14)',
            tension: 0.35,
            fill: true,
            pointRadius: 3,
            pointHoverRadius: 4,
            pointBackgroundColor: '#c26b4f',
            pointBorderColor: '#fff7ee',
            pointBorderWidth: 1.5,
            borderWidth: 2.2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#2d211d',
            borderColor: 'rgba(255, 238, 214, 0.16)',
            borderWidth: 1,
            titleColor: '#fff6ea',
            bodyColor: '#eadbc9',
            padding: 12,
            cornerRadius: 12,
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 }, color: '#8a766c', maxTicksLimit: 7 },
            border: { display: false },
          },
          y: {
            grid: { color: 'rgba(95, 68, 57, 0.08)' },
            ticks: { font: { size: 11 }, color: '#8a766c' },
            border: { display: false },
          },
        },
      },
    });

    return () => trendChart.current?.destroy();
  }, [fraudAlerts]);

  const recentAlerts = fraudAlerts.slice(0, 4);

  return (
    <div style={{ color: 'inherit' }}>
      <div className="editorial-hero">
        <div
          className="editorial-panel editorial-panel--accent"
          style={{
            position: 'relative',
            overflow: 'hidden',
            minHeight: 280,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -40,
              right: -30,
              width: 180,
              height: 180,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(194, 107, 79, 0.2), rgba(194, 107, 79, 0))',
            }}
          />
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                borderRadius: 999,
                background: 'rgba(255, 251, 245, 0.72)',
                border: '1px solid rgba(95, 68, 57, 0.08)',
                fontSize: 11,
                textTransform: 'uppercase',
                letterSpacing: '0.18em',
                color: 'var(--color-text-secondary)',
                marginBottom: 18,
              }}
            >
              <LiveDot />
              Daily composition
            </div>
            <div
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 64,
                lineHeight: 0.95,
                letterSpacing: '-0.05em',
                maxWidth: 620,
                marginBottom: 14,
              }}
            >
              A slower, sharper way to read fraud signals.
            </div>
            <div style={{ maxWidth: 560, fontSize: 15, lineHeight: 1.8, color: 'var(--color-text-secondary)' }}>
              The dashboard now behaves more like a studio wall: headline insights first, active tension points second,
              and the technical detail sitting just beneath the surface when you want it.
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginTop: 26 }}>
            <button
              onClick={() => navigate('/checker')}
              style={primaryButton}
            >
              Run a manual check
            </button>
            <button
              onClick={() => navigate('/alerts')}
              style={secondaryButton}
            >
              Review open alerts
            </button>
          </div>
        </div>

        <div className="editorial-panel" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
            <div>
              <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', color: 'var(--color-text-tertiary)', marginBottom: 8 }}>
                Curator note
              </div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 34, lineHeight: 1 }}>
                Active pulse
              </div>
            </div>
            <div
              style={{
                padding: '8px 10px',
                borderRadius: 999,
                background: 'rgba(95, 127, 104, 0.12)',
                border: '1px solid rgba(95, 127, 104, 0.16)',
                fontSize: 11,
                color: '#496252',
              }}
            >
              {openAlerts} unresolved
            </div>
          </div>

          <div style={{ padding: 18, borderRadius: 20, background: 'rgba(95, 127, 104, 0.08)', border: '1px solid rgba(95, 127, 104, 0.12)' }}>
            <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 8 }}>Latest alert</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>{latestAlert?.customer_name || 'No live alerts'}</div>
            <div style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--color-text-secondary)' }}>
              {latestAlert
                ? `${latestAlert.rule} triggered on ${formatDate(latestAlert.created_at)} for ${formatAmount(latestAlert.amount)}.`
                : 'Everything is currently quiet.'}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <MiniMetric label="Avg risk score" value={`${avgRisk}/100`} tone="#d7a852" />
            <MiniMetric label="Flagged value" value={formatAmount(flaggedTotal)} tone="#5e7f9e" />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14, marginBottom: 22 }}>
        <StatCard label="Active alerts" value={openAlerts} accent="#b95345" delta="3 more than the last sweep" />
        <StatCard label="Avg risk score" value={avgRisk} accent="#d7a852" delta="Elevated across this week" />
        <StatCard label="Total transactions" value={transactions.length.toLocaleString()} accent="#5f7f68" delta="Steady daily volume" />
        <StatCard label="Flagged amount" value={formatAmount(flaggedTotal)} accent="#5e7f9e" delta="Concentrated in premium transfers" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 0.95fr', gap: 16, marginBottom: 16 }}>
        <section style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
            <div>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 34, lineHeight: 1, marginBottom: 6 }}>
                Fraud trend
              </div>
              <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                Last 14 days of overall activity against flagged transaction rhythm.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 14 }}>
              <Legend color="#c26b4f" label="Flagged" />
              <Legend color="rgba(120, 100, 90, 0.35)" label="All traffic" />
            </div>
          </div>
          <div style={{ position: 'relative', height: 260 }}>
            <canvas ref={trendRef} />
          </div>
        </section>

        <section style={card}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, lineHeight: 1, marginBottom: 6 }}>
            Dominant triggers
          </div>
          <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 18 }}>
            Which rules are shaping today&apos;s mood board of alerts.
          </div>
          {ruleRows.map(([rule, count], index) => (
            <div key={rule} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{rule}</div>
                <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{count}</div>
              </div>
              <div style={{ height: 10, borderRadius: 999, background: 'rgba(95, 68, 57, 0.08)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.round((count / ruleMax) * 100)}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: RULE_COLORS[index],
                  }}
                />
              </div>
            </div>
          ))}
        </section>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 16 }}>
        <section style={card}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, lineHeight: 1, marginBottom: 6 }}>
            Recent alert ledger
          </div>
          <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 18 }}>
            A quick editorial pass on the most recent anomalies coming through the system.
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {recentAlerts.map((alert) => (
              <div
                key={alert.id}
                style={{
                  padding: 16,
                  borderRadius: 18,
                  background: 'rgba(255, 251, 245, 0.68)',
                  border: '1px solid rgba(95, 68, 57, 0.1)',
                  display: 'grid',
                  gridTemplateColumns: 'auto 1fr auto',
                  gap: 14,
                  alignItems: 'start',
                }}
              >
                <div
                  style={{
                    width: 12,
                    height: 12,
                    marginTop: 4,
                    borderRadius: '50%',
                    background: alert.severity === 'HIGH' ? '#b95345' : alert.severity === 'MEDIUM' ? '#d7a852' : '#5f7f68',
                    boxShadow: `0 0 0 8px ${alert.severity === 'HIGH' ? 'rgba(185, 83, 69, 0.12)' : alert.severity === 'MEDIUM' ? 'rgba(215, 168, 82, 0.12)' : 'rgba(95, 127, 104, 0.12)'}`,
                  }}
                />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{alert.customer_name}</div>
                  <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>
                    {alert.rule} on {formatDate(alert.created_at)} with a risk score of {alert.risk_score}.
                  </div>
                </div>
                <div style={severityChip(alert.severity)}>{alert.severity}</div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ ...card, background: 'linear-gradient(180deg, rgba(46, 34, 28, 0.96), rgba(37, 58, 49, 0.94))', color: '#f9efe5' }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', color: 'rgba(249, 239, 229, 0.56)', marginBottom: 8 }}>
            Studio brief
          </div>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, lineHeight: 0.98, marginBottom: 12 }}>
            Patterns worth keeping in view
          </div>
          <div style={{ fontSize: 14, lineHeight: 1.8, color: 'rgba(249, 239, 229, 0.74)', marginBottom: 18 }}>
            Use this panel like an exhibition note: it frames what matters before you dive into rule internals or record-level detail.
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            <InsightRow title="High urgency" body={`${openAlerts} alerts are still unresolved and should be triaged first.`} />
            <InsightRow title="Value concentration" body={`${formatAmount(flaggedTotal)} is sitting inside the flagged queue.`} />
            <InsightRow title="Narrative trigger" body={latestAlert ? `${latestAlert.customer_name} anchors the most recent anomaly chain.` : 'No new anomaly chain detected.'} />
          </div>
        </section>
      </div>
    </div>
  );
}

const card = {
  background: 'var(--color-background-primary)',
  border: '1px solid rgba(95, 68, 57, 0.12)',
  borderRadius: 26,
  padding: 24,
  boxShadow: '0 18px 40px rgba(75, 50, 37, 0.08)',
  backdropFilter: 'blur(12px)',
};

const primaryButton = {
  fontSize: 13,
  fontWeight: 700,
  padding: '12px 18px',
  borderRadius: 999,
  border: '1px solid transparent',
  background: 'linear-gradient(135deg, #c26b4f, #d7a852)',
  color: '#fffaf2',
  cursor: 'pointer',
  boxShadow: '0 16px 28px rgba(194, 107, 79, 0.22)',
};

const secondaryButton = {
  fontSize: 13,
  fontWeight: 700,
  padding: '12px 18px',
  borderRadius: 999,
  border: '1px solid rgba(95, 68, 57, 0.14)',
  background: 'rgba(255, 248, 237, 0.72)',
  color: 'var(--color-text-primary)',
  cursor: 'pointer',
};

function LiveDot() {
  return (
    <span
      style={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: '#c26b4f',
        display: 'inline-block',
        boxShadow: '0 0 0 6px rgba(194, 107, 79, 0.12)',
      }}
    />
  );
}

function MiniMetric({ label, value, tone }) {
  return (
    <div style={{ padding: 16, borderRadius: 18, background: 'rgba(255, 251, 245, 0.68)', border: '1px solid rgba(95, 68, 57, 0.08)' }}>
      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: tone }}>{value}</div>
    </div>
  );
}

function StatCard({ label, value, accent, delta }) {
  return (
    <div
      style={{
        background: 'linear-gradient(180deg, rgba(255, 251, 245, 0.82), rgba(250, 240, 227, 0.78))',
        border: '1px solid rgba(95, 68, 57, 0.1)',
        borderRadius: 22,
        padding: '18px 20px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 14px 30px rgba(75, 50, 37, 0.07)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at top right, ${accent}22, transparent 28%)`,
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'absolute', top: 16, right: 18, width: 12, height: 12, borderRadius: '50%', background: accent, boxShadow: `0 0 0 8px ${accent}18` }} />
      <div style={{ position: 'relative' }}>
        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 10 }}>{label}</div>
        <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.04em' }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 12 }}>{delta}</div>
      </div>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--color-text-secondary)' }}>
      <div style={{ width: 26, height: 3, borderRadius: 999, background: color }} />
      {label}
    </div>
  );
}

function InsightRow({ title, body }) {
  return (
    <div style={{ padding: 14, borderRadius: 18, background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 248, 237, 0.08)' }}>
      <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.14em', color: 'rgba(249, 239, 229, 0.48)', marginBottom: 6 }}>
        {title}
      </div>
      <div style={{ fontSize: 14, lineHeight: 1.7, color: '#f9efe5' }}>{body}</div>
    </div>
  );
}

function severityChip(level) {
  const tones = {
    HIGH: { background: 'rgba(185, 83, 69, 0.12)', color: '#9f4136', border: '1px solid rgba(185, 83, 69, 0.14)' },
    MEDIUM: { background: 'rgba(215, 168, 82, 0.14)', color: '#9f742a', border: '1px solid rgba(215, 168, 82, 0.16)' },
    LOW: { background: 'rgba(95, 127, 104, 0.12)', color: '#496252', border: '1px solid rgba(95, 127, 104, 0.16)' },
  };

  return {
    ...tones[level],
    padding: '6px 10px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  };
}
