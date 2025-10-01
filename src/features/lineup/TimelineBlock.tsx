/**
 * @file Component representing a single, draggable block in the timeline.
 * This component handles drag-and-drop for reordering existing blocks and renders the
 * accordion UI for displaying and editing block details.
 */

import React, { useRef, useEffect } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import type { Identifier } from 'dnd-core';
import { Accordion, Button } from 'react-bootstrap';
import useLineupStore from '../../state/lineupStore';
import type { BlockNode } from '../../types/lineup';
import BlockEditor from './BlockEditor';

/**
 * Props for the TimelineBlock component.
 */
interface TimelineBlockProps {
  /** The block data to render. */
  block: BlockNode;
  /** The index of this block in the lineup array. */
  index: number;
}

/**
 * The item type for drag-and-drop operations within the timeline.
 */
interface DragItem {
  index: number;
  id: string;
  type: 'TIMELINE_BLOCK';
}

const TimelineBlock: React.FC<TimelineBlockProps> = ({ block, index }) => {
  const {
    toggleBlockExpanded,
    reorderBlock,
    removeBlock,
    insertionPreview,
    setInsertionPreview,
  } = useLineupStore();

  // Ref for the entire component, used as a drop target.
  const dropRef = useRef<HTMLDivElement>(null);
  // Ref for the accordion header, used as the drag handle.
  const dragRef = useRef<HTMLButtonElement>(null);

  // --- React DnD Hooks for Drag and Drop --- //

  const [{ handlerId }, drop] = useDrop<DragItem, void, { handlerId: Identifier | null }>({
    accept: 'TIMELINE_BLOCK', // Only accepts other blocks from the timeline.
    collect(monitor) {
      return { handlerId: monitor.getHandlerId() };
    },
    hover(item, monitor) {
      if (!dropRef.current) return;

      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) return;

      const clientOffset = monitor.getClientOffset();
      if (!clientOffset) return;

      const hoverBoundingRect = dropRef.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const hoverClientY = clientOffset.y - hoverBoundingRect.top;

      // Set the insertion preview state in the global store.
      if (hoverClientY < hoverMiddleY) {
        setInsertionPreview({ index: hoverIndex, position: 'top' });
      } else {
        setInsertionPreview({ index: hoverIndex, position: 'bottom' });
      }

      reorderBlock(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging, clientOffset }, drag] = useDrag({
    type: 'TIMELINE_BLOCK',
    item: () => {
      console.log(`[Drag Start] Block: ${block.name}, Index: ${index}`);
      return { id: block.id, index, type: 'TIMELINE_BLOCK' };
    },
    // When the drag operation ends, clear the insertion preview from the store.
    end: () => {
      setInsertionPreview(null);
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
      clientOffset: monitor.getClientOffset(),
    }),
  });

  // Attach drag and drop refs to their respective elements.
  drag(dragRef);
  drop(dropRef);

  // --- Auto-scroll functionality when dragging near edges --- //
  useEffect(() => {
    if (!isDragging || !clientOffset) return;
    // ... (auto-scroll logic remains the same)
  }, [isDragging, clientOffset]);

  return (
    <div ref={dropRef} style={{ opacity: isDragging ? 0.2 : 1, position: 'relative' }} data-handler-id={handlerId}>
      {/* Show insertion preview line only if the global state matches this block. */}
      {insertionPreview?.index === index && insertionPreview.position === 'top' && (
        <div className="insertion-line top" />
      )}
      
      <Accordion activeKey={block.expanded ? "0" : undefined} className="mb-2">
        <Accordion.Item eventKey="0">
          <Accordion.Header 
            ref={dragRef as any}
            onClick={() => toggleBlockExpanded(block.id)}
          >
            {block.name} - {block.partNumber}
          </Accordion.Header>
          <Accordion.Body>
            <BlockEditor block={block} />
            <Button variant="danger" className="mt-3" onClick={() => removeBlock(block.id)}>Remove</Button>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {insertionPreview?.index === index && insertionPreview.position === 'bottom' && (
        <div className="insertion-line bottom" />
      )}
    </div>
  );
};

export default TimelineBlock;