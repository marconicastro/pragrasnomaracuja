import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import ConsentBanner from '@/components/ConsentBanner';
import UTMTrackingInit from '@/components/UTMTrackingInit';
import Script from 'next/script';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Guia de Controle de Trips no Maracujá',
  description: 'Guia prático para reconhecer o trips, entender o ciclo da praga e parar de aplicar no escuro.',
};

// Preview da Vercel (VERCEL_ENV=preview) ou NEXT_PUBLIC_DISABLE_TRACKING=1:
// GTM, tracker da Cakto e captura de UTMs NÃO são carregados.
// Produção: comportamento inalterado. Ver src/lib/trackingGuard.ts.
const trackingDisabled =
  process.env.VERCEL_ENV === 'preview' ||
  process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview' ||
  process.env.NEXT_PUBLIC_DISABLE_TRACKING === '1';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        {/* Preconnect to critical domains - Speed up 3rd party loads */}
        <link rel="preconnect" href="https://event.maracujazeropragas.com" />
        <link rel="preconnect" href="https://connect.facebook.net" />
        <link rel="dns-prefetch" href="https://www.facebook.com" />
        
        {/* Google Tag Manager - Server-Side - LAZY LOAD (desligado no preview) */}
        {!trackingDisabled && (<Script
          id="gtm-server-side"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src="https://event.maracujazeropragas.com/85wpwsohvcad.js?"+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','8m=DQVeMTwiXiAnJTNEMiM7URJcUVhZSRcZWQwCBAkMBh0FGwYEBx8BFgMAEFgLAB4%3D');
            `,
          }}
        />)}
      </head>
      <body className={inter.className}>
        {/* Google Tag Manager (noscript) - desligado no preview */}
        {!trackingDisabled && (<noscript>
          <iframe
            src="https://event.maracujazeropragas.com/ns.html?id=GTM-WCDP2ZLH"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>)}
        {!trackingDisabled && <UTMTrackingInit />}
        {/* Cakto tracker - captura origem/UTMs (desligado no preview) */}
        {!trackingDisabled && (<Script
          id="cakto-tracker"
          src="https://api.cakto.com.br/api/product/checkout/tracker.js"
          strategy="afterInteractive"
          data-offer="h7zcd2w_988145"
        />)}
        <ConsentBanner />
        {children}
      </body>
    </html>
  );
}
