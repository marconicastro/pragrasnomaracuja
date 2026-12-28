import { NextRequest, NextResponse } from 'next/server';
import { saveUserTracking } from '@/lib/userTrackingStore';
import { 
  normalizeEmail,
  normalizeName,
  normalizePhone,
  normalizeCity,
  normalizeState,
  normalizeZip,
  normalizeCountry
} from '@/lib/utils/metaDataNormalizer';

/**
 * API Route: Salva fbp/fbc + Attribution quando Lead acontece
 * 
 * Chamado pelo frontend ap?s disparar evento Lead
 * Salva dados no Vercel KV para uso posterior em Offline Conversions (Purchase)
 */

// Rate limit simples por IP (instância): 20 req/min
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now > h.reset) { hits.set(ip, { count: 1, reset: now + 60_000 }); return false; }
  h.count += 1;
  return h.count > 20;
}
const str = (v: unknown, max = 300): string | undefined =>
  typeof v === 'string' && v.length <= max ? v : undefined;

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get('origin');
    if (origin && !/^https:\/\/(www\.)?maracujazeropragas\.com$/.test(origin)) {
      return NextResponse.json({ error: 'Origin not allowed' }, { status: 403 });
    }
    const ipKey = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (rateLimited(ipKey)) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }
    const raw = await request.text();
    if (raw.length > 20_000) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 });
    }
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }
    // Só strings curtas nos campos conhecidos; resto é descartado
    for (const k of Object.keys(data)) {
      if (typeof data[k] === 'string' && data[k].length > 2000) data[k] = undefined;
      else if (data[k] !== undefined && !['string','number','boolean'].includes(typeof data[k])) data[k] = undefined;
    }
    
    // CRÍTICO: Capturar IP dos headers (EQM +1.68% conversões!)
    const client_ip_address = 
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      request.headers.get('cf-connecting-ip') ||
      undefined;
    
    
    
    const { 
      email, fbp, fbc, firstName, lastName, phone, city, state, zip,
      // Attribution data
      attributionJourney, firstTouchSource, firstTouchMedium,
      lastTouchSource, lastTouchMedium, touchpointCount,
      timeToConvert, hasPaidClick,
      // UTM data
      utmFirstSource, utmFirstMedium, utmFirstCampaign,
      utmLastSource, utmLastMedium, utmLastCampaign,
      utmTouchCount, utmChannels,
      // Click IDs (CRÍTICO para atribuição!)
      fbclid, gclid,
      // Facebook Native Parameters
      fb_campaign_id, fb_campaign_name, fb_adset_id, fb_adset_name,
      fb_ad_id, fb_ad_name, fb_placement,
      // External ID (session) - +0.22% convers?es
      external_id,
      // User Agent (do frontend)
      client_user_agent
    } = data;
    
    if (!str(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }
    
    // ⚠️ NORMALIZAÇÃO CRÍTICA: Normalizar TODOS os dados para padrão Facebook antes de salvar
    // Garante consistência mesmo se dados vierem do formulário em formato inconsistente
    const normalizedEmail = normalizeEmail(email);
    const normalizedFirstName = firstName ? normalizeName(firstName) : undefined;
    const normalizedLastName = lastName ? normalizeName(lastName) : undefined;
    const normalizedPhone = phone ? normalizePhone(phone) : undefined;
    const normalizedCity = city ? normalizeCity(city) : undefined;
    const normalizedState = state ? normalizeState(state) : undefined;
    const normalizedZip = zip ? normalizeZip(zip) : undefined;
    const normalizedCountry = normalizeCountry(undefined); // BR por padrão
    
    // ✅ CORREÇÃO: Preservar fbc EXATAMENTE como vem (seguindo GUIA_COMPLETO_IMPLEMENTACAO_FBC_PURCHASE_WEBHOOK.md)
    // NÃO normalizar, NÃO validar timestamp aqui - apenas filtrar undefined/null
    // Validação acontece apenas no Passo 5 (envio ao GTM)
    const fbcToSave = (fbc && fbc !== 'undefined' && fbc !== 'null') ? fbc : undefined;
    
    // 🔍 DEBUG: Log do que será salvo
    
    
    const success = await saveUserTracking({
      email: normalizedEmail,  // ✅ Normalizado
      fbp,
      fbc: fbcToSave,
      firstName: normalizedFirstName,  // ✅ Normalizado
      lastName: normalizedLastName,     // ✅ Normalizado
      phone: normalizedPhone,         // ✅ Normalizado
      city: normalizedCity,            // ✅ Normalizado
      state: normalizedState,          // ✅ Normalizado
      zip: normalizedZip,              // ✅ Normalizado
      // Attribution data
      attributionJourney,
      firstTouchSource,
      firstTouchMedium,
      lastTouchSource,
      lastTouchMedium,
      touchpointCount,
      timeToConvert,
      hasPaidClick,
      // UTM data
      utmFirstSource,
      utmFirstMedium,
      utmFirstCampaign,
      utmLastSource,
      utmLastMedium,
      utmLastCampaign,
      utmTouchCount,
      utmChannels,
      // Click IDs (CRÍTICO para atribuição!)
      fbclid,
      gclid,
      // Facebook Native Parameters
      fb_campaign_id,
      fb_campaign_name,
      fb_adset_id,
      fb_adset_name,
      fb_ad_id,
      fb_ad_name,
      fb_placement,
      // External ID (session) - +0.22% convers?es
      external_id,
      // IP e User Agent (CRÍTICO para EQM +3.36% conversões!)
      client_ip_address,
      client_user_agent
    });
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Tracking data saved'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Failed to save tracking data'
      }, { status: 500 });
    }
    
  } catch (error: any) {
    
    return NextResponse.json({
      success: false,
      error: 'Failed to save tracking data'
    }, { status: 500 });
  }
}
