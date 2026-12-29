import { inject } from '@vercel/analytics';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The loading screen in index.html stays up while the 3D parts download, for at least one full look around. */
const START_MS = 1800;
const GIVE_UP_MS = 7000;
await Promise.all([wait(START_MS - performance.now()), Promise.race([import('./lib/scene3d').catch(() => {}), wait(GIVE_UP_MS)])]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

const loader = document.getElementById('loader');
loader?.classList.add('done');
setTimeout(() => loader?.remove(), 400);

// Counts visits, without cookies. The numbers are in the Vercel dashboard, under Analytics.
if (import.meta.env.PROD) inject();
