import { isTrackingDisabled } from '@/lib/trackingGuard';

const contados = new Set<string>();

/** Conta a etapa na Vercel, uma vez por visita, sem cookies nem dados da pessoa. Aparece como /guia-trips/<etapa> (ou <base>/<etapa>). */
export function contarEtapa(etapa: 'whatsapp' | 'aceitou-cookies' | 'recusou-cookies' | 'ficou-10s' | 'ver-oferta' | 'comprar' | 'foi-pagar', base = '/guia-trips') {
  if (contados.has(etapa) || isTrackingDisabled()) return false;
  contados.add(etapa);
  const path = `${base}/${etapa}`;
  (window as unknown as { va?: (tipo: string, dados: Record<string, string>) => void }).va?.('pageview', { route: path, path });
  return true;
}
