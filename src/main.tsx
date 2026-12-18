import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initPwaUpdates } from './services/pwaUpdates';
import App from './App.tsx';
import './index.css';

initPwaUpdates();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
