import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DaftarForm } from './Form';

const root = document.getElementById('root');
if (!root) throw new Error('#root tidak ditemukan');

createRoot(root).render(
  <StrictMode>
    <DaftarForm />
  </StrictMode>,
);
