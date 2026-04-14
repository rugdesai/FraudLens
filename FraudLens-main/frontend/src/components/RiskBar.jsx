import { getRiskColor } from '../utils/ruleEngine';

export default function RiskBar({ score }) {
  const color = getRiskColor(score);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 8, background: 'linear-gradient(90deg, rgba(54,230,255,0.08), rgba(76,125,255,0.08))', borderRadius: 999, overflow: 'hidden', border: '1px solid rgba(76,125,255,0.08)' }}>
        <div style={{ height: '100%', width: score + '%', background: `linear-gradient(90deg, ${color}, ${color}cc)`, borderRadius: 999, transition: 'width 0.5s' }} />
      </div>
      <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 12, fontWeight: 500, color, minWidth: 24 }}>{score}</span>
    </div>
  );
}