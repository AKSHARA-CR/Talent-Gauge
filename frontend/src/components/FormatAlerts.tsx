import React from 'react';

export const FormatAlerts: React.FC<{ alerts: string[] }> = ({ alerts }) => {
  if (!alerts.length) return <div><h3>Formatting</h3><p style={{ color: '#059669' }}>No critical ATS formatting issues detected.</p></div>;
  return (
    <div>
      <h3>Formatting Alerts</h3>
      <ul style={{ paddingLeft: 18 }}>
        {alerts.map(a => <li key={a} style={{ color: '#b45309' }}>{a}</li>)}
      </ul>
    </div>
  );
};
