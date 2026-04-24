import React from 'react';

interface Props {
  overall: number;
  breakdown: { keywords: number; formatting: number; readability: number; experience_relevance: number; extras: number };
}

export const ScoreCard: React.FC<Props> = ({ overall, breakdown }) => {
  const entries: [string, number][] = [
    ['Keywords', breakdown.keywords],
    ['Formatting', breakdown.formatting],
    ['Readability', breakdown.readability],
    ['Experience', breakdown.experience_relevance],
    ['Extras', breakdown.extras]
  ];
  return (
    <div className="score-card">
      <h2>Overall Score: {overall.toFixed(1)}</h2>
      <div className="grid" style={{ display: 'grid', gap: '0.75rem' }}>
        {entries.map(([label, value]) => (
          <div key={label} style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 12 }}>{label} {value.toFixed(1)}</span>
            <div style={{ background: '#eee', height: 8, borderRadius: 4 }}>
              <div style={{ width: `${value}%`, background: '#2563eb', height: 8, borderRadius: 4 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
