import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AbxApp from './AbxApp';
import './abx.css';

createRoot(document.getElementById('root')!).render(<StrictMode><AbxApp /></StrictMode>);
