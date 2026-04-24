import React from 'react';

interface Props {
  keywordAdditions: string[];
  sectionFixes: string[];
  bulletRewrites: string[];
}

export const Recommendations: React.FC<Props> = ({ keywordAdditions, sectionFixes, bulletRewrites }) => {
  const copyAll = () => {
    const text = [
      'Keyword Additions:', ...keywordAdditions,
      '', 'Section Fixes:', ...sectionFixes,
      '', 'Bullet Rewrites:', ...bulletRewrites
    ].join('\n');
    navigator.clipboard.writeText(text).catch(() => {});
  };
  return (
    <div>
      <h3>Recommendations</h3>
      <button onClick={copyAll} style={{ marginBottom: 8 }}>Copy All</button>
      <div>
        <strong>Keyword Additions</strong>
        <ul>{keywordAdditions.map(k => <li key={k}>{k}</li>)}</ul>
      </div>
      <div>
        <strong>Section Fixes</strong>
        <ul>{sectionFixes.map(k => <li key={k}>{k}</li>)}</ul>
      </div>
      <div>
        <strong>Bullet Rewrites</strong>
        <ul>{bulletRewrites.map(k => <li key={k}>{k}</li>)}</ul>
      </div>
    </div>
  );
};
