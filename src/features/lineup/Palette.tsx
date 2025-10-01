/**
 * @file A component that displays a palette of available block types that can be dragged onto the timeline.
 */

import React from 'react';
import { Card } from 'react-bootstrap';
import { BlockType } from '../../types/lineup';
import DraggableBlock from './DraggableBlock';

/**
 * The Palette component renders a list of all available `BlockType`s as draggable items.
 * These items can be dragged from the palette and dropped onto the timeline to create new blocks.
 */
const Palette: React.FC = () => {
  // Get an array of all possible block types from the BlockType enum.
  const blockTypes = Object.values(BlockType);

  return (
    <Card>
      <Card.Header>Components</Card.Header>
      <Card.Body style={{ maxHeight: 'calc(100vh - 5rem)', overflowY: 'auto' }}>
        {/* Map over the available block types and render a draggable block for each one. */}
        {blockTypes.map((type) => (
          <DraggableBlock key={type} type={type} />
        ))}
      </Card.Body>
    </Card>
  );
};

export default Palette;
