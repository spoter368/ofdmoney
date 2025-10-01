/**
 * @file A modal dialog for naming and saving the current lineup to a file.
 */

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import useLineupStore from '../../state/lineupStore';

interface SaveLineupModalProps {
  /** Controls the visibility of the modal. */
  show: boolean;
  /** A callback function to hide the modal. */
  onHide: () => void;
}

/**
 * A modal dialog that prompts the user for a file name and saves the current lineup.
 */
const SaveLineupModal: React.FC<SaveLineupModalProps> = ({ show, onHide }) => {
  const { blocks, currentFileName, setCurrentFileName } = useLineupStore();
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    // When the modal is shown, pre-populate the input with the current file name
    // from the store, or a default if it doesn't exist.
    if (show) {
      setFileName(currentFileName || 'my-lineup.lineup');
    }
  }, [show, currentFileName]);

  /**
   * Handles the save logic. Serializes the lineup, creates a downloadable blob,
   * and programmatically clicks a link to trigger the download.
   */
  const handleSave = () => {
    try {
      // Ensure the file name ends with the correct extension.
      const finalFileName = fileName.endsWith('.lineup') ? fileName : `${fileName}.lineup`;
      
      // Convert the `blocks` state to a nicely formatted JSON string.
      const lineupJson = JSON.stringify(blocks, null, 2);
      const blob = new Blob([lineupJson], { type: 'application/json' });
      
      // Create a temporary URL and anchor element to trigger the download.
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = finalFileName;
      document.body.appendChild(a);
      a.click();
      
      // Clean up the temporary elements.
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // After saving, update the store with the new name.
      setCurrentFileName(finalFileName);
      onHide(); // Close the modal.
    } catch (error) {
      console.error("Failed to save lineup:", error);
      alert("An error occurred while trying to save the lineup.");
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Save Lineup</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group>
          <Form.Label>File name</Form.Label>
          <Form.Control
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSave()} // Allow saving with Enter key
            autoFocus // Automatically focus the input when the modal opens
          />
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Save
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default SaveLineupModal;