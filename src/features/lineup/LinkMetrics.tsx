import React from 'react';

interface LinkMetricsProps {
  dotPositions: { id: string; top: number }[];
}

const LinkMetrics: React.FC<LinkMetricsProps> = ({ dotPositions }) => {
  return (
    <div className="link-metrics-container">
      {dotPositions.map(pos => (
        <div key={pos.id} className="link-metric-item" style={{ top: `${pos.top}px` }}>
          <p>EVM: xx.x dB</p>
          <p>SNR: yy.y dB</p>
        </div>
      ))}
    </div>
  );
};

export default LinkMetrics;
