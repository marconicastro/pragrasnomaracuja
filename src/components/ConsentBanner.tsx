'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { hasConsent, saveConsent } from '@/lib/advancedDataPersistence';

/**
 * 🍪 LGPD/GDPR Compliant Consent Banner
 * 
 * Gerencia consentimento do usuário para tracking
 */

export default function ConsentBanner() {
  const [show, setShow] = useState(false);
  
  useEffect(() => {
    // Verificar se já tem consentimento
    const hasAnalyticsConsent = hasConsent('analytics');
    
    if (!hasAnalyticsConsent) {
      setShow(true);
    }
  }, []);
  
  const handleAccept = () => {
    saveConsent(true, true);
    setShow(false);
  };
  
  const handleReject = () => {
    saveConsent(false, false);
    setShow(false);
  };
  
  if (!show) return null;
  
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white p-4 sm:p-6 z-50 shadow-2xl">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          
          <div className="flex-1">
            <p className="text-sm text-gray-200">
              Usamos cookies para medir visitas e anúncios. Você decide:{' '}
              <a href="/privacidade" className="underline">Política de Privacidade</a>.
            </p>
          </div>
          
          <div className="flex gap-3 flex-shrink-0">
            <Button
              onClick={handleReject}
              className="bg-white text-gray-900 hover:bg-gray-200 min-w-28"
            >
              Rejeitar
            </Button>
            <Button
              onClick={handleAccept}
              className="bg-white text-gray-900 hover:bg-gray-200 min-w-28"
            >
              Aceitar
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
