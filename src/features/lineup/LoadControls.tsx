/**
 * @file Provides a UI control for loading a lineup from a file.
 */

import React, { useRef } from 'react';
import { Button } from 'react-bootstrap';
import useLineupStore from '../../state/lineupStore';
import { lineupSchema } from '../../types/lineup.schema';

/**
 * A component that provides a "Load Lineup" button.
 * It uses a hidden file input to open a file dialog and reads the selected file.
 * The file content is then validated against a Zod schema before updating the global state.
 */
const LoadControls: React.FC = () => {
  const { setLineup, setCurrentFileName } = useLineupStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Handles the file selection event from the hidden file input.
   * Reads, parses, and validates the file before updating the store.
   * @param event The change event from the file input element.
   */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    // This function is called once the file has been read.
    reader.onload = (e) => {
      try {
        const content = e.target?.result;
        if (typeof content !== 'string') {
          throw new Error("Failed to read file content.");
        }
        const data = JSON.parse(content);
        
        // Validate the loaded data against the Zod schema to ensure it's safe to use.
        const validationResult = lineupSchema.safeParse(data);

        if (!validationResult.success) {
          // Log the detailed validation error for debugging.
          console.error("Validation Error:", validationResult.error.flatten());
          throw new Error("Invalid or corrupted .lineup file.");
        }

        // If validation passes, update the store with the new lineup and file name.
        setLineup(validationResult.data);
        setCurrentFileName(file.name);

      } catch (error) {
        console.error("Failed to load lineup:", error);
        alert(`Failed to load lineup: ${error instanceof Error ? error.message : 'Unknown error'}`);
      } finally {
        // Reset the file input value. This allows loading the same file again if needed.
        if(fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };

    // Start reading the file as text.
    reader.readAsText(file);
  };

  /**
   * Programmatically clicks the hidden file input to open the file dialog.
   */
  const handleLoadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="d-grid mt-2">
      <Button variant="outline-primary" onClick={handleLoadClick}>
        Load Lineup
      </Button>
      {/* A hidden file input is used to handle file selection. */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".lineup,application/json" // Restrict file selection to .lineup and .json files.
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default LoadControls;
