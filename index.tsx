
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './utils/i18n';
import { registerServiceWorker } from './utils/offlineStorage';
import { initFrontendErrorTracker } from './utils/errorTracker';
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary';

// Register Service Worker for offline PWA support and asset caching
registerServiceWorker();

// Initialize Front-end Error Tracker & Bugcrowd Telemetry
initFrontendErrorTracker();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <App />
    </GlobalErrorBoundary>
  </React.StrictMode>
);
