import React from 'react';

interface Props {
  found: string[];
  missingMust: string[];
  missingNice: string[];
}

export const KeywordCoverage: React.FC<Props> = ({ found, missingMust, missingNice }) => {
  const Chip = ({ text, type }: { text: string; type: 'found' | 'missing' }) => (
    <span style={{
      padding: '4px 8px',
      borderRadius: 12,
      fontSize: 12,
      background: type === 'found' ? '#d1fae5' : '#fee2e2',
      color: type === 'found' ? '#065f46' : '#991b1b',
      display: 'inline-block'
    }}>{text}</span>
  );
  return (
    <div>
      <h3>Keyword Coverage</h3>
      <div>
        <strong>Found ({found.length}):</strong> <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{found.map(k => <Chip key={k} text={k} type="found" />)}</div>
      </div>
      <div style={{ marginTop: 12 }}>
        <strong>Missing (Must-Have {missingMust.length}):</strong> <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{missingMust.map(k => <Chip key={k} text={k} type="missing" />)}</div>
      </div>
      <div style={{ marginTop: 12 }}>
        <strong>Missing (Nice-to-Have {missingNice.length}):</strong> <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{missingNice.map(k => <Chip key={k} text={k} type="missing" />)}</div>
      </div>
    </div>
  );
};
