/**
 * @file The main timeline component that manages the arrangement of blocks.
 * This component is a drop target for new blocks from the palette and for reordering existing blocks.
 * It also orchestrates the rendering of the blocks themselves, the central spine, and the link metrics.
 */

import React, { useEffect, useRef, useState } from 'react';
import { useDrop } from 'react-dnd';
import useLineupStore from '../../state/lineupStore';
import { BlockType } from '../../types/lineup';
import TimelineBlock from './TimelineBlock';
import VerticalSpine from './VerticalSpine';
import LinkStatsDots from './LinkStatsDots';
import LinkMetrics from './LinkMetrics';

/**
 * Defines the shape of the position data calculated for icons and dots on the timeline spine.
 */
interface Positions {
  icons: { id: string; top: number; type: BlockType }[];
  dots: { id: string; top: number }[];
}

/**
 * A component representing the empty state of the timeline, prompting the user to add a block.
 * It acts as a drop zone for the very first block.
 */
const EmptyDropZone = () => {
  const { addBlock } = useLineupStore();
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'BLOCK', // Accepts new blocks from the palette
    drop: (item: { type: BlockType }) => addBlock(item.type, 0), // Add the new block at the first position
    collect: (monitor) => ({ isOver: monitor.isOver() }),
  }));

  return (
    <div ref={drop} className="drop-zone-placeholder" style={{ backgroundColor: isOver ? '#f0f0f0' : 'transparent' }}>
      <h3>Drop a Component to Start</h3>
    </div>
  );
};

/**
 * The main Timeline component.
 */
const Timeline: React.FC = () => {
  const { blocks, addBlock } = useLineupStore();
  const [positions, setPositions] = useState<Positions>({ icons: [], dots: [] });
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timelineContainerRef = useRef<HTMLDivElement>(null);
  const [, forceUpdate] = useState({}); // Used to force re-renders on hover events

  const [{ isOver, clientOffset }, drop] = useDrop(() => ({
    accept: 'BLOCK', // This drop target is for new blocks from the palette
    drop: (item: { type: BlockType }, monitor) => {
      const offset = monitor.getClientOffset();
      if (!offset) return;
      const dropY = offset.y;
      const dropIndex = findDropIndex(dropY);
      addBlock(item.type, dropIndex);
    },
    // The hover event is used to trigger a re-render, which allows the insertion line to be drawn.
    hover: () => {
      forceUpdate({})
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      clientOffset: monitor.getClientOffset(),
    }),
  }), [blocks]); // Dependency on `blocks` is crucial to avoid stale closures

  /**
   * Determines the correct index to insert a new block based on the drop position.
   * @param dropY The viewport Y-coordinate of the drop.
   * @returns The calculated index for the new block.
   */
  const findDropIndex = (dropY: number) => {
    if (!timelineContainerRef.current) return blocks.length;

    // Iterate over existing blocks to find the first one that is below the drop position.
    for (let i = 0; i < blockRefs.current.length; i++) {
      const blockEl = blockRefs.current[i];
      if (blockEl) {
        const rect = blockEl.getBoundingClientRect();
        const middleY = rect.top + rect.height / 2;

        if (dropY < middleY) {
          return i;
        }
      }
    }
    // If the drop position is below all existing blocks, return the last index.
    return blocks.length;
  };

  // Effect to calculate the positions of icons and dots for the spine and metrics.
  useEffect(() => {
    // Ensure refs array is in sync with the number of blocks.
    blockRefs.current = blockRefs.current.slice(0, blocks.length);
    
    const calculatePositions = () => {
      const newIcons: Positions['icons'] = [];
      const newDots: Positions['dots'] = [];

      blockRefs.current.forEach((el, index) => {
        if (el) {
          const block = blocks[index];
          const top = el.offsetTop;
          const height = el.offsetHeight;

          // Icon is positioned at the vertical center of the block.
          newIcons.push({ id: block.id, top: top + height / 2, type: block.type });

          // Dot is positioned in the space between this block and the next.
          if (index < blocks.length - 1) {
            const nextEl = blockRefs.current[index + 1];
            if (nextEl) {
              const space = nextEl.offsetTop - (top + height);
              newDots.push({ id: block.id, top: top + height + space / 2 });
            }
          }
        }
      });
      setPositions({ icons: newIcons, dots: newDots });
    };

    // Use a ResizeObserver to recalculate positions if any block changes size (e.g., accordion expands).
    const observer = new ResizeObserver(calculatePositions);
    blockRefs.current.forEach(el => el && observer.observe(el));

    calculatePositions(); // Initial calculation
    window.addEventListener('resize', calculatePositions); // Recalculate on window resize

    return () => {
      window.removeEventListener('resize', calculatePositions);
      observer.disconnect();
    };

  }, [blocks]);

  /**
   * Renders a horizontal line to indicate where a new block will be inserted.
   * @returns A JSX element for the insertion line, or null if not dragging.
   */
  const renderInsertionLine = () => {
    if (!isOver || !clientOffset) return null;
    const dropIndex = findDropIndex(clientOffset.y);
    let top = 0;

    if (dropIndex === 0) {
      // Line at the top of the first block
      top = blockRefs.current[0]?.offsetTop ?? 10;
    } else if (dropIndex === blocks.length) {
      // Line at the bottom of the last block
      const lastBlock = blockRefs.current[blocks.length - 1];
      if (lastBlock) {
        top = lastBlock.offsetTop + lastBlock.offsetHeight;
      }
    } else {
      // Line between two blocks
      const prevBlock = blockRefs.current[dropIndex - 1];
      const nextBlock = blockRefs.current[dropIndex];
      if (prevBlock && nextBlock) {
        top = (prevBlock.offsetTop + prevBlock.offsetHeight + nextBlock.offsetTop) / 2;
      }
    }

    return <div className="insertion-line" style={{ top: `${top}px`, width: 'calc(50% - 2rem)' }} />;
  };

  return (
    <div className="timeline-grid" ref={timelineContainerRef}>
      {blocks.length === 0 ? (
        <EmptyDropZone />
      ) : (
        <div ref={drop} className="timeline-blocks-container">
          {renderInsertionLine()}
          {blocks.map((block, index) => (
            // We use a ref callback to populate the array of block DOM elements.
            <div key={block.id} ref={(el) => (blockRefs.current[index] = el)}>
              <TimelineBlock index={index} block={block} />
            </div>
          ))}
        </div>
      )}
      {/* These components are rendered on top of the timeline grid */}
      <VerticalSpine iconPositions={positions.icons} />
      <LinkStatsDots dotPositions={positions.dots} />
      <LinkMetrics dotPositions={positions.dots} />
    </div>
  );
};

export default Timeline;