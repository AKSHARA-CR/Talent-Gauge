import React from 'react';

interface Props {
  found: string[];
  missingMust: string[];
  missingNice: string[];
}

export const KeywordCoverage: React.FC<Props> = ({ found, missingMust, missingNice }) => (
  <div style={{ border: '1px solid #e2e8f0', padding: 16, borderRadius: 12 }}>
    <h3 style={{ marginTop: 0 }}>Keyword Coverage</h3>
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      <div>
        <strong>Found ({found.length})</strong>
        <ul>{found.map(k => <li key={k}>{k}</li>)}</ul>
      </div>
      <div>
        <strong>Missing (Must) ({missingMust.length})</strong>
        <ul>{missingMust.map(k => <li key={k}>{k}</li>)}</ul>
      </div>
      <div>
        <strong>Missing (Nice) ({missingNice.length})</strong>
        <ul>{missingNice.map(k => <li key={k}>{k}</li>)}</ul>
      </div>
    </div>
  </div>
);
