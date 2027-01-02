import { NextRequest, NextResponse } from 'next/server';
import { 
  validateCaktoWebhook,
  getUserDataFromKVOrPrisma,
  sendPurchaseToGTM,
  type CaktoWebhookPayload 
} from '@/lib/offlineConversions';
import { 
  normalizeEmail, 
  splitNormalizedName,
  normalizePhone
} from '@/lib/utils/metaDataNormalizer';

/**
 * 📨 Webhook Cakto - Offline Conversions (Purchase)
 * 
 * Recebe notifica📨es de compras aprovadas do checkout Cakto
 * e envia Purchase para Meta via Stape CAPI com fbp/fbc persistidos.
 * 
 * Endpoint: POST /api/webhook-cakto
 * 
 * Eventos processados:
 * - purchase_approved (status: paid) ? Purchase enviado para Meta
 * 
 * Outros eventos s?o recebidos mas ignorados.
 */

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // 1. Verificar se h? body
    const text = await request.text();
    
    if (!text || text.trim() === '') {
      
      return NextResponse.json(
        { error: 'Empty payload' },
        { status: 400 }
      );
    }
    
    // 2. Parse do payload
    let payload: CaktoWebhookPayload;
    try {
      payload = JSON.parse(text);
    } catch (parseError) {
      
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }
    
    
    
    // 2. Validar secret
    const expectedSecret = process.env.CAKTO_WEBHOOK_SECRET;
    
    if (!expectedSecret) {
      
      return NextResponse.json(
        { error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }
    
    const isValid = validateCaktoWebhook(payload, expectedSecret);
    
    if (!isValid) {
      
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 401 }
      );
    }
    
    // 3. Processar webhook (inline - sem Prisma)
    // Validar evento
    if (payload.event !== 'purchase_approved' || payload.data.status !== 'paid') {
      return NextResponse.json({
        success: true,
        message: `Evento ${payload.event} ignorado`
      });
    }
    
    // ⚠️ NORMALIZAÇÃO CRÍTICA: Normalizar dados do webhook para padrão Facebook
    // Garante que todos os dados sigam o padrão do Facebook antes de usar
    const originalData = {
      email: payload.data.customer.email,
      name: payload.data.customer.name,
      phone: payload.data.customer.phone
    };
    
    // Normalizar email (lowercase + trim)
    const normalizedEmail = normalizeEmail(payload.data.customer.email);
    
    // Normalizar nome e extrair first/last name (title case)
    const { firstName, lastName } = splitNormalizedName(payload.data.customer.name);
    
    // Normalizar telefone (apenas dígitos + código país)
    // Venda de fora do Brasil (em dólar): o telefone já vem com o DDI do país, não recebe 55.
    const moeda = payload.data.currency || 'BRL';
    const normalizedPhone = moeda === 'BRL' ? normalizePhone(payload.data.customer.phone) : (payload.data.customer.phone || '').replace(/\D/g, '');
    
    
    // Buscar user data (KV + Prisma fallback) - usar email NORMALIZADO!
    const userData = await getUserDataFromKVOrPrisma(
      normalizedEmail,  // ✅ Email normalizado (lowercase)
      normalizedPhone    // ✅ Telefone normalizado
    );
    
    // Preparar purchaseData com dados NORMALIZADOS
    const purchaseData = {
      orderId: payload.data.refId,
      email: normalizedEmail,  // ✅ Email normalizado (lowercase)
      firstName,               // ✅ Nome normalizado (title case)
      lastName: lastName || undefined,
      phone: normalizedPhone,  // ✅ Telefone normalizado
      value: payload.data.amount,
      currency: moeda,
      productId: payload.data.product?.short_id,
      productName: payload.data.product?.name,
      timestamp: payload.data.paidAt ? new Date(payload.data.paidAt).getTime() : Date.now()
    };
    
    // fbc/fbp: dado guardado no KV; se faltar, o que a Cakto devolver.
    // IP e user agent só do KV: os headers deste request são da Cakto, não do comprador.
    const enrichedUserData = {
      ...userData,
      fbc: userData?.fbc || payload.data.fbc || undefined,
      fbp: userData?.fbp || payload.data.fbp || undefined
    };
    
    // Enviar Purchase para GTM Server-Side (ao invés de Meta CAPI direto)
    const result = await sendPurchaseToGTM(purchaseData, enrichedUserData);
    
    // 4. Log de performance
    const duration = Date.now() - startTime;
    
    
    // 5. Retornar resposta
    // IMPORTANTE: Cakto interpreta QUALQUER resposta como entregue
    // Timeout: 10 segundos, 4 tentativas adicionais se falhar
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message,
        processedIn: `${duration}ms`
      }, { status: 200 });
    } else {
      // Falha no envio: 502 para a Cakto tentar de novo (não perder a conversão)
      return NextResponse.json({
        success: false,
        message: result.message,
        processedIn: `${duration}ms`
      }, { status: 502 });
    }
    
  } catch (error: any) {
    const duration = Date.now() - startTime;
    
    
    
    return NextResponse.json({
      success: false,
      error: 'Erro ao processar webhook',
      processedIn: `${duration}ms`
    }, { status: 500 });
  }
}

// GET: verificacao de saude, sem expor configuracao nem segredos
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    endpoint: '/api/webhook-cakto',
    message: 'Webhook Cakto endpoint is running',
    timestamp: new Date().toISOString()
  });
}
