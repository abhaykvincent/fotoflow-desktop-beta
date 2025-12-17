// React entry point
import React from 'react';
import { createRoot } from 'react-dom/client'; // Import createRoot
import App from './App';

console.log("Renderer.js is executing!"); // Added for debugging

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container); // Use createRoot
  root.render(<App />);
} else {
  console.error("Root element not found!");
}