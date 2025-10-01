/**
 * @file Defines the TypeScript types and interfaces for the signal lineup data structures.
 * This file is the single source of truth for the shapes of data used throughout the application.
 */

/**
 * Enum representing the different types of blocks that can be part of the signal chain.
 * This is used as a discriminator in the `BlockConfig` union type.
 */
export enum BlockType {
  WAVEFORM = 'Waveform',
  DAC = 'DAC',
  MIXER = 'Mixer',
  FILTER = 'Filter',
  SPLITTER = 'Splitter',
  AMP = 'Amp',
  ATTENUATOR = 'Attenuator',
  COMBINER = 'Combiner',
  FREESPACE = 'FreeSpace',
  ADC = 'ADC',
}

// =================================================================================================
// Configuration Interfaces for Each Block Type
// =================================================================================================

/**
 * Base interface for all block configurations.
 * The `type` property is a discriminator for the union type `BlockConfig`.
 */
interface BaseConfig {
  type: BlockType;
}

export interface WaveformConfig extends BaseConfig {
  type: BlockType.WAVEFORM;
  centerFrequency: number; // In Hertz (Hz)
  bandwidth: number; // In Hertz (Hz)
  power: number; // In decibel-milliwatts (dBm)
  snr: number; // In decibels (dB)
}

export interface DacConfig extends BaseConfig {
  type: BlockType.DAC;
  samplingRate: number; // In Hertz (Hz)
  resolution: number; // In bits
  outputVoltageRange: number; // In Volts peak-to-peak (Vpp)
}

export interface MixerConfig extends BaseConfig {
  type: BlockType.MIXER;
  loFrequency: number; // Local Oscillator Frequency in Hertz (Hz)
  conversionLoss: number; // In decibels (dB)
  loPhaseNoise: number; // In dBc/Hz @ 10kHz offset
  p1db: number; // 1dB Compression Point in decibel-milliwatts (dBm)
  im3: number; // 3rd-Order Intercept Point in decibel-milliwatts (dBm)
}

export interface FilterConfig extends BaseConfig {
  type: BlockType.FILTER;
  filterType: 'Low-pass' | 'High-pass' | 'Band-pass' | 'Notch';
  cutoffFrequency1: number; // In Hertz (Hz). For LPF/HPF, this is the 3dB point. For BPF/Notch, this is the lower frequency.
  cutoffFrequency2: number | null; // In Hertz (Hz). For BPF/Notch, this is the upper frequency.
  order: number; // The order of the filter (e.g., 2 for a 2nd-order filter).
}

export interface SplitterConfig extends BaseConfig {
  type: BlockType.SPLITTER;
  portCount: number; // The number of output ports (e.g., 2 for a 1:2 splitter).
  insertionLoss: number; // In decibels (dB)
  isolation: number; // In decibels (dB)
  amplitudeBalance: number; // In decibels (dB)
}

export interface AmpConfig extends BaseConfig {
  type: BlockType.AMP;
  gain: number; // In decibels (dB)
  noiseFigure: number; // In decibels (dB)
  p1db: number; // 1dB Compression Point in decibel-milliwatts (dBm)
  im3: number; // 3rd-Order Intercept Point in decibel-milliwatts (dBm)
}

export interface AttenuatorConfig extends BaseConfig {
  type: BlockType.ATTENUATOR;
  attenuation: number; // In decibels (dB)
}

export interface CombinerConfig extends BaseConfig {
  type: BlockType.COMBINER;
  portCount: number; // The number of input ports (e.g., 2 for a 2:1 combiner).
  insertionLoss: number; // In decibels (dB)
  isolation: number; // In decibels (dB)
  amplitudeBalance: number; // In decibels (dB)
}

export interface FreeSpaceConfig extends BaseConfig {
  type: BlockType.FREESPACE;
  pathLoss: number; // In decibels (dB)
}

export interface AdcConfig extends BaseConfig {
  type: BlockType.ADC;
  samplingRate: number; // In Hertz (Hz)
  resolution: number; // In bits
  inputVoltageRange: number; // In Volts peak-to-peak (Vpp)
}

/**
 * A discriminated union of all possible block configuration types.
 * The `type` property is used to determine the specific configuration shape at runtime.
 */
export type BlockConfig =
  | WaveformConfig
  | DacConfig
  | MixerConfig
  | FilterConfig
  | SplitterConfig
  | AmpConfig
  | AttenuatorConfig
  | CombinerConfig
  | FreeSpaceConfig
  | AdcConfig;

// =================================================================================================
// Main Block Node Structure
// =================================================================================================

/**
 * Represents a single node (a component) in the signal lineup.
 * Each node has a unique ID, a type, user-defined metadata, and a type-specific configuration object.
 */
export interface BlockNode {
  /** A unique identifier for this block instance, typically generated with a timestamp. */
  id: string;
  /** The type of the block, which determines its behavior and configuration parameters. */
  type: BlockType;
  /** A user-friendly name for the block instance, e.g., "Driver Amp". */
  name: string;
  /** An optional part number or other identifier for the real-world component. */
  partNumber: string;
  /** Whether the block's details are currently expanded (visible) in the UI. */
  expanded: boolean;
  /** The detailed, type-specific configuration for this block. */
  config: BlockConfig;
}
