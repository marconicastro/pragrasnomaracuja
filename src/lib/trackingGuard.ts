/**
 * Tracking desligado no preview, ligado em produção.
 *
 * Desliga quando qualquer condição vale:
 * - NEXT_PUBLIC_DISABLE_TRACKING=1 (definir só no ambiente Preview da Vercel, se quiser forçar)
 * - NEXT_PUBLIC_VERCEL_ENV=preview (variável de sistema da Vercel em deployments Preview)
 * - hostname de preview da Vercel (*.vercel.app, exceto o alias de produção do projeto)
 *
 * Em produção (maracujazeropragas.com / www) nada muda.
 * No servidor (layout), a mesma regra usa VERCEL_ENV=preview.
 */
export function isTrackingDisabled(): boolean {
  if (process.env.NEXT_PUBLIC_DISABLE_TRACKING === '1') return true;
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview') return true;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host.endsWith('.vercel.app') && host !== 'pragrasnomaracuja.vercel.app') return true;
  }
  return false;
}
