import Pronta, { metadados } from '../../Pronta';
import { aberturas } from '@/content/quiz';

// Cópia pronta do quiz com a abertura do anúncio. Ninguém abre este endereço: o next.config.ts
// mostra esta página em /quiz quando o link traz o código do anúncio, sem troca de tela ao carregar.
export const metadata = metadados;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(aberturas).filter((c) => c !== 'padrao').map((codigo) => ({ codigo }));

export default async function Pagina({ params }: { params: Promise<{ codigo: string }> }) {
  return <Pronta codigo={(await params).codigo} />;
}
