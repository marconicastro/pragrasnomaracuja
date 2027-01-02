import type { Metadata } from 'next';
import Pagina from './Pagina';

export const metadata: Metadata = {
  title: 'Guia de Controle de Trips no Maracujá',
  description: 'Por que o trips volta e o que olhar antes de aplicar de novo. Guia digital para o produtor de maracujá.',
  // Página de anúncio, em teste ao lado da principal: não disputa busca com ela.
  robots: { index: false },
};

// O rodapé identifica quem vende (Decreto 7.962/2013). Os dados ficam só na Vercel.
if (process.env.VERCEL_ENV === 'production') {
  const faltando = ['NEXT_PUBLIC_VENDEDOR', 'NEXT_PUBLIC_WHATSAPP'].filter((k) => !process.env[k]);
  if (faltando.length) throw new Error('Defina na Vercel antes de publicar: ' + faltando.join(', '));
}

export default function GuiaTripsPage() {
  return <Pagina />;
}
