import React from 'react';

interface Props {
  keywordAdditions: string[];
  sectionFixes: string[];
  bulletRewrites: string[];
}

export const Recommendations: React.FC<Props> = ({ keywordAdditions, sectionFixes, bulletRewrites }) => (
  <div style={{ border: '1px solid #e2e8f0', padding: 16, borderRadius: 12 }}>
    <h3 style={{ marginTop: 0 }}>Recommendations</h3>
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <strong>Add Keywords</strong>
        <ul>{keywordAdditions.map(k => <li key={k}>{k}</li>)}</ul>
      </div>
      <div>
        <strong>Section Fixes</strong>
        <ul>{sectionFixes.map(s => <li key={s}>{s}</li>)}</ul>
      </div>
      <div>
        <strong>Bullet Rewrite Examples</strong>
        <ul>{bulletRewrites.map(b => <li key={b}>{b}</li>)}</ul>
      </div>
    </div>
  </div>
);
