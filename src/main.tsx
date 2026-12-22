/// <reference types="vite/client" />
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { HealthStorageService } from './services/healthStorage';
import './index.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration optional
    });
  });
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

// Pre-decrypt persisted health records before mounting so saved user data appears immediately
HealthStorageService.hydrate()
  .catch((err) => {
    console.warn('Storage hydration warning:', err);
  })
  .finally(() => {
    root.render(
      <React.StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </React.StrictMode>
    );
  });
