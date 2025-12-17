import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Builder from './components/Builder';
import Paywall from './components/Paywall';

function App() {
  const [isBuilderMode, setIsBuilderMode] = useState(false);
  const [hasPaid, setHasPaid] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing payment session
    const paidStatus = localStorage.getItem('user_has_paid');
    if (paidStatus === 'true') {
        setHasPaid(true);
    }
    setLoading(false);
  }, []);

  const handlePaymentSuccess = () => {
      localStorage.setItem('user_has_paid', 'true');
      setHasPaid(true);
  };

  const renderContent = () => {
      // Show loading state briefly if needed, but for now direct render
      
      // 1. Landing Page
      if (!isBuilderMode) {
          return <LandingPage onStart={() => setIsBuilderMode(true)} />;
      }

      // 2. Paywall (If trying to access builder but hasn't paid)
      if (isBuilderMode && !hasPaid) {
          return (
            <Paywall 
                onCancel={() => setIsBuilderMode(false)} 
                onSuccess={handlePaymentSuccess} 
            />
          );
      }

      // 3. Builder (If paid)
      return <Builder onBack={() => setIsBuilderMode(false)} />;
  };

  if (loading) return null; // Or a spinner

  return (
    <>
      {renderContent()}
    </>
  );
}

export default App;