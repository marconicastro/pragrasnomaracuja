'use client';

import React, { useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, Download, ArrowRight } from 'lucide-react';
import { trackPageViewElite } from '@/lib/eliteMetaPixelTracking';

function ObrigadoContent() {
  const searchParams = useSearchParams();
  const pageViewSent = useRef(false);
  
  // Extrair dados da URL (enviados pelo Cakto via success_url)
  const orderId = searchParams.get('order_id') || searchParams.get('id') || searchParams.get('refId');
  
  
  useEffect(() => {
    // PageView uma única vez. Purchase é exclusivamente do servidor
    // (webhook Cakto -> sGTM); disparar também no browser duplicava a venda.
    if (pageViewSent.current) return;
    pageViewSent.current = true;
    // Recupera dados do formulário nas chaves reais de persistência
    // (zc_user_data_v2 / zc_user_data) apenas para conferência local.
    try {
      const stored = localStorage.getItem('zc_user_data_v2') || localStorage.getItem('zc_user_data');
      if (stored) JSON.parse(stored);
    } catch { /* sem dados locais: webhook garante o Purchase */ }
    trackPageViewElite({ page_name: 'Obrigado - Purchase Success', page_category: 'conversion' });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
        {/* Ícone de Sucesso */}
        <div className="mb-6 flex justify-center">
          <div className="rounded-full bg-green-100 p-4">
            <CheckCircle className="w-16 h-16 text-green-600" />
          </div>
        </div>
        
        {/* Título */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          🎉 Parabéns! Sua compra foi confirmada!
        </h1>
        
        {/* Subtítulo */}
        <p className="text-lg text-gray-600 mb-8">
          Obrigado pela sua confiança. Seu acesso ao guia fica na área de membros da Cakto (Cakto Members), com o e-mail usado na compra.
        </p>
        
        {/* Informações do Pedido */}
        {orderId && (
          <div className="bg-gray-50 rounded-lg p-6 mb-8">
            <p className="text-sm text-gray-600 mb-2">Número do pedido:</p>
            <p className="text-xl font-semibold text-gray-900">{orderId}</p>
          </div>
        )}
        
        {/* Próximos Passos */}
        <div className="space-y-4">
          <div className="flex items-start gap-3 text-left">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-gray-900">Entre na área de membros</p>
              <p className="text-sm text-gray-600">
                'Use o e-mail informado na compra'
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 text-left">
            <Download className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-gray-900">Acesso ao produto</p>
              <p className="text-sm text-gray-600">
                O Guia Premium Trips no Maracujá (PDF, 36 páginas) está disponível para leitura e download na área de membros da Cakto. Se não encontrar, fale com o suporte no WhatsApp comercial final 3772.
              </p>
            </div>
          </div>
        </div>
        
        {/* Status do Tracking (Debug) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-8 p-4 bg-blue-50 rounded-lg text-left text-xs text-blue-800">
            <p className="font-semibold mb-2">🔍 Debug - Status do Tracking:</p>
            <ul className="space-y-1">
              <li>✅ PageView: Enviado</li>
              <li>Purchase: enviado pelo servidor (webhook)</li>
              <li>📊 EMQ medido em 27/12/2026: Purchase 6,9/10 (meta 9+)</li>
              <li>🔄 Deduplicação: Automática (event_id único)</li>
            </ul>
          </div>
        )}
        
        {/* Botão de Ação */}
        <div className="mt-8">
          <a
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
          >
            Voltar ao início
            <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </div>
    </div>
  );
}

export default function ObrigadoPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
          <div className="animate-pulse">
            <div className="h-16 w-16 bg-green-100 rounded-full mx-auto mb-6"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
          </div>
        </div>
      </div>
    }>
      <ObrigadoContent />
    </Suspense>
  );
}

