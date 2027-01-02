import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import Quiz from './Quiz';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'] });

export const metadados: Metadata = {
  title: 'Trips no maracujá: conte o seu caso',
  description: 'Responda algumas perguntas, entenda por que o trips volta e fale com um técnico agropecuário pelo WhatsApp.',
  // Página de anúncio: não disputa busca com a página principal.
  robots: { index: false },
};

// Só dígitos: 55 + DDD + número. Definido na Vercel, para o número não ficar no repositório público.
const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP ?? '';
const producao = process.env.VERCEL_ENV === 'production';
if (producao && !whatsapp) throw new Error('Defina NEXT_PUBLIC_WHATSAPP na Vercel antes de publicar o quiz.');

export default function Pronta({ codigo = 'padrao' }: { codigo?: string }) {
  return <Quiz codigo={codigo} fontClass={archivo.className} whatsapp={whatsapp} previa={!producao} />;
}
