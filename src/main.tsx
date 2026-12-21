import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import './styles.css';
import App from './App';
import { initStore } from './api/store';

void initStore().catch((e) => console.warn('storage unavailable', e)).then(() =>
  createRoot(document.getElementById('root')!).render(<HashRouter><App /></HashRouter>));
