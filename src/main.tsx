/**
 * @file The entry point for the React application.
 * This file is responsible for rendering the root App component into the DOM.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Import Bootstrap CSS for global styling and component library.
import 'bootstrap/dist/css/bootstrap.min.css';

// Get the root DOM element where the React app will be mounted.
const rootElement = document.getElementById('root');

// Ensure the root element exists before trying to render the app.
if (!rootElement) {
  throw new Error("Could not find the root element to mount the application.");
}

// Create a React root and render the App component.
// React.StrictMode is used to highlight potential problems in an application.
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
