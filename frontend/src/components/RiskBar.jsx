import { getRiskColor } from '../utils/ruleEngine';

export default function RiskBar({ score }) {
  const color = getRiskColor(score);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 6, background: '#FAF0E2', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: score + '%', background: color, borderRadius: 3, transition: 'width 0.5s' }} />
      </div>
      <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 12, fontWeight: 500, color, minWidth: 24 }}>{score}</span>
    </div>
  );
}
