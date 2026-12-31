import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import Quiz from './Quiz';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'] });

export const metadata: Metadata = {
  title: 'Trips no maracujá: conte o seu caso',
  description: 'Responda 5 perguntas e fale com um técnico agropecuário pelo WhatsApp.',
  // Página de anúncio: não disputa busca com a página principal.
  robots: { index: false },
};

export default function QuizPage() {
  return <Quiz fontClass={archivo.className} />;
}
