import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ClerkAuthWrapper} from './auth/ClerkWrapper.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ClerkAuthWrapper>
    <App />
  </ClerkAuthWrapper>
);
