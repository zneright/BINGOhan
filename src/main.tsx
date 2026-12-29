import { inject } from '@vercel/analytics';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Counts visits, without cookies. The numbers are in the Vercel dashboard, under Analytics.
if (import.meta.env.PROD) inject();
