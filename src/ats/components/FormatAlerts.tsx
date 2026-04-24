import React from 'react';

export const FormatAlerts: React.FC<{ alerts: string[] }> = ({ alerts }) => (
  <div style={{ border: '1px solid #e2e8f0', padding: 16, borderRadius: 12 }}>
    <h3 style={{ marginTop: 0 }}>Formatting & Structure</h3>
    {alerts.length === 0 && <p>Great formatting detected.</p>}
    <ul>{alerts.map(a => <li key={a}>{a}</li>)}</ul>
  </div>
);
