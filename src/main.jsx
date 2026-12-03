import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@xyflow/react/dist/style.css';
import './styles.css';
import App from './App';
import { compareVersionsDesc } from './versions';

const versions = Object.values(import.meta.glob('../data/schemas/*.json', { eager: true, import: 'default' })).sort(
  (a, b) => compareVersionsDesc(a.id, b.id)
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App versions={versions} />
  </StrictMode>
);
