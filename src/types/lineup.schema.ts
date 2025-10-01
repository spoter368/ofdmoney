/**
 * @file Zod schemas for validating lineup data structures.
 * These schemas are used to ensure that data loaded from a .lineup file
 * conforms to the expected data types and structures before being injected into the application state.
 * This prevents runtime errors and data corruption.
 * @see https://zod.dev/
 */

import { z } from 'zod';
import { BlockType } from './lineup';

// A base schema including the `type` property to be used for discriminated unions.
const baseConfigSchema = z.object({
  type: z.nativeEnum(BlockType),
});

// =================================================================================================
// Configuration Schemas for Each Block Type
// =================================================================================================

const waveformConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.WAVEFORM),
  centerFrequency: z.number(),
  bandwidth: z.number(),
  power: z.number(),
  snr: z.number(),
});

const dacConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.DAC),
  samplingRate: z.number(),
  resolution: z.number(),
  outputVoltageRange: z.number(),
});

const mixerConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.MIXER),
  loFrequency: z.number(),
  conversionLoss: z.number(),
  loPhaseNoise: z.number(),
  p1db: z.number(),
  im3: z.number(),
});

const filterConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.FILTER),
  filterType: z.enum(['Low-pass', 'High-pass', 'Band-pass', 'Notch']),
  cutoffFrequency1: z.number(),
  cutoffFrequency2: z.number().nullable(),
  order: z.number(),
});

const splitterConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.SPLITTER),
  portCount: z.number().int().positive(),
  insertionLoss: z.number(),
  isolation: z.number(),
  amplitudeBalance: z.number(),
});

const ampConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.AMP),
  gain: z.number(),
  noiseFigure: z.number(),
  p1db: z.number(),
  im3: z.number(),
});

const attenuatorConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.ATTENUATOR),
  attenuation: z.number(),
});

const combinerConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.COMBINER),
  portCount: z.number().int().positive(),
  insertionLoss: z.number(),
  isolation: z.number(),
  amplitudeBalance: z.number(),
});

const freeSpaceConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.FREESPACE),
  pathLoss: z.number(),
});

const adcConfigSchema = baseConfigSchema.extend({
  type: z.literal(BlockType.ADC),
  samplingRate: z.number(),
  resolution: z.number(),
  inputVoltageRange: z.number(),
});

/**
 * A discriminated union of all possible block configuration schemas.
 * Zod uses the first argument ('type') to determine which schema to apply to an object.
 */
const blockConfigSchema = z.discriminatedUnion('type', [
  waveformConfigSchema,
  dacConfigSchema,
  mixerConfigSchema,
  filterConfigSchema,
  splitterConfigSchema,
  ampConfigSchema,
  attenuatorConfigSchema,
  combinerConfigSchema,
  freeSpaceConfigSchema,
  adcConfigSchema,
]);

/**
 * The main schema for a single block node.
 * This defines the expected shape and data types for every block in the lineup.
 */
export const blockNodeSchema = z.object({
  id: z.string(),
  type: z.nativeEnum(BlockType),
  name: z.string(),
  partNumber: z.string(),
  expanded: z.boolean(),
  config: blockConfigSchema,
});

/**
 * The schema for an entire lineup, which is an array of block nodes.
 * This is the top-level schema used to validate a loaded .lineup file.
 */
export const lineupSchema = z.array(blockNodeSchema);