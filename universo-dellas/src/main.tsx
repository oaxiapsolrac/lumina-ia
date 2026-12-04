import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import UniversoDellas from './UniversoDellas';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UniversoDellas />
  </StrictMode>
);
