export default function StatCard({ icon, label, value, delta, deltaDir, color }) {
  const colors = {
    red:    '#C0392B',
    orange: '#E67E22',
    green:  '#27AE60',
    blue:   '#1A4A8A',
  };
  const c = colors[color] || colors.blue;

  return (
    <div style={{
      background: '#FFFCF7', border: '1.5px solid #E8D9C0',
      borderRadius: 20, padding: 20, position: 'relative', overflow: 'hidden',
      transition: 'box-shadow 0.2s',
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0, width: 80, height: 80,
        borderRadius: '0 20px 0 80px', background: c, opacity: 0.06,
      }} />
      <div style={{ fontSize: 20, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 12, color: '#7A6548', fontFamily: 'DM Mono, monospace', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 30, fontWeight: 700, lineHeight: 1, color: c, marginBottom: 6 }}>{value}</div>
      {delta && (
        <div style={{ fontSize: 12, color: '#7A6548' }}>
          <span style={{ fontFamily: 'DM Mono, monospace', fontWeight: 500, color: deltaDir === 'up' ? '#C0392B' : '#27AE60' }}>
            {deltaDir === 'up' ? '↑' : '↓'} {delta}
          </span>
        </div>
      )}
    </div>
  );
}
