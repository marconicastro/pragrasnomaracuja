'use client';
import { useEffect, useState } from 'react';
import Script from 'next/script';
import UTMTrackingInit from '@/components/UTMTrackingInit';
import { hasConsent } from '@/lib/advancedDataPersistence';

// GTM, tracker Cakto e UTMs só carregam após consentimento (banner LGPD).
export default function TrackingScripts() {
  const [consented, setConsented] = useState(false);
  useEffect(() => {
    const check = () => {
      try { setConsented(hasConsent('analytics') || hasConsent('marketing')); } catch { setConsented(false); }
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
      <Script id="cakto-tracker" src="https://api.cakto.com.br/api/product/checkout/tracker.js" strategy="afterInteractive" data-offer="hacr962_605077" />
    </>
  );
}
