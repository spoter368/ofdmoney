/**
 * @file Renders the appropriate configuration form for a given block type.
 * This component is displayed inside the accordion body of a TimelineBlock.
 */

import React from 'react';
import { Form, FormSelect } from 'react-bootstrap';
import useLineupStore from '../../state/lineupStore';
import { type BlockNode, BlockType, type BlockConfig } from '../../types/lineup';

interface BlockEditorProps {
  block: BlockNode;
}

/**
 * A generic, reusable component for editing a single property of a block's configuration.
 * It manages its own local state for the input field and calls the global update function on blur.
 * This is an example of a "controlled component" that is decoupled from the global state during editing.
 * @param label The label to display for the form control.
 * @param type The HTML input type (e.g., 'text', 'number').
 * @param value The current value of the property from the global store.
 * @param propertyName The key of the property in the config object.
 * @param onUpdate The function to call to update the block's config in the global store.
 * @param step The step attribute for number inputs.
 */
const ConfigInput = ({
  label,
  type,
  value,
  propertyName,
  onUpdate,
  step = 'any',
}: {
  label: string;
  type: string;
  value: string | number;
  propertyName: string;
  onUpdate: (update: { [key: string]: any }) => void;
  step?: string;
}) => {
  // Local state for the input value, allows for typing without updating global state on every keystroke.
  const [currentValue, setCurrentValue] = React.useState(value);

  // When the input loses focus, parse the value and update the global store.
  const handleBlur = () => {
    // parseFloat can handle scientific notation (e.g., "1e9").
    const numericValue = parseFloat(currentValue as string);
    // We only update if the parsed value is a valid number.
    if (!isNaN(numericValue)) {
      onUpdate({ [propertyName]: numericValue });
    }
  };

  return (
    <Form.Group className="mb-3">
      <Form.Label>{label}</Form.Label>
      <Form.Control
        type={type}
        value={currentValue}
        onChange={(e) => setCurrentValue(e.target.value)}
        onBlur={handleBlur}
        step={step}
      />
    </Form.Group>
  );
};

/**
 * Renders a form with fields specific to the block's type.
 * It uses a switch statement to render the correct set of inputs for the given block.
 * @param {BlockEditorProps} props The component props, containing the block to be edited.
 * @returns A React fragment containing the form for the given block.
 */
const BlockEditor: React.FC<BlockEditorProps> = ({ block }) => {
  const { updateBlock } = useLineupStore();

  /**
   * A generic handler to update a property in the block's `config` object.
   */
  const handleConfigUpdate = (configUpdate: { [key: string]: any }) => {
    updateBlock(block.id, { config: configUpdate as Partial<BlockConfig> });
  };

  /**
   * A generic handler to update top-level metadata properties of the block (e.g., name, partNumber).
   */
  const handleMetadataUpdate = (updates: Partial<Pick<BlockNode, 'name' | 'partNumber'>>) => {
    updateBlock(block.id, updates);
  }

  /**
   * Renders the specific form inputs based on the block's type.
   */
  const renderFormContent = () => {
    const config = block.config as any; // Using `any` for simplicity in a generic handler

    switch (block.type) {
      case BlockType.WAVEFORM:
        return (
          <>
            <ConfigInput label="Center Frequency (Hz)" type="text" value={config.centerFrequency} propertyName="centerFrequency" onUpdate={handleConfigUpdate} />
            <ConfigInput label="Bandwidth (Hz)" type="text" value={config.bandwidth} propertyName="bandwidth" onUpdate={handleConfigUpdate} />
            <ConfigInput label="Power (dBm)" type="number" value={config.power} propertyName="power" onUpdate={handleConfigUpdate} />
            <ConfigInput label="SNR (dB)" type="number" value={config.snr} propertyName="snr" onUpdate={handleConfigUpdate} />
          </>
        );
      case BlockType.AMP:
        return (
          <>
            <ConfigInput label="Gain (dB)" type="number" value={config.gain} propertyName="gain" onUpdate={handleConfigUpdate} />
            <ConfigInput label="Noise Figure (dB)" type="number" value={config.noiseFigure} propertyName="noiseFigure" onUpdate={handleConfigUpdate} />
            <ConfigInput label="P1dB (dBm)" type="number" value={config.p1db} propertyName="p1db" onUpdate={handleConfigUpdate} />
            <ConfigInput label="IM3 (dBm)" type="number" value={config.im3} propertyName="im3" onUpdate={handleConfigUpdate} />
          </>
        );
      case BlockType.MIXER:
        return (
          <>
            <ConfigInput label="LO Frequency (Hz)" type="text" value={config.loFrequency} propertyName="loFrequency" onUpdate={handleConfigUpdate} />
            <ConfigInput label="Conversion Loss (dB)" type="number" value={config.conversionLoss} propertyName="conversionLoss" onUpdate={handleConfigUpdate} />
            <ConfigInput label="LO Phase Noise (dBc/Hz)" type="number" value={config.loPhaseNoise} propertyName="loPhaseNoise" onUpdate={handleConfigUpdate} />
            <ConfigInput label="P1dB (dBm)" type="number" value={config.p1db} propertyName="p1db" onUpdate={handleConfigUpdate} />
            <ConfigInput label="IM3 (dBm)" type="number" value={config.im3} propertyName="im3" onUpdate={handleConfigUpdate} />
          </>
        );
      case BlockType.FILTER: {
        const filterTypes = ['Low-pass', 'High-pass', 'Band-pass', 'Notch'];
        const isTwoFreq = config.filterType === 'Band-pass' || config.filterType === 'Notch';

        const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
          const newType = e.target.value;
          const update: Partial<BlockConfig> = { filterType: newType };
          // When switching to a single-frequency filter, null out the second frequency.
          if (newType === 'Low-pass' || newType === 'High-pass') {
            update.cutoffFrequency2 = null;
          }
          handleConfigUpdate(update);
        };

        return (
          <>
            <Form.Group className="mb-3">
              <Form.Label>Filter Type</Form.Label>
              <Form.Select value={config.filterType} onChange={handleTypeChange}>
                {filterTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </Form.Select>
            </Form.Group>

            <ConfigInput 
              label={isTwoFreq ? "Lower Cutoff Frequency (Hz)" : "Cutoff Frequency (Hz)"} 
              type="text" 
              value={config.cutoffFrequency1} 
              propertyName="cutoffFrequency1" 
              onUpdate={handleConfigUpdate} 
            />
            {isTwoFreq && (
              <ConfigInput 
                label="Upper Cutoff Frequency (Hz)" 
                type="text" 
                value={config.cutoffFrequency2 ?? 0} 
                propertyName="cutoffFrequency2" 
                onUpdate={handleConfigUpdate} 
              />
            )}
            <ConfigInput label="Order" type="number" value={config.order} propertyName="order" onUpdate={handleConfigUpdate} step="1" />
          </>
        );
      }
      case BlockType.SPLITTER:
      case BlockType.COMBINER:
        return (
          <>
            <ConfigInput label="Port Count" type="number" value={config.portCount} propertyName="portCount" onUpdate={handleConfigUpdate} step="1" />
            <ConfigInput label="Insertion Loss (dB)" type="number" value={config.insertionLoss} propertyName="insertionLoss" onUpdate={handleConfigUpdate} />
            <ConfigInput label="Isolation (dB)" type="number" value={config.isolation} propertyName="isolation" onUpdate={handleConfigUpdate} />
            <ConfigInput label="Amplitude Balance (dB)" type="number" value={config.amplitudeBalance} propertyName="amplitudeBalance" onUpdate={handleConfigUpdate} />
          </>
        );
      case BlockType.ATTENUATOR:
        return <ConfigInput label="Attenuation (dB)" type="number" value={config.attenuation} propertyName="attenuation" onUpdate={handleConfigUpdate} />;
      case BlockType.FREESPACE:
        return <ConfigInput label="Path Loss (dB)" type="number" value={config.pathLoss} propertyName="pathLoss" onUpdate={handleConfigUpdate} />;
      case BlockType.ADC:
        return (
          <>
            <ConfigInput label="Sampling Rate (Hz)" type="text" value={config.samplingRate} propertyName="samplingRate" onUpdate={handleConfigUpdate} />
            <ConfigInput label="Resolution (bits)" type="number" value={config.resolution} propertyName="resolution" onUpdate={handleConfigUpdate} step="1" />
            <ConfigInput label="Input Voltage Range (Vpp)" type="number" value={config.inputVoltageRange} propertyName="inputVoltageRange" onUpdate={handleConfigUpdate} />
          </>
        );
      case BlockType.DAC:
        return (
          <>
            <ConfigInput label="Sampling Rate (Hz)" type="text" value={config.samplingRate} propertyName="samplingRate" onUpdate={handleConfigUpdate} />
            <ConfigInput label="Resolution (bits)" type="number" value={config.resolution} propertyName="resolution" onUpdate={handleConfigUpdate} step="1" />
            <ConfigInput label="Output Voltage Range (Vpp)" type="number" value={config.outputVoltageRange} propertyName="outputVoltageRange" onUpdate={handleConfigUpdate} />
          </>
        );
      default:
        return <p>This component has no configurable parameters.</p>;
    }
  };

  return (
    // The onMouseDown handler stops event propagation to prevent the parent TimelineBlock
    // from initiating a drag when interacting with the form.
    <Form onSubmit={(e) => e.preventDefault()} onMouseDown={(e) => e.stopPropagation()}>
      {/* These inputs are for metadata common to all blocks. */}
      <Form.Group className="mb-3">
        <Form.Label>Custom Name</Form.Label>
        <Form.Control
          type="text"
          value={block.name}
          onChange={(e) => handleMetadataUpdate({ name: e.target.value })}
        />
      </Form.Group>
      <Form.Group className="mb-3">
        <Form.Label>Part Number</Form.Label>
        <Form.Control
          type="text"
          value={block.partNumber}
          onChange={(e) => handleMetadataUpdate({ partNumber: e.target.value })}
        />
      </Form.Group>
      <hr />
      {/* Render the inputs specific to this block's type. */}
      {renderFormContent()}
    </Form>
  );
};

export default BlockEditor;
