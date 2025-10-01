import React from 'react';
import { BlockType } from '../../types/lineup';

interface VerticalSpineProps {
  iconPositions: { id: string; top: number; type: BlockType }[];
}

const VerticalSpine: React.FC<VerticalSpineProps> = ({ iconPositions }) => {

  const getIconPath = (blockType: string) => {
    // Vite requires static paths for assets at build time.
    return `/src/icons/${blockType}.png`;
  };

  return (
    <div className="vertical-spine">
      {iconPositions.map(pos => (
        <img
          key={pos.id}
          src={getIconPath(pos.type)}
          alt={pos.type}
          className="spine-icon"
          style={{ top: `${pos.top}px` }}
        />
      ))}
    </div>
  );
};

export default VerticalSpine;