/**
 * ?? User Tracking Store - Vercel KV (Redis)
 * 
 * Substitui Prisma para salvar fbp/fbc sem precisar de banco SQL
 * Funciona perfeitamente na Vercel!
 */

'use server';

import { normalizePhone as normalizePhoneUtil } from './utils/metaDataNormalizer';

// ===== INTERFACES =====

export interface UserTrackingData {
  email: string;
  fbp?: string;
  fbc?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  city?: string;
  state?: string;
  zip?: string;
  // Attribution data (para manter no Purchase)
  attributionJourney?: string; // JSON stringified
  firstTouchSource?: string;
  firstTouchMedium?: string;
  lastTouchSource?: string;
  lastTouchMedium?: string;
  touchpointCount?: number;
  timeToConvert?: number;
  hasPaidClick?: boolean;
  // UTM data (para manter no Purchase)
  utmFirstSource?: string;
  utmFirstMedium?: string;
  utmFirstCampaign?: string;
  utmLastSource?: string;
  utmLastMedium?: string;
  utmLastCampaign?: string;
  utmTouchCount?: number;
  utmChannels?: string; // comma-separated
  // Click IDs (CRÍTICO para atribuição!)
  fbclid?: string; // Facebook Click ID (da URL)
  gclid?: string; // Google Click ID (da URL)
  // Facebook Native Parameters (dados ricos)
  fb_campaign_id?: string;
  fb_campaign_name?: string;
  fb_adset_id?: string;
  fb_adset_name?: string;
  fb_ad_id?: string;
  fb_ad_name?: string;
  fb_placement?: string;
  // External ID (session) - Meta Match Quality
  external_id?: string;
  // IP e User Agent (CR?TICO para EQM - +3.36% convers?es!)
  client_ip_address?: string;
  client_user_agent?: string;
  // Timestamps
  createdAt: number;
  updatedAt: number;
}

// ===== VERCEL KV FUNCTIONS =====

/**
 * Salva dados do usu?rio no Vercel KV (Redis)
 */
export async function saveUserTracking(data: Omit<UserTrackingData, 'createdAt' | 'updatedAt'>): Promise<boolean> {
  try {
    // Tentar usar Vercel KV se dispon?vel
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      const { kv } = await import('@vercel/kv');
      
      const now = Date.now();
      const trackingData: UserTrackingData = {
        ...data,
        createdAt: now,
        updatedAt: now
      };
      
      // Salvar por email (chave principal)
      await kv.set(`user:email:${data.email.toLowerCase()}`, trackingData, { ex: 90 * 24 * 60 * 60 });
      
      // Salvar por telefone tamb?m (para busca alternativa)
      if (data.phone) {
        const phoneNormalized = normalizePhoneUtil(data.phone);
        await kv.set(`user:phone:${phoneNormalized}`, trackingData, { ex: 90 * 24 * 60 * 60 });
      }
      
      
      
      return true;
    }
    
    // Fallback: Sem KV dispon?vel (desenvolvimento local)
    
    return false;
    
  } catch (error) {
    
    return false;
  }
}

/**
 * Busca usu?rio por email OU telefone
 */
export async function getUserTracking(
  email: string, 
  phone?: string
): Promise<UserTrackingData | null> {
  try {
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      const { kv } = await import('@vercel/kv');
      
      // 1. Buscar por email (prioridade)
      let userData = await kv.get<UserTrackingData>(`user:email:${email.toLowerCase()}`);
      
      if (userData) {
        
        return userData;
      }
      
      // 2. Buscar por telefone (fallback)
      if (phone) {
        const phoneNormalized = normalizePhoneUtil(phone);
        userData = await kv.get<UserTrackingData>(`user:phone:${phoneNormalized}`);
        
        if (userData) {
          
          
          return userData;
        }
      }
      
      
      return null;
    }
    
    
    return null;
    
  } catch (error) {
    
    return null;
  }
}
