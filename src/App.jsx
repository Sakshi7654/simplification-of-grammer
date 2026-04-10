// App.jsx
// Root application with landing page / dashboard routing

import { useState } from 'react';
import { GrammarProvider } from './GrammarStore.jsx';
import LandingPage from './LandingPage.jsx';
import BentoDashboard from './BentoDashboard.jsx';

export default function App() {
  const [page, setPage] = useState('landing'); // 'landing' | 'app'

  return (
    <GrammarProvider>
      {page === 'landing' ? (
        <LandingPage onGetStarted={() => setPage('app')} />
      ) : (
        <BentoDashboard onGoHome={() => setPage('landing')} />
      )}
    </GrammarProvider>
  );
}
