import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter } from 'next/font/google';
import './globals.css';
import ConsentBanner from '@/components/ConsentBanner';
import TrackingScripts from '@/components/TrackingScripts';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Guia de Controle de Trips no Maracujá',
  description: 'Guia prático para reconhecer o trips, entender o ciclo da praga e parar de aplicar no escuro.',
};

// Preview da Vercel (VERCEL_ENV=preview) ou NEXT_PUBLIC_DISABLE_TRACKING=1:
// GTM, tracker da Cakto e captura de UTMs NÃO são carregados.
// Produção: só após consentimento no banner. Ver TrackingScripts.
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
        
      </head>
      <body className={inter.className}>
        {!trackingDisabled && <TrackingScripts />}
        {/* Vercel Web Analytics: sem cookies, mede visitas reais (independe do banner). */}
        {!trackingDisabled && (
          <>
            <Script id="vercel-va-init" strategy="afterInteractive">
              {`window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };`}
            </Script>
            <Script src="/_vercel/insights/script.js" strategy="afterInteractive" defer />
          </>
        )}
        <ConsentBanner />
        {children}
      </body>
    </html>
  );
}
