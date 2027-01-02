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
  const caminho = usePathname();
  const noQuiz = caminho === '/quiz';
  // Páginas com botão fixo no pé: aviso mais baixo, e o botão fica logo acima dele.
  const es = caminho?.startsWith('/es/') ?? false;
  const compacto = noQuiz || caminho === '/guia-trips' || es;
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

  // Informa a altura do aviso à página, para o botão fixo ficar logo acima dele.
  useEffect(() => {
    if (!visivel || !compacto || !faixa.current) return;
    const raiz = document.documentElement;
    const medir = () => raiz.style.setProperty('--aviso', `${faixa.current?.offsetHeight ?? 0}px`);
    const olho = new ResizeObserver(medir);
    olho.observe(faixa.current);
    medir();
    return () => { olho.disconnect(); raiz.style.removeProperty('--aviso'); };
  }, [visivel, compacto]);
  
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
    <div ref={faixa} className={`fixed bottom-0 left-0 right-0 bg-gray-900 text-white z-50 shadow-2xl ${compacto ? 'px-4 py-2' : 'p-4 sm:p-6'}`}>
      <div className="container mx-auto max-w-6xl">
        <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between ${compacto ? 'gap-2' : 'gap-4'}`}>
          
          <div className="flex-1">
            <p className={`${compacto ? 'text-xs' : 'text-sm'} text-gray-200`}>
              {es ? 'Usamos cookies para medir visitas y anuncios. Usted decide:' : 'Usamos cookies para medir visitas e anúncios. Você decide:'}{' '}
              <a href={es ? '/es/privacidad' : '/privacidade'} className="underline">{es ? 'Política de privacidad' : 'Política de Privacidade'}</a>.
            </p>
          </div>
          
          <div className="flex gap-3 flex-shrink-0">
            <Button
              onClick={handleReject}
              className="bg-white text-gray-900 hover:bg-gray-200 min-w-28"
            >
              {es ? 'Rechazar' : 'Rejeitar'}
            </Button>
            <Button
              onClick={handleAccept}
              className="bg-white text-gray-900 hover:bg-gray-200 min-w-28"
            >
              {es ? 'Aceptar' : 'Aceitar'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
