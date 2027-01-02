'use client';
import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import UTMTrackingInit from '@/components/UTMTrackingInit';
import { hasConsent } from '@/lib/advancedDataPersistence';

// GTM, tracker Cakto e UTMs só carregam após consentimento (banner LGPD).
export default function TrackingScripts() {
  // A página em espanhol vende outro produto: o rastreador da Cakto precisa da oferta dela.
  const ofertaCakto = usePathname()?.startsWith('/es/') ? process.env.NEXT_PUBLIC_CAKTO_OFERTA_ES : 'hacr962_605077';
  const [consented, setConsented] = useState(false);
  const pageViewIdPushed = useRef(false);
  useEffect(() => {
    const check = () => {
      try {
        const ok = hasConsent('analytics') || hasConsent('marketing');
        // O PageView do GTM dispara em DOM Ready e lê a variável {{event_id}} do dataLayer.
        // Sem um event_id aqui, o PageView (navegador e servidor) sai sem ID e a Meta
        // não consegue deduplicar. Empurra um ID único ANTES de o GTM carregar, uma vez
        // por carregamento de página. (Sem "event": só define a variável, não cria evento.)
        if (ok && !pageViewIdPushed.current) {
          pageViewIdPushed.current = true;
          const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
          w.dataLayer = w.dataLayer || [];
          const rand = Math.random().toString(36).substring(2, 12);
          w.dataLayer.push({ event_id: `page_view_${Date.now()}_${rand}` });
        }
        setConsented(ok);
      } catch { setConsented(false); }
    };
    check();
    // Aceite no banner carrega GTM/UTM/Cakto sem recarregar a página.
    // Scripts têm id fixo (Next deduplica) e UTMTrackingInit monta uma vez.
    window.addEventListener('consent-changed', check);
    return () => window.removeEventListener('consent-changed', check);
  }, []);
  if (!consented) return null;
  return (
    <>
      <Script id="gtm-server-side" strategy="lazyOnload" dangerouslySetInnerHTML={{ __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src="https://event.maracujazeropragas.com/85wpwsohvcad.js?"+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','8m=DQVeMTwiXiAnJTNEMiM7URJcUVhZSRcZWQwCBAkMBh0FGwYEBx8BFgMAEFgLAB4%3D');` }} />
      <UTMTrackingInit />
      {ofertaCakto && <Script id="cakto-tracker" src="https://api.cakto.com.br/api/product/checkout/tracker.js" strategy="afterInteractive" data-offer={ofertaCakto} />}
    </>
  );
}
