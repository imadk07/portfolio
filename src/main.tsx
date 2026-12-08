import { StrictMode } from 'react';
import './styles/fonts.css';
import './styles/theme.css';
import { App } from './App';
import { mountApp } from './mount';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

mountApp(
  root,
  <StrictMode>
    <App />
  </StrictMode>,
);
