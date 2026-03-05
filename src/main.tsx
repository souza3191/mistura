import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './animations.css';

import { DebugProvider } from './debug-agent/DebugContext';
import { DebugOverlay } from './debug-agent/DebugOverlay';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);

// Remove the initial loader once React has mounted
setTimeout(() => {
    const loader = document.querySelector('.initial-loader');
    if (loader) {
        loader.remove();
    }
}, 100);
