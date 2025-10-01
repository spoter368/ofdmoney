/**
 * @file Zustand store for managing the state of the signal lineup.
 * This store holds the array of blocks, the name of the current file, and all actions
 * required to manipulate the state, such as adding, removing, and updating blocks.
 * @see https://github.com/pmndrs/zustand
 */

import { create } from 'zustand';
import type { BlockNode, BlockConfig } from '../types/lineup';
import { BlockType } from '../types/lineup';

/**
 * Defines the shape of the store's state and actions.
 */
interface LineupState {
  /** The array of block nodes representing the signal chain. */
  blocks: BlockNode[];
  /** The name of the file the current lineup was loaded from, or null if it's a new/modified lineup. */
  currentFileName: string | null;
  /** The state of the insertion preview line during drag-and-drop reordering. */
  insertionPreview: { index: number; position: 'top' | 'bottom' } | null;

  // --- ACTIONS ---
  /** Adds a new block to the lineup at a specific index. */
  addBlock: (blockType: BlockType, index: number) => void;
  /** Removes a block from the lineup by its ID. */
  removeBlock: (id: string) => void;
  /** Reorders a block from a drag-and-drop operation. */
  reorderBlock: (dragIndex: number, hoverIndex: number) => void;
  /** Toggles the expanded/collapsed state of a block in the UI. */
  toggleBlockExpanded: (id: string) => void;
  /** Updates the properties of a block, including its configuration. */
  updateBlock: (id: string, updates: Partial<Omit<BlockNode, 'id' | 'type'>>) => void;
  /** Replaces the entire lineup with a new set of blocks, e.g., from a file. */
  setLineup: (blocks: BlockNode[]) => void;
  /** Sets the name of the current lineup file, used after loading or saving. */
  setCurrentFileName: (name: string | null) => void;
  /** Sets the state of the insertion preview line. */
  setInsertionPreview: (preview: { index: number; position: 'top' | 'bottom' } | null) => void;
}

/**
 * Creates a default configuration object for a given block type.
 * This ensures that when a new block is created, it has a valid initial state.
 * @param blockType - The type of block for which to get the default config.
 * @returns A default configuration object for the specified block type.
 */
const getDefaultConfig = (blockType: BlockType): BlockConfig => {
  switch (blockType) {
    case BlockType.WAVEFORM:
      return { type: BlockType.WAVEFORM, centerFrequency: 3.5e9, bandwidth: 100e6, power: 0, snr: 30 };
    case BlockType.DAC:
      return { type: BlockType.DAC, samplingRate: 250e6, resolution: 16, outputVoltageRange: 1 };
    case BlockType.MIXER:
      return { type: BlockType.MIXER, loFrequency: 2.5e9, conversionLoss: 6, loPhaseNoise: -95, p1db: 10, im3: 25 };
    case BlockType.FILTER:
      return { type: BlockType.FILTER, filterType: 'Band-pass', cutoffFrequency1: 3.45e9, cutoffFrequency2: 3.55e9, order: 4 };
    case BlockType.SPLITTER:
      return { type: BlockType.SPLITTER, portCount: 2, insertionLoss: 3.5, isolation: 20, amplitudeBalance: 0.2 };
    case BlockType.AMP:
      return { type: BlockType.AMP, gain: 12, noiseFigure: 2.5, p1db: 25, im3: 35 };
    case BlockType.ATTENUATOR:
      return { type: BlockType.ATTENUATOR, attenuation: 3 };
    case BlockType.COMBINER:
      return { type: BlockType.COMBINER, portCount: 2, insertionLoss: 3.5, isolation: 20, amplitudeBalance: 0.2 };
    case BlockType.FREESPACE:
      return { type: BlockType.FREESPACE, pathLoss: 80 };
    case BlockType.ADC:
      return { type: BlockType.ADC, samplingRate: 250e6, resolution: 14, inputVoltageRange: 1 };
    default:
      // This should never be reached if all block types are handled.
      throw new Error(`Unknown block type: ${blockType}`);
  }
};

/**
 * Zustand store implementation for the signal lineup.
 * `create` is called with a function that receives a `set` function.
 * The state is immutable; we always create new objects/arrays when updating.
 */
const useLineupStore = create<LineupState>((set) => ({
  blocks: [],
  currentFileName: null,
  insertionPreview: null,

  addBlock: (blockType, index) => {
    const newBlock: BlockNode = {
      id: `${blockType}-${Date.now()}`,
      type: blockType,
      name: `New ${blockType}`,
      partNumber: 'Enter Part #',
      expanded: true,
      config: getDefaultConfig(blockType),
    };
    set((state) => {
      const newBlocks = [...state.blocks];
      newBlocks.splice(index, 0, newBlock);
      // When a block is added, the lineup is modified and is no longer saved.
      // Resetting the file name indicates it's an unsaved state.
      return { blocks: newBlocks, currentFileName: null };
    });
  },

  removeBlock: (id) =>
    set((state) => ({
      blocks: state.blocks.filter((block) => block.id !== id),
      // Any modification to the lineup means it's out of sync with the saved file.
      currentFileName: null,
    })),

  reorderBlock: (dragIndex, hoverIndex) =>
    set((state) => {
      const newBlocks = [...state.blocks];
      const [draggedBlock] = newBlocks.splice(dragIndex, 1);
      newBlocks.splice(hoverIndex, 0, draggedBlock);
      // Any modification to the lineup means it's out of sync with the saved file. -
      return { blocks: newBlocks, currentFileName: null };
    }),

  // This action does not modify the lineup data, so it doesn't reset the file name.
  toggleBlockExpanded: (id) =>
    set((state) => ({
      blocks: state.blocks.map((block) =>
        block.id === id ? { ...block, expanded: !block.expanded } : block
      ),
    })),

  updateBlock: (id, updates) =>
    set((state) => ({
      blocks: state.blocks.map((block) => {
        if (block.id === id) {
          // Create a new object for the updated block, merging in the updates.
          const updatedBlock = { ...block, ...updates };
          // If the config is part of the updates, merge it deeply with the existing config.
          if (updates.config) {
            updatedBlock.config = { ...block.config, ...updates.config };
          }
          return updatedBlock;
        }
        return block;
      }),
      // Any modification to the lineup means it's out of sync with the saved file.
      currentFileName: null,
    })),
  
  // Replaces the entire lineup. Used for loading from a file. -
  setLineup: (blocks) => set({ blocks, currentFileName: null }),

  // Sets the file name. Called after a successful save or load. -
  setCurrentFileName: (name) => set({ currentFileName: name }),

  // Sets the insertion preview state.
  setInsertionPreview: (preview) => set({ insertionPreview: preview }),
}));

export default useLineupStore;