/**
 * @file Displays the final system performance metrics and provides global actions like saving.
 */

import React, { useState } from 'react';
import { Button, Card, Form } from 'react-bootstrap';
import SaveLineupModal from './SaveLineupModal';

/**
 * The RightOutput component serves as the main panel on the right side of the screen.
 * It is intended to display the calculated end-to-end system performance metrics.
 * It also contains controls for global actions like saving the lineup or printing.
 */
const RightOutput: React.FC = () => {
  const [showSaveModal, setShowSaveModal] = useState(false);

  return (
    <>
      <Card>
        <Card.Body>
          <Card.Title>System Performance</Card.Title>
          {/* TODO: Implement actual calculation and display of system metrics. */}
          <div>
            <h5>EVM</h5>
            <p>xx.x dB / x.xx %</p>
          </div>
          <div>
            <h5>SNR</h5>
            <p>yy.y dB</p>
          </div>
          <div className="d-grid gap-2">
            {/* This button opens the modal for saving the lineup to a file. */}
            <Button variant="primary" onClick={() => setShowSaveModal(true)}>
              Save .lineup
            </Button>
            {/* TODO: Implement PDF printing functionality. */}
            <Button variant="secondary" disabled>Print PDF</Button>
          </div>
          <hr />
          {/* TODO: Implement dark mode functionality. */}
          <Form.Check 
            type="switch"
            id="dark-mode-switch"
            label="Dark Mode"
          />
        </Card.Body>
      </Card>
      
      {/* The modal for saving is rendered here but controlled by this component's state. */}
      <SaveLineupModal show={showSaveModal} onHide={() => setShowSaveModal(false)} />
    </>
  );
};

export default RightOutput;
