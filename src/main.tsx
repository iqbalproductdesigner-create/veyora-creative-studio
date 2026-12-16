import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import 'lenis/dist/lenis.css';
import './styles/globals.css';
import { CmsProvider } from './context/CmsContext';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <CmsProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </CmsProvider>
    </MotionConfig>
  </StrictMode>
);
