import React from 'react';

interface LinkStatsDotsProps {
  dotPositions: { id: string; top: number }[];
}

const LinkStatsDots: React.FC<LinkStatsDotsProps> = ({ dotPositions }) => {
  return (
    <div className="link-stats-dots">
      {dotPositions.map(pos => (
        <div
          key={`dot-${pos.id}`}
          className="link-dot"
          style={{ top: `${pos.top}px` }}
        />
      ))}
    </div>
  );
};

export default LinkStatsDots;
