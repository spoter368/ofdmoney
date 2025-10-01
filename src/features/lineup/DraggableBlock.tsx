/**
 * @file A draggable component representing a new block in the component palette.
 * This component is a drag source that can be dropped onto the timeline.
 */

import React, { useEffect } from 'react';
import { useDrag } from 'react-dnd';
import { Card } from 'react-bootstrap';
import { BlockType } from '../../types/lineup';

interface DraggableBlockProps {
  type: BlockType;
}

/**
 * A simple, draggable block used in the component palette.
 * When dragged, it carries its `BlockType` as data, which the timeline
 * uses to create and add a new block to the state.
 */
const DraggableBlock: React.FC<DraggableBlockProps> = ({ type }) => {
  const [{ isDragging, clientOffset }, drag] = useDrag(() => ({
    // The `type` here is a string that identifies the drag source. 
    // The timeline's drop target must `accept` this same type.
    type: 'BLOCK',
    // `item` is the data payload that gets passed to the drop target.
    item: { type },
    // `collect` is a function that gathers props to inject into the component.
    // Here, we use it to change the opacity while dragging.
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
      clientOffset: monitor.getClientOffset(),
    }),
  }));

  // This effect implements auto-scrolling of the timeline when a block is dragged
  // near the top or bottom edge of the scrollable container.
  // TODO: This is duplicated in TimelineBlock.tsx and could be extracted into a custom hook.
  useEffect(() => {
    if (!isDragging || !clientOffset) {
      return;
    }

    const scrollContainer = document.getElementById('timeline-scroll-container');
    if (!scrollContainer) return;

    let animationFrameId: number | null = null;

    const scroll = () => {
      if (!clientOffset) return;
      const containerRect = scrollContainer.getBoundingClientRect();
      const { top, bottom, height } = containerRect;
      const { y: cursorY } = clientOffset;

      // Define a threshold area at the top and bottom of the container.
      const scrollThreshold = height * 0.15;
      let scrollSpeed = 0;

      // Determine scroll speed based on how close the cursor is to the edge.
      if (cursorY < top + scrollThreshold) {
        const distance = top + scrollThreshold - cursorY;
        scrollSpeed = -Math.min(30, Math.max(5, (distance / scrollThreshold) * 30));
      } else if (cursorY > bottom - scrollThreshold) {
        const distance = cursorY - (bottom - scrollThreshold);
        scrollSpeed = Math.min(30, Math.max(5, (distance / scrollThreshold) * 30));
      }

      // If scrolling is needed, apply it and request the next animation frame.
      if (scrollSpeed !== 0) {
        scrollContainer.scrollTop += scrollSpeed;
        animationFrameId = requestAnimationFrame(scroll);
      } else {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      }
    };

    animationFrameId = requestAnimationFrame(scroll);

    // Cleanup function to cancel the animation frame when the drag ends.
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isDragging, clientOffset]);


  return (
    // The `drag` ref is attached to this div, making it the draggable element.
    <div ref={drag}>
      <Card 
        body 
        className="mb-2"
        style={{ 
          cursor: 'move', 
          opacity: isDragging ? 0.5 : 1 // Visual feedback when dragging
        }}
      >
        {type}
      </Card>
    </div>
  );
};

export default DraggableBlock;
