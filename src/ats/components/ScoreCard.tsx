import React from 'react';

interface Props {
  overall: number;
  breakdown: { [k: string]: number };
}

export const ScoreCard: React.FC<Props> = ({ overall, breakdown }) => {
  const entries = Object.entries(breakdown) as [string, number][];
  return (
    <div style={{ border: '1px solid #e2e8f0', padding: 16, borderRadius: 12 }}>
      <h2 style={{ margin: 0 }}>Overall Score: {overall.toFixed(1)}</h2>
      <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
        {entries.map(([k, v]) => (
          <div key={k}>
            <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>{k}</div>
            <div style={{ background: '#f1f5f9', height: 8, borderRadius: 4, position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, width: `${v}%`, background: '#3b82f6', borderRadius: 4 }} />
            </div>
            <div style={{ fontSize: 12 }}>{v.toFixed(1)}%</div>
          </div>
        ))}
      </div>
    </div>
  );
};
