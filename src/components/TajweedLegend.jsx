import { TAJWEED_RULES } from '../lib/quranApi';

export default function TajweedLegend() {
  const seen = new Set();
  return (
    <div className="legend">
      {Object.entries(TAJWEED_RULES).filter(([, r]) => !seen.has(r.label) && seen.add(r.label)).map(([k, r]) => (
        <span key={k}><i style={{ background: r.color }} />{r.label}</span>
      ))}
    </div>
  );
}
