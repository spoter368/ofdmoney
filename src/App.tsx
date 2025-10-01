/**
 * @file The root component of the OFDMoney application.
 * It sets up the main layout and providers for the application.
 */

import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import Palette from './features/lineup/Palette';
import Timeline from './features/lineup/Timeline';
import RightOutput from './features/lineup/RightOutput';
import LoadControls from './features/lineup/LoadControls';
import './App.css';

/**
 * The main App component.
 * This functional component lays out the main sections of the application:
 * - The component palette on the left.
 * - The central timeline for building the signal chain.
 * - The output/results panel on the right.
 * It also wraps the application in a DndProvider to enable drag-and-drop functionality.
 * @returns {JSX.Element} The rendered App component.
 */
function App() {
  return (
    // The DndProvider initializes React DnD, specifying the HTML5 backend.
    <DndProvider backend={HTML5Backend}>
      <div className="app-container">
        {/* Left column: Contains the component palette and file loading controls. */}
        <div className="palette-col">
          <Palette />
          <LoadControls />
        </div>
        {/* Center column: The main timeline area where blocks are placed. */}
        <div id="timeline-scroll-container" className="timeline-col">
          <Timeline />
        </div>
        {/* Right column: Displays system performance and provides actions like saving. */}
        <div className="output-col">
          <RightOutput />
        </div>
      </div>
    </DndProvider>
  );
}

export default App;