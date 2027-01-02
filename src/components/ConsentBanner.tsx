'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { hasConsent, saveConsent } from '@/lib/advancedDataPersistence';

/**
 * 🍪 LGPD/GDPR Compliant Consent Banner
 * 
 * Gerencia consentimento do usuário para tracking
 */

export default function ConsentBanner() {
  const [show, setShow] = useState(false);
  const noQuiz = usePathname() === '/quiz';
  const [comecou, setComecou] = useState(false);
  const faixa = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Verificar se já tem consentimento
    const hasAnalyticsConsent = hasConsent('analytics');
    
    if (!hasAnalyticsConsent) {
      setShow(true);
    }
  }, []);
  
  // No quiz, o aviso espera a primeira resposta, para não disputar a tela com ela. Nada é gravado antes do aceite.
  useEffect(() => {
    const liberar = () => setComecou(true);
    window.addEventListener('quiz-comecou', liberar);
    return () => window.removeEventListener('quiz-comecou', liberar);
  }, []);
  const visivel = show && (!noQuiz || comecou);

  // Informa a altura do aviso ao quiz, para o botão fixo ficar logo acima dele.
  useEffect(() => {
    if (!visivel || !noQuiz || !faixa.current) return;
    const raiz = document.documentElement;
    const medir = () => raiz.style.setProperty('--aviso', `${faixa.current?.offsetHeight ?? 0}px`);
    const olho = new ResizeObserver(medir);
    olho.observe(faixa.current);
    medir();
    return () => { olho.disconnect(); raiz.style.removeProperty('--aviso'); };
  }, [visivel, noQuiz]);
  
  const handleAccept = () => {
    saveConsent(true, true);
    setShow(false);
  };
  
  const handleReject = () => {
    saveConsent(false, false);
    setShow(false);
  };
  
  if (!visivel) return null;
  
  return (
    <div ref={faixa} className={`fixed bottom-0 left-0 right-0 bg-gray-900 text-white z-50 shadow-2xl ${noQuiz ? 'px-4 py-2' : 'p-4 sm:p-6'}`}>
      <div className="container mx-auto max-w-6xl">
        <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between ${noQuiz ? 'gap-2' : 'gap-4'}`}>
          
          <div className="flex-1">
            <p className={`${noQuiz ? 'text-xs' : 'text-sm'} text-gray-200`}>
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
