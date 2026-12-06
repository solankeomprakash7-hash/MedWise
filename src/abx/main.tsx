import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AbxExplorer from './AbxExplorer';
import './abx.css';

createRoot(document.getElementById('root')!).render(<StrictMode><AbxExplorer /></StrictMode>);
