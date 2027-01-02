/**
 * 📤 Offline Conversions - Purchase via Webhook Cakto
 * 
 * Sistema para capturar convers?es que acontecem FORA do site
 * (checkout externo Cakto) e enviar via Meta Conversions API (CAPI)
 * com atribui??o correta usando fbp/fbc persistidos.
 * 
 * MELHORIA: Busca por email + telefone (fallback se email for diferente)
 */

import crypto from 'crypto';
import { validateFbc } from './utils/fbcValidator';
import { 
  normalizeEmail,
  normalizeName,
  normalizePhone,
  normalizeCity,
  normalizeState,
  normalizeZip,
  normalizeCountry
} from './utils/metaDataNormalizer';

// ===== INTERFACES =====

export interface CaktoWebhookPayload {
  secret: string;
  event: string;
  data: {
    id: string;
    refId: string;
    customer: {
      name: string;
      birthDate?: string | null;
      email: string;
      phone: string;
      docNumber?: string;
    };
    affiliate?: string;
    offer: {
      id: string;
      name: string;
      price: number;
    };
    offer_type: string;
    product: {
      name: string;
      id: string;
      short_id: string;
      supportEmail: string;
      type: string;
      invoiceDescription: string;
    };
    parent_order?: string;
    checkoutUrl?: string | null;
    status: string;
    baseAmount: number;
    discount?: string | null;
    amount: number;
    /** Moeda em que o pedido foi pago: BRL, ou USD na venda para fora. */
    currency?: string;
    fees: number;
    paymentMethod: string;
    paymentMethodName?: string;
    installments: number;
    utm_source?: string | null;
    utm_medium?: string | null;
    utm_campaign?: string | null;
    sck?: string | null;
    fbc?: string | null;
    fbp?: string | null;
    paidAt?: string | null;
    createdAt: string;
  };
}

export interface OfflinePurchaseData {
  orderId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  value: number;
  currency: string;
  /** Só usados na venda em dólar, que é de outro produto. */
  productId?: string;
  productName?: string;
  timestamp?: number;
}

// ===== WEBHOOK VALIDATION =====

/**
 * Valida webhook Cakto
 * 
 * A Cakto envia o campo "secret" no payload que deve ser comparado
 * com a chave secreta configurada no .env
 */
export function validateCaktoWebhook(
  payload: CaktoWebhookPayload,
  expectedSecret: string
): boolean {
  try {
    if (!payload.secret) {
      
      return false;
    }
    
    // Compara??o segura
    if (payload.secret !== expectedSecret) {
      
      return false;
    }
    
    
    return true;
    
  } catch (error) {
    
    return false;
  }
}

// ===== UTILITIES =====

/**
 * Normaliza telefone para busca consistente
 * Remove formata??o e garante que comece com 55 (Brasil)
 */
function normalizePhone(phone: string): string {
  // Remove tudo que n?o ? n?mero
  const cleaned = phone.replace(/\D/g, '');
  
  // Se j? come?a com 55, retorna
  if (cleaned.startsWith('55')) {
    return cleaned;
  }
  
  // Se tem 11 ou 10 d?gitos (DDD + n?mero), adiciona 55
  if (cleaned.length >= 10 && cleaned.length <= 11) {
    return `55${cleaned}`;
  }
  
  // Se tem 13 ou 12 d?gitos e come?a com 55, retorna
  if (cleaned.length >= 12 && cleaned.startsWith('55')) {
    return cleaned;
  }
  
  // Caso contr?rio, retorna como est? (melhor que falhar)
  return cleaned;
}

// ===== USER DATA LOOKUP =====

/**
 * Busca dados persistidos do usu?rio por email E telefone
 * 
 * ESTRAT?GIA INTELIGENTE:
 * 1. Tenta buscar por email (prioridade)
 * 2. Se n?o encontrar, busca por telefone (fallback)
 * 3. Retorna primeiro match encontrado
 * 
 * IMPORTANTE: Usu?rio pode usar email diferente no checkout!
 * Por isso a busca por telefone ? CR?TICA.
 * 
 * NOTA: Esta fun??o roda no servidor (API route), ent?o pode usar Prisma
 */
export async function getUserDataByEmailOrPhone(
  email: string,
  phone?: string
): Promise<{
  fbp?: string;
  fbc?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  city?: string;
  state?: string;
  zip?: string;
  matchedBy?: 'email' | 'phone';
} | null> {
  
  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    
    let userData = null;
    let matchedBy: 'email' | 'phone' | undefined;
    
    // 1. Busca por email
    if (email) {
      userData = await prisma.userTracking.findUnique({
        where: { email: email.toLowerCase().trim() }
      });
      
      if (userData) {
        matchedBy = 'email';
        
      }
    }
    
    // 2. Fallback: Busca por telefone
    if (!userData && phone) {
      const normalizedPhone = normalizePhone(phone);
      const allUsers = await prisma.userTracking.findMany({
        where: { phone: { not: null } }
      });
      
      userData = allUsers.find(user => {
        if (!user.phone) return false;
        return normalizePhone(user.phone) === normalizedPhone;
      });
      
      if (userData) {
        matchedBy = 'phone';
        
      }
    }
    
    await prisma.$disconnect();
    
    if (!userData) {
      
      return null;
    }
    
    return {
      fbp: userData.fbp || undefined,
      fbc: userData.fbc || undefined,
      firstName: userData.firstName || undefined,
      lastName: userData.lastName || undefined,
      phone: userData.phone || undefined,
      city: userData.city || undefined,
      state: userData.state || undefined,
      zip: userData.zip || undefined,
      matchedBy
    };
    
  } catch (error) {
    
    return null;
  }
}

/**
 * Busca dados do usuário usando Vercel KV como primário, Prisma como fallback
 * 
 * ESTRATÉGIA:
 * 1. Tenta Vercel KV primeiro (mais rápido)
 * 2. Se falhar, usa Prisma como fallback
 * 3. Retorna primeiro match encontrado
 */
export async function getUserDataFromKVOrPrisma(
  email: string,
  phone?: string
): Promise<{
  fbp?: string;
  fbc?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  city?: string;
  state?: string;
  zip?: string;
  matchedBy?: 'email' | 'phone';
  // Dados completos para construção da URL (UTMs, fbclid, etc)
  [key: string]: any;
} | null> {
  
  // 1. PRIORIDADE: Tentar Vercel KV primeiro (mais rápido)
  try {
    const { getUserTracking } = await import('./userTrackingStore');
    const kvData = await getUserTracking(email, phone);
    
    if (kvData) {
      
      
      // Retornar TODOS os dados (incluindo UTMs, fbclid, gclid, etc)
      return {
        fbp: kvData.fbp,
        fbc: kvData.fbc,
        firstName: kvData.firstName,
        lastName: kvData.lastName,
        phone: kvData.phone,
        city: kvData.city,
        state: kvData.state,
        zip: kvData.zip,
        matchedBy: email ? 'email' : 'phone',
        // Dados completos para construção da URL
        ...kvData
      };
    } else {
      
    }
  } catch (error) {
    
  }
  
  // 2. FALLBACK: Usar Prisma se KV não disponível (somente se DATABASE_URL configurado)
  try {
    if (process.env.DATABASE_URL) {
      return await getUserDataByEmailOrPhone(email, phone);
    } else {
      
      return null;
    }
  } catch (error) {
    
    return null;
  }
}

/**
 * Alias para compatibilidade (busca s? por email)
 * @deprecated Use getUserDataByEmailOrPhone() para melhor matching
 */
export async function getUserDataByEmail(email: string) {
  return getUserDataFromKVOrPrisma(email);
}

/**
 * Salva dados do usu?rio no banco (chamado quando Lead acontece)
 * 
 * NOTA: Esta fun??o roda no servidor (API route)
 */
export async function saveUserTrackingData(data: {
  email: string;
  fbp?: string;
  fbc?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  city?: string;
  state?: string;
  zip?: string;
}): Promise<boolean> {
  
  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    
    await prisma.userTracking.upsert({
      where: { email: data.email.toLowerCase().trim() },
      create: {
        email: data.email.toLowerCase().trim(),
        fbp: data.fbp,
        fbc: data.fbc,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        city: data.city,
        state: data.state,
        zip: data.zip,
        country: 'br'
      },
      update: {
        fbp: data.fbp || undefined,
        fbc: data.fbc || undefined,
        firstName: data.firstName || undefined,
        lastName: data.lastName || undefined,
        phone: data.phone || undefined,
        city: data.city || undefined,
        state: data.state || undefined,
        zip: data.zip || undefined
      }
    });
    
    await prisma.$disconnect();
    
    
    
    return true;
    
  } catch (error) {
    
    return false;
  }
}

// ===== SHA-256 HASHING =====

/**
 * Hash SHA-256 para PII (Meta exige)
 */
export function hashSHA256(value: string): string {
  return crypto
    .createHash('sha256')
    .update(value.toLowerCase().trim())
    .digest('hex');
}

// ===== SEND TO STAPE CAPI =====

/**
 * Envia Purchase offline para Meta via Stape CAPI
 */
export async function sendOfflinePurchase(
  purchaseData: OfflinePurchaseData,
  userData: {
    fbp?: string;
    fbc?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
    // +3.36% conversões adicionais! (CRÍTICO)
    client_ip_address?: string;
    client_user_agent?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  
  try {
    // DEBUG: Ver exatamente o que recebemos do KV
    
    
    const stapeUrl = process.env.NEXT_PUBLIC_STAPE_CONTAINER_URL;
    const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
    
    if (!stapeUrl || !pixelId) {
      throw new Error('Stape URL ou Pixel ID n?o configurado');
    }
    
    // ⚠️ NORMALIZAÇÃO CRÍTICA: Normalizar TODOS os dados para padrão Facebook antes de hash
    // Garante consistência mesmo se dados vierem em formato inconsistente
    const normalizedEmail = normalizeEmail(purchaseData.email);
    const normalizedFirstName = purchaseData.firstName ? normalizeName(purchaseData.firstName) : undefined;
    const normalizedLastName = purchaseData.lastName ? normalizeName(purchaseData.lastName) : undefined;
    const normalizedPhone = purchaseData.phone ? normalizePhone(purchaseData.phone) : undefined;
    
    // Preparar user_data (hashear PII normalizado)
    const user_data: Record<string, any> = {
      em: hashSHA256(normalizedEmail),
    };
    
    // Adicionar dados normalizados (se tiver)
    if (normalizedFirstName) user_data.fn = hashSHA256(normalizedFirstName);
    if (normalizedLastName) user_data.ln = hashSHA256(normalizedLastName);
    if (normalizedPhone) user_data.ph = hashSHA256(normalizedPhone);
    
    // Adicionar dados persistidos (CRÍTICO para atribuição!)
    if (userData.fbp) {
      user_data.fbp = userData.fbp;
      
    } else {
      
    }
    
    // fbc: VALIDAR antes de enviar (Meta rejeita fbc fake/modificado!)
    // CRÍTICO: fbc DEVE ser preservado EXATAMENTE como vem do cookie
    // Qualquer modificação (lowercase, truncamento, etc) causa erro no Meta CAPI
    if (userData.fbc) {
      
      
      const { sanitizeFbc } = await import('./utils/fbcSanitizer');
      const sanitizedFbc = sanitizeFbc(userData.fbc);
      
      
      
      if (sanitizedFbc) {
        // Validação completa: formato + timestamp dentro de 90 dias
        const fbcValidation = validateFbc(sanitizedFbc);
        
        
        
        if (fbcValidation.valid) {
          // PRESERVAR EXATAMENTE como está (sem nenhuma modificação!)
          user_data.fbc = sanitizedFbc;
          
          
        } else {
          // DEBUG: Mostrar detalhes do fbc expirado
          const parts = sanitizedFbc.split('.');
          const fbcTimestamp = parseInt(parts[2]);
          const now = Math.floor(Date.now() / 1000);
          // fbc novo usa milissegundos (13 dígitos); os antigos, segundos
          const diff = now - (parts[2]?.length === 13 ? Math.floor(fbcTimestamp / 1000) : fbcTimestamp);
          const diffHours = (diff / 3600).toFixed(2);
          
          
          
          // NÃO adicionar fbc inválido!
        }
      } else {
        
        
      }
    } else {
      
    }
    
    // External ID (session) - NÃO hashear (conforme doc Meta)
    // Ganho: +0.22% conversões adicionais
    // CRÍTICO: Sempre enviar (36% → 100% cobertura!)
    if (userData.external_id) {
      user_data.external_id = userData.external_id;
    } else {
      // Gerar external_id baseado no email NORMALIZADO (fallback se não tiver session)
      // SEMPRE gerar para garantir 100% cobertura!
      user_data.external_id = `purchase_${hashSHA256(normalizedEmail).substring(0, 16)}`;
      
    }
    
    // Geolocalização (do Lead salvo) - NORMALIZAR E HASHEAR!
    // CRÍTICO: Sempre enviar (49% → 100% cobertura!)
    if (userData.city) {
      const normalizedCity = normalizeCity(userData.city);
      user_data.ct = hashSHA256(normalizedCity);
      
    } else {
      
    }
    
    if (userData.state) {
      const normalizedState = normalizeState(userData.state);
      user_data.st = hashSHA256(normalizedState);
      
    } else {
      
    }
    
    if (userData.zip) {
      const normalizedZip = normalizeZip(userData.zip);
      user_data.zp = hashSHA256(normalizedZip);
      
    } else {
      
    }
    
    // País sempre BR (NORMALIZAR E HASHEAR!) - SEMPRE enviar (garante 100% cobertura)
    const normalizedCountry = normalizeCountry(userData.country);
    user_data.country = hashSHA256(normalizedCountry);
    
    // ✅ IP e User Agent - +3.36% conversões! (CRÍTICO para EQM)
    // Esses campos NÃO são hasheados (conforme doc Meta)
    if (userData.client_ip_address) {
      user_data.client_ip_address = userData.client_ip_address;
      
    } else {
      
    }
    
    if (userData.client_user_agent) {
      user_data.client_user_agent = userData.client_user_agent;
      
    } else {
      
    }
    
    // Preparar evento - SEMPRE usar timestamp ATUAL (melhor prática)
    // Para eventos server-side, o ideal é enviar o timestamp de quando o webhook é processado
    const now = Math.floor(Date.now() / 1000);
    const eventTime = now;
    
    
    
    // Gerar Event ID usando função centralizada
    const { generateEventId } = await import('./utils/eventId');
    const eventID = `purchase_${purchaseData.orderId}`; // determinístico: mesmo ID do browser para deduplicação Meta
    
    // Calcular Data Quality Score do Purchase
    let dataQualityScore = 0;
    if (user_data.em) dataQualityScore += 15;
    if (user_data.ph) dataQualityScore += 15;
    if (user_data.fn) dataQualityScore += 10;
    if (user_data.ln) dataQualityScore += 10;
    if (user_data.ct) dataQualityScore += 5;   // City
    if (user_data.st) dataQualityScore += 5;   // State
    if (user_data.zp) dataQualityScore += 3;   // ZIP
    if (user_data.country) dataQualityScore += 2; // Country
    if (user_data.fbp) dataQualityScore += 20; // CRÍTICO!
    if (user_data.fbc) dataQualityScore += 20; // CRÍTICO!
    // IP e UA não contam no DQS, mas melhoram EQM (+3.36%!)
    
    // Test Event Code (opcional - para aparecer em Test Events do Meta)
    const testEventCode = process.env.META_TEST_EVENT_CODE;
    
    // Preparar custom_data - APENAS campos com dados REAIS (ZERO fake!)
    const customData: Record<string, any> = {
      // Dados obrigatórios do produto
      value: purchaseData.value,
      currency: purchaseData.currency,
      content_type: 'product',
      content_ids: ['hacr962'],
      content_name: 'Sistema 4 Fases - Ebook Trips',
      content_category: 'digital_product',
      num_items: 1,
      order_id: purchaseData.orderId,
      // ✅ PREDICTED LTV: Valor esperado do cliente ao longo do tempo (para ML da Meta)
      // Baseado na estrutura real: Produto R$39,90 + 3 Order Bumps R$17,90 cada = R$93,60 máximo
      predicted_ltv: 90.0,  // R$ 90,00 (valor esperado considerando produto + order bumps)
      // Metadata Elite
      fb_data_quality_score: dataQualityScore,
      fb_tracking_version: '2.0_elite',
      fb_event_source: 'webhook_cakto',
      fb_purchase_type: 'offline_conversion'
    };
    
    // SOMENTE adicionar attribution SE tiver dados REAIS do Lead
    const userDataTyped = userData as any;
    
    if (userDataTyped && userDataTyped.firstTouchSource) {
      // Attribution data existe - adicionar tudo
      customData.fb_first_touch_source = userDataTyped.firstTouchSource;
      customData.fb_first_touch_medium = userDataTyped.firstTouchMedium;
      customData.fb_last_touch_source = userDataTyped.lastTouchSource;
      customData.fb_last_touch_medium = userDataTyped.lastTouchMedium;
      customData.fb_touchpoint_count = userDataTyped.touchpointCount;
      customData.fb_time_to_convert = userDataTyped.timeToConvert ? Math.floor(userDataTyped.timeToConvert / 1000) : 0;
      customData.fb_has_paid_click = userDataTyped.hasPaidClick;
      
      // Attribution journey completa
      if (userDataTyped.attributionJourney && userDataTyped.attributionJourney !== '{}') {
        customData.fb_attribution_journey = userDataTyped.attributionJourney;
      }
      
      
    } else {
      
    }
    
    // SOMENTE adicionar UTMs SE tiver dados REAIS do Lead
    if (userDataTyped && userDataTyped.utmFirstSource) {
      // UTM data existe - adicionar tudo
      customData.utm_first_source = userDataTyped.utmFirstSource;
      customData.utm_first_medium = userDataTyped.utmFirstMedium;
      customData.utm_first_campaign = userDataTyped.utmFirstCampaign;
      customData.utm_last_source = userDataTyped.utmLastSource;
      customData.utm_last_medium = userDataTyped.utmLastMedium;
      customData.utm_last_campaign = userDataTyped.utmLastCampaign;
      customData.utm_touch_count = userDataTyped.utmTouchCount;
      customData.utm_channels = userDataTyped.utmChannels;
      
      
    } else {
      
    }
    
    // Metadata sobre match (SOMENTE se matched)
    if (userDataTyped && userDataTyped.matchedBy) {
      customData.fb_matched_by = userDataTyped.matchedBy;
    }
    
    // Indicadores de fbp/fbc (SOMENTE se presentes)
    if (userData.fbp) customData.fb_has_fbp = true;
    if (userData.fbc) customData.fb_has_fbc = true;
    
    // CRÍTICO PARA EQM 9.3+: Construir event_source_url com UTMs + fbclid + gclid do Lead!
    // A URL completa melhora significativamente o Event Match Quality
    let eventSourceUrl = 'https://pay.cakto.com.br';
    
    // Função auxiliar para validar valor de parâmetro URL (evitar valores inválidos)
    const isValidUrlParam = (value: string | undefined | null): boolean => {
      if (!value || typeof value !== 'string') return false;
      // Rejeitar valores muito longos (provavelmente erros/dados inválidos)
      if (value.length > 200) return false;
      // Rejeitar valores que parecem ser markdown/código/documentação
      if (value.includes('```') || value.includes('**') || value.includes('##') || value.includes('###')) return false;
      // Rejeitar valores com muitas quebras de linha (provavelmente texto copiado)
      if ((value.match(/\n/g) || []).length > 2) return false;
      return true;
    };
    
    // Construir URL com todos os parâmetros se disponíveis (CRÍTICO para EQM 9.3+!)
    if (userDataTyped) {
      const urlParams = new URLSearchParams();
      
      // ✅ Click IDs (CRÍTICO para atribuição Facebook/Google!)
      // Validar fbclid: deve ter formato válido (geralmente 24+ caracteres alfanuméricos)
      if (userDataTyped.fbclid && isValidUrlParam(userDataTyped.fbclid) && userDataTyped.fbclid.length >= 20) {
        urlParams.set('fbclid', userDataTyped.fbclid);
        
      } else if (userDataTyped.fbclid) {
        
      }
      
      // Validar gclid: deve ter formato válido (geralmente 20+ caracteres)
      if (userDataTyped.gclid && isValidUrlParam(userDataTyped.gclid) && userDataTyped.gclid.length >= 15) {
        urlParams.set('gclid', userDataTyped.gclid);
        
      } else if (userDataTyped.gclid) {
        
      }
      
      // UTMs do Lead (first touch ou last touch - prioridade para last touch)
      // Validar cada UTM antes de adicionar
      if (userDataTyped.utmLastSource && isValidUrlParam(userDataTyped.utmLastSource)) {
        urlParams.set('utm_source', userDataTyped.utmLastSource);
      } else if (userDataTyped.utmFirstSource && isValidUrlParam(userDataTyped.utmFirstSource)) {
        urlParams.set('utm_source', userDataTyped.utmFirstSource);
      }
      
      if (userDataTyped.utmLastMedium && isValidUrlParam(userDataTyped.utmLastMedium)) {
        urlParams.set('utm_medium', userDataTyped.utmLastMedium);
      } else if (userDataTyped.utmFirstMedium && isValidUrlParam(userDataTyped.utmFirstMedium)) {
        urlParams.set('utm_medium', userDataTyped.utmFirstMedium);
      }
      
      if (userDataTyped.utmLastCampaign && isValidUrlParam(userDataTyped.utmLastCampaign)) {
        urlParams.set('utm_campaign', userDataTyped.utmLastCampaign);
      } else if (userDataTyped.utmFirstCampaign && isValidUrlParam(userDataTyped.utmFirstCampaign)) {
        urlParams.set('utm_campaign', userDataTyped.utmFirstCampaign);
      }
      
      // Facebook Native Parameters (se disponíveis) - validar também
      if (userDataTyped.fb_campaign_id && isValidUrlParam(userDataTyped.fb_campaign_id)) {
        urlParams.set('fb_campaign_id', userDataTyped.fb_campaign_id);
      }
      if (userDataTyped.fb_adset_id && isValidUrlParam(userDataTyped.fb_adset_id)) {
        urlParams.set('fb_adset_id', userDataTyped.fb_adset_id);
      }
      if (userDataTyped.fb_ad_id && isValidUrlParam(userDataTyped.fb_ad_id)) {
        urlParams.set('fb_ad_id', userDataTyped.fb_ad_id);
      }
      
      // Se tiver parâmetros válidos, adicionar à URL
      if (urlParams.toString()) {
        eventSourceUrl = `${eventSourceUrl}?${urlParams.toString()}`;
        
      } else {
        
      }
    }

    // DEBUG: Ver o que será enviado no user_data
    
    
    // Preparar payload para Meta CAPI (formato padrão)
    const metaPayload: any = {
      pixel_id: pixelId,
      data: [{
        event_name: 'Purchase',
        event_time: eventTime,
        event_id: eventID,
        event_source_url: eventSourceUrl, // URL com UTMs (CRÍTICO para EQM 9.3!)
        action_source: 'other', // ✅ Server-side via webhook (não 'website')
        user_data,
        custom_data: customData
      }]
    };
    
    // DEBUG: Log do payload completo (apenas user_data para verificar)
    
    
    // Preparar payload para CAPIG (formato compatível com Meta CAPI)
    // CAPIG requer pixel_id no payload quando enviado server-side diretamente
    // (Browser events via fbq não precisam, mas server-side fetch precisa)
    const capigPayload: any = {
      pixel_id: pixelId, // CAPIG precisa para identificar datasource/pixel
      data: [{
        event_name: 'Purchase',
        event_time: eventTime,
        event_id: eventID,
        event_source_url: eventSourceUrl,
        action_source: 'other', // ✅ Server-side via webhook (não 'website')
        user_data,
        custom_data: customData
      }]
    };
    
    // Adicionar partner_agent se disponível (identifica origem do evento)
    // Alguns CAPIGs podem precisar disso para processar corretamente
    capigPayload.partner_agent = 'stape_capig';
    
    // Payload para CAPIG (com pixel_id - requerido para server-side events)
    const capigPayloadFinal = capigPayload;
    
    // Payload para Meta direto (com pixel_id - requerido pela API Meta)
    const metaPayloadFinal = metaPayload;
    
    // Adicionar test_event_code se configurado (para debug no Meta Events Manager)
    // CAPIG: test_event_code pode precisar estar no evento ou no root
    if (testEventCode) {
      capigPayloadFinal.test_event_code = testEventCode;
      metaPayloadFinal.test_event_code = testEventCode;
      
    }
    
    
    
    
    
    
    // ⚠️ LIMITAÇÃO IDENTIFICADA: Stape CAPIG não suporta server-side events via fetch direto
    // CAPIG funciona apenas para browser events (via fbq + server_event_uri)
    // Para server-side events (Purchase via webhook), usar Meta CAPI direto
    // 
    // Motivo: CAPIG retorna "Data Source Id Or Pixel Id Missing" mesmo com:
    // - pixel_id no payload ✅
    // - pixel_id na URL ✅  
    // - API Key no header ✅
    // 
    // Conclusão: CAPIG Stape é otimizado para interceptar eventos do browser,
    // não para receber eventos server-side via REST API
    
    // ✅ Enviar direto via Meta CAPI (funciona 100%, DQS 85, EQM ~8.0)
    
    
    let response;
    const accessToken = process.env.META_ACCESS_TOKEN;
    
    if (!accessToken) {
      throw new Error('META_ACCESS_TOKEN não configurado');
    }
    
      // Enviar direto para Meta CAPI (formato padrão)
    const metaEndpoint = `https://graph.facebook.com/v18.0/${pixelId}/events?access_token=${accessToken}`;
    
    // DEBUG: Log do payload completo que será enviado (para verificar se dados estão presentes)
    const payloadDebug = {
      pixel_id: metaPayloadFinal.pixel_id,
      data: metaPayloadFinal.data.map((event: any) => ({
        event_name: event.event_name,
        event_time: event.event_time,
        event_id: event.event_id,
        action_source: event.action_source,
        user_data_keys: Object.keys(event.user_data),
        user_data_has_fields: {
          hasEmail: !!event.user_data.em,
          hasPhone: !!event.user_data.ph,
          hasFirstName: !!event.user_data.fn,
          hasLastName: !!event.user_data.ln,
          hasCity: !!event.user_data.ct,
          hasState: !!event.user_data.st,
          hasZip: !!event.user_data.zp,
          hasCountry: !!event.user_data.country,
          hasFbp: !!event.user_data.fbp,
          hasFbc: !!event.user_data.fbc,
          hasExternalId: !!event.user_data.external_id,
          hasIp: !!event.user_data.client_ip_address
        },
        custom_data_keys: Object.keys(event.custom_data)
      }))
    };
    
    
    // Enviar direto (não usar CAPIG para server-side events)
    response = await fetch(metaEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(metaPayloadFinal) // Payload Meta padrão (com pixel_id)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Meta CAPI error: ${response.status} - ${errorText}`);
    }
    
    
    
    // Parse response (pode ser JSON ou vazio)
    let result: any = {};
    try {
      const responseText = await response.text();
      if (responseText && responseText.trim()) {
        result = JSON.parse(responseText);
      } else {
        // Resposta vazia (Meta às vezes retorna 200 sem body)
        result = { success: true, events_received: 1 };
        
      }
    } catch (parseError) {
      
      result = { success: true, events_received: 1 };
    }
    
    
    
    return { 
      success: true,
      message: `Purchase enviado via Meta CAPI direto - DQS ${dataQualityScore} - CAPIG Stape não suporta server-side events (só browser events via fbq)`
    };
    
  } catch (error: any) {
    
    return { 
      success: false, 
      error: error.message 
    };
  }
}

// ===== GTM SERVER-SIDE =====

/**
 * Envia Purchase para GTM Server-Side (ao invés de Meta CAPI direto)
 * 
 * Formato: DataLayer event (mesmo formato do browser)
 */
export async function sendPurchaseToGTM(
  purchaseData: OfflinePurchaseData,
  userData: {
    fbp?: string;
    fbc?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
    external_id?: string;
    client_ip_address?: string;
    client_user_agent?: string;
    utmFirstSource?: string; utmFirstMedium?: string; utmFirstCampaign?: string;
    utmLastSource?: string; utmLastMedium?: string; utmLastCampaign?: string;
    fbclid?: string; gclid?: string;
    fb_campaign_id?: string; fb_adset_id?: string; fb_ad_id?: string;
  }
): Promise<{ success: boolean; error?: string; message?: string }> {
  
  try {
    
    
    const gtmServerUrl = process.env.GTM_SERVER_URL || 'https://event.maracujazeropragas.com';
    // IMPORTANTE: Usar Data Client para processar eventos server-side também
    // Data Client processa /data (browser events e server-side events)
    const clientName = process.env.GTM_WEBHOOK_CLIENT_NAME || 'Data Client';
    const gtmEndpoint = `${gtmServerUrl}/data?client_name=${encodeURIComponent(clientName)}`;
    
    
    
    
    // ✅ Validar e preparar fbc antes de criar user_data
    // Seguindo GUIA_COMPLETO_IMPLEMENTACAO_FBC_PURCHASE_WEBHOOK.md - Passo 5
    let validatedFbc: string | undefined = undefined;
    if (userData.fbc) {
      
      
      // 1. Sanitizar (remove apenas espaços externos)
      const { sanitizeFbc } = await import('./utils/fbcSanitizer');
      const sanitizedFbc = sanitizeFbc(userData.fbc);
      
      
      
      if (sanitizedFbc) {
        // 2. Validar (formato + timestamp dentro de 90 dias)
        const fbcValidation = validateFbc(sanitizedFbc);
        
        
        if (fbcValidation.valid) {
          validatedFbc = sanitizedFbc;
          
        } else {
          
        }
      }
    } else {
      
    }
    
    // Venda para fora do Brasil (em dólar): outro produto, telefone já com DDI e país do comprador desconhecido.
    const deFora = (purchaseData.currency || 'BRL') !== 'BRL';
    const idProduto = (deFora && purchaseData.productId) || 'hacr962';
    const nomeProduto = (deFora && purchaseData.productName) || 'Sistema 4 Fases - Ebook Trips';
    const telefone = purchaseData.phone || userData.phone || '';

    // Preparar dados no formato DataLayer
    const eventData = {
      event: 'purchase',  // Nome específico para trigger 'ce - purchase' no GTM
      ecommerce: {
        transaction_id: purchaseData.orderId,
        value: purchaseData.value,
        currency: purchaseData.currency || 'BRL',
        items: [{
          item_id: idProduto,
          item_name: nomeProduto,
          price: purchaseData.value,
          quantity: 1,
          item_category: 'digital_product',
          item_brand: 'Ebook Trips'
        }]
      },
      content_ids: [idProduto],
      contents: [{
        id: idProduto,
        quantity: 1,
        item_price: purchaseData.value
      }],
      content_name: nomeProduto,
      content_type: 'product',
      num_items: 1,
      // ✅ PREDICTED LTV: Valor esperado do cliente ao longo do tempo (para ML da Meta)
      // Baseado na estrutura real: Produto R$39,90 + 3 Order Bumps R$17,90 cada = R$93,60 máximo
      // ✅ CRÍTICO: Incluir no nível raiz E em custom_data (se necessário) para garantir que Meta receba
      predicted_ltv: deFora ? undefined : 90.0,  // R$ 90,00 (valor esperado considerando produto + order bumps)
      user_data: {
        user_id: userData.external_id || undefined,  // external_id do KV
        email_address: normalizeEmail(purchaseData.email),  // ✅ Normalizado
        phone_number: telefone ? (deFora ? telefone.replace(/\D/g, '') : normalizePhone(telefone)) : undefined,  // ✅ Normalizado
        first_name: (purchaseData.firstName || userData.firstName) ? normalizeName(purchaseData.firstName || userData.firstName || '') : undefined,  // ✅ Normalizado
        last_name: (purchaseData.lastName || userData.lastName) ? normalizeName(purchaseData.lastName || userData.lastName || '') : undefined,  // ✅ Normalizado
        city: userData.city ? normalizeCity(userData.city) : undefined,  // ✅ Normalizado
        region: userData.state ? normalizeState(userData.state) : undefined,  // ✅ Normalizado
        postal_code: userData.zip ? normalizeZip(userData.zip) : undefined,  // ✅ Normalizado
        country: deFora ? undefined : normalizeCountry(userData.country),  // ✅ Normalizado
        // ✅ Adicionar fbp e fbc (CRÍTICO para atribuição!)
        ...(userData.fbp && { fbp: userData.fbp }),
        ...(validatedFbc && { fbc: validatedFbc })  // ✅ fbc validado incluído aqui
      },
      // Metadata adicional
      // ✅ CRÍTICO: Usar mesmo formato do navegador: ${orderId}_${timestamp}
      // timestamp deve ser em milissegundos (Date.now()) para igualar com navegador
      event_id: `purchase_${purchaseData.orderId}`, // determinístico: mesmo ID do browser (/obrigado) para deduplicação Meta
      event_source_url: 'https://www.maracujazeropragas.com/obrigado',
      action_source: 'other', // ✅ Server-side via webhook (não 'website')
      ...(userData.client_ip_address && { client_ip_address: userData.client_ip_address }),
      ...(userData.client_user_agent && { client_user_agent: userData.client_user_agent }),
      // UTMs/atribuição guardadas no Lead, agora também no Purchase sGTM
      custom_data: {
        ...(userData.utmLastSource && { utm_source: userData.utmLastSource }),
        ...(userData.utmLastMedium && { utm_medium: userData.utmLastMedium }),
        ...(userData.utmLastCampaign && { utm_campaign: userData.utmLastCampaign }),
        ...(userData.utmFirstSource && { utm_first_source: userData.utmFirstSource }),
        ...(userData.utmFirstMedium && { utm_first_medium: userData.utmFirstMedium }),
        ...(userData.utmFirstCampaign && { utm_first_campaign: userData.utmFirstCampaign }),
        ...(userData.fbclid && { fbclid: userData.fbclid }),
        ...(userData.gclid && { gclid: userData.gclid }),
        ...(userData.fb_campaign_id && { fb_campaign_id: userData.fb_campaign_id }),
        ...(userData.fb_adset_id && { fb_adset_id: userData.fb_adset_id }),
        ...(userData.fb_ad_id && { fb_ad_id: userData.fb_ad_id }),
      }
    };
    
    
    
    // Log completo do payload para debug
    // IMPORTANTE: GTM Server-Side espera array de eventos
    // A tag de Purchase lê quase tudo em "0.*", mas event_id, URL, IP e navegador são lidos
    // no nível raiz. Com uma lista pura esses campos se perdiam (e o IP virava o do servidor).
    // O objeto abaixo mantém "0.*" e repete os quatro na raiz. Sem "event" na raiz, de propósito:
    // o gatilho "dc - purchase" depende do nome padrão "Data".
    const payload = {
      0: eventData,
      event_id: eventData.event_id,
      page_location: eventData.event_source_url,
      ...(userData.client_ip_address && { ip_override: userData.client_ip_address }),
      ...(userData.client_user_agent && { user_agent: userData.client_user_agent }),
    };
    
    
    // Enviar para GTM Server-Side
    // GTM Server-Side processa arrays e coloca dados em [0], então variáveis precisam usar 0.ecommerce.currency
    const response = await fetch(gtmEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': userData.client_user_agent || 'GTM-Server-Side-Webhook'
      },
      body: JSON.stringify(payload)
    });
    
    // Log da resposta completa
    const responseStatus = response.status;
    const responseHeaders = Object.fromEntries(response.headers.entries());
    const responseText = await response.text();
    
    
    
    if (!response.ok) {
      
      throw new Error(`GTM Server-Side error: ${responseStatus} - ${responseText}`);
    }
    
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (e) {
      result = { success: true, rawResponse: responseText };
    }
    
    
    
    return {
      success: true,
      message: `Purchase enviado para GTM Server-Side - Order ID: ${purchaseData.orderId}`
    };
    
  } catch (error: any) {
    
    
    // Fallback: tentar enviar via Meta CAPI direto se GTM falhar
    
    const fallbackResult = await sendOfflinePurchase(purchaseData, userData);
    
    return {
      success: fallbackResult.success,
      error: fallbackResult.error || error.message,
      message: fallbackResult.success 
        ? `Purchase enviado via fallback (Meta CAPI direto) - ${fallbackResult.message}`
        : `Erro ao enviar Purchase: ${error.message}`
    };
  }
}

// ===== WEBHOOK PROCESSOR =====

/**
 * Processa webhook da Cakto e envia Purchase
 */
export async function processCaktoWebhook(
  payload: CaktoWebhookPayload
): Promise<{ success: boolean; message: string }> {
  
  try {
    
    
    // Validar se ? um evento de compra aprovada
    if (payload.event !== 'purchase_approved') {
      
      return {
        success: true,
        message: `Evento ${payload.event} recebido mas ignorado`
      };
    }
    
    // Validar se o pagamento foi confirmado
    if (payload.data.status !== 'paid') {
      
      return {
        success: true,
        message: `Status ${payload.data.status} ignorado`
      };
    }
    
    // Extrair dados do cliente - usar função centralizada
    const customer = payload.data.customer;
    const { splitNormalizedName } = await import('./utils/metaDataNormalizer');
    const { firstName, lastName } = splitNormalizedName(customer.name);
    
    // Preparar dados da compra
    const purchaseData: OfflinePurchaseData = {
      orderId: payload.data.refId,
      email: customer.email,
      firstName,
      lastName: lastName || undefined,
      phone: customer.phone,
      value: payload.data.amount,
      currency: 'BRL',
      timestamp: payload.data.paidAt ? new Date(payload.data.paidAt).getTime() : Date.now()
    };
    
    if (!purchaseData.email) {
      throw new Error('Email n?o encontrado no payload');
    }
    
    // Buscar dados persistidos do usuário (fbp/fbc)
    // ESTRATÉGIA: KV primeiro (rápido), Prisma como fallback
    const userData = await getUserDataFromKVOrPrisma(
      purchaseData.email,
      purchaseData.phone
    );
    
    if (!userData) {
      
      
    } else {
      
      
      // Alerta se encontrou por telefone (email diferente)
      if (userData.matchedBy === 'phone') {
        
      }
    }
    
    // Enviar Purchase via Stape CAPI
    const result = await sendOfflinePurchase(
      purchaseData,
      userData || {}
    );
    
    if (!result.success) {
      throw new Error(result.error || 'Erro ao enviar Purchase');
    }
    
    return {
      success: true,
      message: 'Offline Purchase processado e enviado com sucesso'
    };
    
  } catch (error: any) {
    
    return {
      success: false,
      message: error.message
    };
  }
}
