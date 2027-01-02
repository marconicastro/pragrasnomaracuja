import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PaginaEs from './PaginaEs';

export const metadata: Metadata = {
  title: 'Guía de manejo del trips en maracuyá',
  description: 'Por qué vuelve el trips y qué mirar en el cogollo antes de aplicar otra vez. Guía digital para el productor de maracuyá.',
  robots: { index: false },
};

// Ainda não lançada: em produção a página só existe depois de criar o produto em dólar na Cakto
// e preencher NEXT_PUBLIC_CAKTO_OFERTA_ES na Vercel (o código do link pay.cakto.com.br/<código>).
export default function GuiaEs() {
  if (process.env.VERCEL_ENV === 'production' && !process.env.NEXT_PUBLIC_CAKTO_OFERTA_ES) notFound();
  return <PaginaEs />;
}
