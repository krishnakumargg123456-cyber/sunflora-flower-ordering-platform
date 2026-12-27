import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ClerkAuthWrapper} from './auth/ClerkWrapper.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <ClerkAuthWrapper>
      <App />
    </ClerkAuthWrapper>
  </ErrorBoundary>
);
