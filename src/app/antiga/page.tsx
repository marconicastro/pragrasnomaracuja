'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import Image from 'next/image';
import { Barlow_Condensed } from 'next/font/google';
import { conteudo as c } from '@/content/pt-BR';
import PreCheckoutModal from '@/components/PreCheckoutModal';
import { isTrackingDisabled } from '@/lib/trackingGuard';
import { saveUserData, getPersistedUserData } from '@/lib/userDataPersistence';
import {
  trackViewContentElite as trackViewContentEliteRaw,
  trackScrollDepthElite as trackScrollDepthEliteRaw,
  trackCTAClickElite as trackCTAClickEliteRaw,
  trackAddToCartElite as trackAddToCartEliteRaw,
  trackLeadElite as trackLeadEliteRaw,
  trackInitiateCheckoutElite as trackInitiateCheckoutEliteRaw
} from '@/lib/eliteMetaPixelTracking';

const display = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700'] });

// Preview (Vercel Preview / NEXT_PUBLIC_DISABLE_TRACKING=1): nenhum evento é enviado.
// Produção (maracujazeropragas.com): comportamento inalterado.
const guard = (fn: any) => async (...args: any[]) =>
  isTrackingDisabled() ? { success: true, warnings: [] } : fn(...args);
const trackViewContentElite = guard(trackViewContentEliteRaw);
const trackScrollDepthElite = guard(trackScrollDepthEliteRaw);
const trackCTAClickElite = guard(trackCTAClickEliteRaw);
const trackAddToCartElite = guard(trackAddToCartEliteRaw);
const trackLeadElite = guard(trackLeadEliteRaw);
const trackInitiateCheckoutElite = guard(trackInitiateCheckoutEliteRaw);

export default function App() {
  // URL do checkout Cakto (variável de ambiente)
  const CHECKOUT_URL = process.env.NEXT_PUBLIC_CAKTO_CHECKOUT_URL || 'https://pay.cakto.com.br/hacr962_605077';
  
  // Estado para controlar o modal de pré-checkout
  const [isPreCheckoutModalOpen, setIsPreCheckoutModalOpen] = useState(false);

  // Estado para controlar eventos de scroll já disparados
  const [scrollEventsFired, setScrollEventsFired] = useState({
    '50': false,
    '75': false
  });

  // Estado para controle de ViewContent (EVITAR DUPLICIDADE)
  const [viewContentFired, setViewContentFired] = useState(false);
  const viewContentFiredRef = useRef(false); // Ref para evitar race condition

  // Estado para dados do usuário (agora com persistência)
  const [userData, setUserData] = useState<{
    email?: string;
    phone?: string;
    fullName?: string;
    city?: string;
    state?: string;
    cep?: string;
  }>({});

  // Remover estado de modo - não é mais necessário com server-side tracking

  // Inicializar dados persistidos ao montar o componente
  useEffect(() => {
    const persistedData = getPersistedUserData();
    if (persistedData) {
      setUserData({
        email: persistedData.email,
        phone: persistedData.phone,
        fullName: persistedData.fullName,
        city: persistedData.city,
        state: persistedData.state,
        cep: persistedData.cep
      });
      
    }
  }, []);

  // PageView será disparado via GTM Server-Side quando necessário
  // Não precisa disparar manualmente aqui

  // useEffect para rastreamento de scroll
  // CORRIGIDO: Usar ref + throttling para evitar múltiplas chamadas
  const scroll50FiredRef = useRef(false);
  const scroll75FiredRef = useRef(false);
  
  useEffect(() => {
    if (isTrackingDisabled()) return;
    let scrollTimeout: NodeJS.Timeout | null = null;
    
    const handleScroll = () => {
      // Throttle: processar apenas a cada 200ms
      if (scrollTimeout) return;
      
      scrollTimeout = setTimeout(() => {
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPosition = window.scrollY;
        const scrollPercentage = Math.round((scrollPosition / scrollHeight) * 100);

        // Disparar evento de 50% do scroll (apenas uma vez)
        if (scrollPercentage >= 50 && !scroll50FiredRef.current && !scrollEventsFired['50']) {
          scroll50FiredRef.current = true;
          setScrollEventsFired(prev => ({ ...prev, '50': true }));
          trackScrollDepthElite(50).catch(() => {});
        }

        // Disparar evento de 75% do scroll (apenas uma vez)
        if (scrollPercentage >= 75 && !scroll75FiredRef.current && !scrollEventsFired['75']) {
          scroll75FiredRef.current = true;
          setScrollEventsFired(prev => ({ ...prev, '75': true }));
          trackScrollDepthElite(75).catch(() => {});
        }
        
        scrollTimeout = null;
      }, 200); // Throttle de 200ms (aumentado para evitar múltiplas chamadas)
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, [scrollEventsFired]);

  // useEffect para ViewContent baseado em timing (EVITAR DUPLICIDADE)
  // CORRIGIDO: Usar useRef para evitar race condition entre múltiplos triggers
  useEffect(() => {
    if (isTrackingDisabled()) return;
    // IMPORTANTE: ViewContent deve sempre disparar após PageView
    // Aguardar um pouco após PageView para garantir ordem correta
    const initialDelay = setTimeout(() => {
      if (!viewContentFiredRef.current) {
        viewContentFiredRef.current = true;
        setViewContentFired(true);
        
        trackViewContentElite({
          trigger_type: 'page_load',
          time_on_page: 2
        })
        .then(() => {
          
        })
        .catch((error) => {
          
          viewContentFiredRef.current = false;
          setViewContentFired(false);
        });
      }
    }, 2000); // 2 segundos após PageView (garantir ordem)

    // Disparar ViewContent após 10 segundos na página (backup caso initialDelay não dispare)
    const viewContentTimer = setTimeout(() => {
      if (!viewContentFiredRef.current) {
        viewContentFiredRef.current = true;
        setViewContentFired(true);
        
        trackViewContentElite({
          trigger_type: 'timing',
          time_on_page: 10
        })
        .then(() => {
          
        })
        .catch((error) => {
          
          viewContentFiredRef.current = false;
          setViewContentFired(false);
        });
      }
    }, 10000); // 10 segundos (backup)

    // Disparar ViewContent ao atingir 20% de scroll
    let scrollTimeout: NodeJS.Timeout | null = null;
    const handleScrollForViewContent = () => {
      if (scrollTimeout || viewContentFiredRef.current) return;
      
      scrollTimeout = setTimeout(() => {
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPosition = window.scrollY;
        const scrollPercentage = Math.round((scrollPosition / scrollHeight) * 100);

        if (scrollPercentage >= 20 && !viewContentFiredRef.current) {
          viewContentFiredRef.current = true;
          setViewContentFired(true);
          
          trackViewContentElite({
            trigger_type: 'scroll',
            scroll_depth: 20
          })
          .then(() => {
            
            window.removeEventListener('scroll', handleScrollForViewContent);
          })
          .catch((error) => {
            
            viewContentFiredRef.current = false;
            setViewContentFired(false);
          });
        }
        
        scrollTimeout = null;
      }, 200); // Throttle de 200ms
    };

    window.addEventListener('scroll', handleScrollForViewContent, { passive: true });

    return () => {
      clearTimeout(initialDelay);
      clearTimeout(viewContentTimer);
      window.removeEventListener('scroll', handleScrollForViewContent);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, []); // Array vazio - executar apenas uma vez

  // Espacos "aguardando PDF" aparecem so no preview
  const [isPreview, setIsPreview] = useState(false);
  // Barra fixa some enquanto o topo ou a oferta estao na tela
  const [mostrarBarra, setMostrarBarra] = useState(false);

  useEffect(() => {
    setIsPreview(isTrackingDisabled());
    const visiveis = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
      setMostrarBarra(visiveis.size === 0);
    });
    ['topo', 'checkout'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  // Função para abrir o modal de pré-checkout
  const openPreCheckoutModal = (event: React.MouseEvent) => {
    event.preventDefault();
    setIsPreCheckoutModalOpen(true);
  };

  // Função para processar os dados do pré-checkout e redirecionar
  const handlePreCheckoutSubmit = async (formData) => {
    // Preview: nao salva nada e nao abre o checkout real
    if (isTrackingDisabled()) {
      setIsPreCheckoutModalOpen(false);
      window.alert('Preview: o checkout está desligado. Em produção, este botão abre a Cakto.');
      return;
    }

    
    
    // Processamento rápido dos dados essenciais
    const cleanFullName = formData.fullName
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/[^a-zA-ZÀ-ÿ\s'-]/g, '')
      .replace(/^-+|-+$/g, '')
      .replace(/^'+|'+$/g, '');
    
    // Formatação rápida do telefone
    const phoneClean = formData.phone.replace(/\D/g, '');
    
    // Salvar dados do formulário para match do webhook
    const userDataToSave = {
      email: formData.email,
      phone: phoneClean,
      fullName: cleanFullName,
      city: formData.city?.trim(),
      state: formData.state?.trim(),
      cep: formData.cep?.replace(/\D/g, '')
    };
    
    saveUserData(userDataToSave, true);
    
    // Atualizar estado local
    setUserData(userDataToSave);
    
    

    // Preparar dados do usuário para tracking ELITE
    // ✅ Usar função centralizada para garantir separação correta (sobrenome = todos os nomes restantes)
    const { splitNormalizedName } = await import('@/lib/utils/metaDataNormalizer');
    const { firstName, lastName } = splitNormalizedName(cleanFullName);
    
    const trackingUserData = {
      email: formData.email,
      phone: phoneClean,
      firstName,
      lastName,
      city: formData.city?.trim(),
      state: formData.state?.trim(),
      zip: formData.cep?.replace(/\D/g, '')
    };

    // Disparar evento Lead (ELITE - com advanced matching)
    // CRÍTICO: Lead deve ser enviado PRIMEIRO, antes de InitiateCheckout
    
    try {
      const leadResult = await trackLeadElite(trackingUserData);
      
      
      if (!leadResult.success) {
        
      }
    } catch (error) {
      
      // Continuar mesmo se Lead falhar (não bloquear fluxo)
    }

    // Salvar fbp/fbc + ATTRIBUTION + GEOLOCALIZAÇÃO no Vercel KV para Offline Conversions (Purchase via webhook)
    // fbc salvo no KV, reaproveitado na URL do checkout
    let fbcDoClique: string | undefined;
    try {
      const { getMetaCookies, getAttributionInsights, getAdvancedUserData } = await import('@/lib/advancedDataPersistence');
      const metaCookies = getMetaCookies();
      const attribution = getAttributionInsights();
      const existingUserData = getAdvancedUserData();
      
      // Obter UTMs (se disponíveis)
      const { getUTMAttribution } = await import('@/lib/utmTracking');
      const utmAttribution = getUTMAttribution();
      
      // IMPORTANTE: Buscar city/state/zip de MÚLTIPLAS fontes
      
      
      let geoData = {
        city: trackingUserData.city || existingUserData?.city,
        state: trackingUserData.state || existingUserData?.state,
        zip: trackingUserData.zip || existingUserData?.zip
      };
      
      // Se AINDA não tiver geolocalização, forçar busca da API IP AGORA
      if (!geoData.city || !geoData.state || !geoData.zip) {
        
        try {
          const { getCachedIPGeolocation } = await import('@/lib/coldEventsEnrichment');
          const ipGeo = await getCachedIPGeolocation();
          
          if (ipGeo) {
            geoData.city = geoData.city || ipGeo.city;
            geoData.state = geoData.state || ipGeo.state;
            geoData.zip = geoData.zip || ipGeo.zip;
            
          } else {
            
          }
        } catch (error) {
          
        }
      }
      
      
      
      
      // ✅ CRÍTICO: Verificar se há fbclid na URL (clique recente)
      // Se houver, criar novo fbc baseado no fbclid atual (ao invés de usar cookie antigo)
      let fbcToUse = metaCookies.fbc;
      const urlParams = new URLSearchParams(window.location.search);
      const fbclidFromUrl = urlParams.get('fbclid');
      
      if (fbclidFromUrl && fbclidFromUrl.length >= 20) {
        // ✅ Criar novo fbc baseado no fbclid da URL (clique atual)
        // Formato: fb.1.{timestamp}.{fbclid}
        const timestamp = Date.now(); // Meta espera milissegundos no fbc
        fbcToUse = `fb.1.${timestamp}.${fbclidFromUrl}`;
        
      } else if (metaCookies.fbc) {
        
      }
      
      fbcDoClique = fbcToUse;
      
      // 🔍 DEBUG: Log do fbc antes de enviar
      
      
      if (!isTrackingDisabled()) await fetch('/api/save-tracking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          fbp: metaCookies.fbp,
          fbc: fbcToUse || undefined, // ✅ Usar fbc criado ou do cookie
          firstName: trackingUserData.firstName,
          lastName: trackingUserData.lastName,
          phone: trackingUserData.phone,
          city: geoData.city,        // ← Da API IP!
          state: geoData.state,      // ← Da API IP!
          zip: geoData.zip,          // ← Da API IP!
          // Attribution data
          attributionJourney: attribution ? JSON.stringify(attribution) : undefined,
          firstTouchSource: attribution?.firstTouch.source,
          firstTouchMedium: attribution?.firstTouch.medium,
          lastTouchSource: attribution?.lastTouch.source,
          lastTouchMedium: attribution?.lastTouch.medium,
          touchpointCount: attribution?.touchpointCount,
          timeToConvert: attribution?.timeToConvert,
          hasPaidClick: attribution?.hasPaidClick,
          // UTM data (NOVO!)
          utmFirstSource: utmAttribution?.firstTouch.utm_source,
          utmFirstMedium: utmAttribution?.firstTouch.utm_medium,
          utmFirstCampaign: utmAttribution?.firstTouch.utm_campaign,
          utmLastSource: utmAttribution?.lastTouch.utm_source,
          utmLastMedium: utmAttribution?.lastTouch.utm_medium,
          utmLastCampaign: utmAttribution?.lastTouch.utm_campaign,
          utmTouchCount: utmAttribution?.touchCount,
          utmChannels: utmAttribution?.channels.join(','),
          // Click IDs (CRÍTICO para atribuição!)
          fbclid: utmAttribution?.lastTouch.fbclid || utmAttribution?.firstTouch.fbclid,
          gclid: utmAttribution?.lastTouch.gclid || utmAttribution?.firstTouch.gclid,
          // Facebook Native Parameters (dados ricos)
          fb_campaign_id: utmAttribution?.lastTouch.fb_campaign_id,
          fb_campaign_name: utmAttribution?.lastTouch.fb_campaign_name,
          fb_adset_id: utmAttribution?.lastTouch.fb_adset_id,
          fb_adset_name: utmAttribution?.lastTouch.fb_adset_name,
          fb_ad_id: utmAttribution?.lastTouch.fb_ad_id,
          fb_ad_name: utmAttribution?.lastTouch.fb_ad_name,
          fb_placement: utmAttribution?.lastTouch.fb_placement,
          // External ID (session) - +0.22% conversões
          external_id: existingUserData?.sessionId || existingUserData?.external_id,
          // User Agent - +1.68% conversões! (CRÍTICO)
          client_user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined
        })
      });
      
      
    } catch (error) {
      
    }

    // CRÍTICO: Aguardar delay mínimo (2s) após Lead para garantir que dados foram processados
    // Conforme padrão Facebook/Stape CAPIG: InitiateCheckout sempre após Lead com delay
    
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Disparar evento InitiateCheckout (ELITE)
    // CRÍTICO: InitiateCheckout SEMPRE após Lead (já tem delay na fila, mas garantimos aqui também)
    
    try {
      const checkoutResult = await trackInitiateCheckoutElite(trackingUserData);
      
      
      if (!checkoutResult.success) {
        
      }
    } catch (error) {
      
      // Continuar mesmo se InitiateCheckout falhar (não bloquear redirecionamento)
    }

    // ===== MONTAR URL COM DADOS PARA PRÉ-PREENCHER CHECKOUT =====
    // Padrão de mercado: Hotmart, Eduzz, Monetizze, Braip, Kiwify (100% fazem assim)
    // Conversão: 70-85% (vs 25-35% sem pré-preenchimento)
    
    const checkoutUrl = new URL(CHECKOUT_URL);
    
    // Dados pessoais NÃO vão na URL do checkout (privacidade/LGPD):
    // o comprador confirma nome/e-mail/telefone na Cakto; o match do
    // webhook usa o formulário salvo no KV com o mesmo e-mail/telefone.

    // ===== 3. META TRACKING (crítico para attribution) =====
    const { getMetaCookies } = await import('@/lib/advancedDataPersistence');
    const metaCookies = getMetaCookies();
    if (metaCookies.fbp) checkoutUrl.searchParams.set('fbp', metaCookies.fbp);
    const fbcCheckout = fbcDoClique || metaCookies.fbc;
    if (fbcCheckout) checkoutUrl.searchParams.set('fbc', fbcCheckout);
    
    // ===== 4. UTMs (preservar atribuição de ads) =====
    const { getUTMAttribution } = await import('@/lib/utmTracking');
    const utms = getUTMAttribution();
    
    if (utms) {
      // UTMs padrão
      if (utms.lastTouch.utm_source) checkoutUrl.searchParams.set('utm_source', utms.lastTouch.utm_source);
      if (utms.lastTouch.utm_medium) checkoutUrl.searchParams.set('utm_medium', utms.lastTouch.utm_medium);
      if (utms.lastTouch.utm_campaign) checkoutUrl.searchParams.set('utm_campaign', utms.lastTouch.utm_campaign);
      if (utms.lastTouch.utm_content) checkoutUrl.searchParams.set('utm_content', utms.lastTouch.utm_content);
      if (utms.lastTouch.utm_term) checkoutUrl.searchParams.set('utm_term', utms.lastTouch.utm_term);
      if (utms.lastTouch.utm_id) checkoutUrl.searchParams.set('utm_id', utms.lastTouch.utm_id);
      
      // Click IDs
      if (utms.lastTouch.fbclid) checkoutUrl.searchParams.set('fbclid', utms.lastTouch.fbclid);
      if (utms.lastTouch.gclid) checkoutUrl.searchParams.set('gclid', utms.lastTouch.gclid);
      
      // Facebook Native Parameters (dados ricos)
      if (utms.lastTouch.fb_campaign_id) checkoutUrl.searchParams.set('fb_campaign_id', utms.lastTouch.fb_campaign_id);
      if (utms.lastTouch.fb_campaign_name) checkoutUrl.searchParams.set('fb_campaign_name', utms.lastTouch.fb_campaign_name);
      if (utms.lastTouch.fb_adset_id) checkoutUrl.searchParams.set('fb_adset_id', utms.lastTouch.fb_adset_id);
      if (utms.lastTouch.fb_adset_name) checkoutUrl.searchParams.set('fb_adset_name', utms.lastTouch.fb_adset_name);
      if (utms.lastTouch.fb_ad_id) checkoutUrl.searchParams.set('fb_ad_id', utms.lastTouch.fb_ad_id);
      if (utms.lastTouch.fb_ad_name) checkoutUrl.searchParams.set('fb_ad_name', utms.lastTouch.fb_ad_name);
      if (utms.lastTouch.fb_placement) checkoutUrl.searchParams.set('fb_placement', utms.lastTouch.fb_placement);
    }
    
    // ===== 5. UX FLOW (redirecionar após pagamento) =====
    checkoutUrl.searchParams.set('success_url', 'https://www.maracujazeropragas.com/obrigado');
    
    const finalUrlString = checkoutUrl.toString();
    
    
    
    // ✅ PADRÃO MERCADO: 500ms (Hotmart/Eduzz)
    // Garante que Lead + InitiateCheckout completem 100%
    // InitiateCheckout é o ÚLTIMO evento (precisa mais tempo!)
    // 500ms é IMPERCEPTÍVEL mas garante tracking perfeito!
    await new Promise(resolve => setTimeout(resolve, 500));
    
    
    
    // Fechar modal e redirecionar
    setIsPreCheckoutModalOpen(false);
    window.location.href = finalUrlString;
  };

  const scrollToCheckout = async () => {
    // Disparar evento específico de CTA
    await trackCTAClickElite('Quero Economizar', {
      cta_type: 'main_checkout_scroll',
      action: 'scroll_to_checkout'
    });
    
    document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Função principal de checkout (REDIRECIONAMENTO)
  const handleCheckoutRedirect = async (event: React.MouseEvent) => {
    event.preventDefault();
    
    
    
    // Disparar AddToCart para botão "COMPRAR AGORA"
    try {
      const result = await trackAddToCartElite('COMPRAR AGORA', {
        cta_type: 'final_checkout_modal',
        action: 'open_modal'
      });
      
      
      
      if (!result.success) {
        
      }
    } catch (error) {
      
    }
    
    // Redirecionar para o novo fluxo com modal
    openPreCheckoutModal(event);
  };

  const botao = 'min-h-14 rounded-lg bg-[#f3c11b] hover:bg-[#ffd23f] text-[#173b28] font-black text-lg px-8 py-4 cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#4b2472]';
  const titulo = display.className + ' text-4xl sm:text-5xl font-bold leading-[1.02] text-balance';
  const coluna = 'max-w-3xl mx-auto';

  const erros = [
    { t: 'Só ataca quando vê o adulto', d: 'Aplica, a praga some por uns dias e depois volta, porque as outras fases ficaram na lavoura.' },
    { t: 'Ignora ovos, ninfas e pupas', d: 'Sem considerar o ciclo inteiro, uma nova geração aparece e o problema recomeça.' },
    { t: 'Copia a receita do vizinho', d: 'Cada lavoura tem pressão de praga, clima e manejo diferentes. O que serviu lá pode não servir aqui.' },
    { t: 'Compra sem critério na revenda', d: 'Produto caro não resolve se a decisão não nasce do monitoramento da sua própria área.' },
  ];

  return (
    <div className="min-h-screen bg-white text-[#17211b] pb-24 sm:pb-0">
      <header id="topo" className="bg-[#fff7e6] border-b-4 border-[#f3c11b]">
        <div className={'px-5 py-10 sm:py-14 text-center ' + coluna}>
          <p className="font-bold text-[#2f6b3c] mb-3">Para quem produz maracujá</p>
          <h1 className={display.className + ' text-5xl sm:text-7xl font-bold leading-[0.95] mb-4'}>
            <span className="text-red-600">PARE DE JOGAR</span><br />
            DINHEIRO FORA<br />
            <span className="text-[#2f6b3c]">COM O TRIPS</span>
          </h1>
          <p className="text-lg sm:text-xl mb-6">Ponteira travada e fruto manchado? Um guia prático para reconhecer a praga, entender o ciclo dela e parar de aplicar no escuro.</p>
          <Image src="/travamento-ponteiras.jpg" alt="Mão segurando uma ponteira de maracujazeiro com folhas pequenas e enroladas" width={900} height={560} priority sizes="(max-width: 768px) 100vw, 768px" className="w-full h-auto rounded-xl mb-6" />
          <button type="button" onClick={scrollToCheckout} className={botao + ' w-full sm:w-auto'}>{c.topo.botao}</button>
          <p className="text-sm mt-3">Guia em PDF, 36 páginas, edição dez/2026. Acesso pela área de membros da Cakto.</p>
        </div>
      </header>

      <main>
        <section className="px-5 py-10 sm:py-14">
          <div className={coluna}>
            <h2 className={titulo + ' text-red-600 text-center mb-8'}>Você está cometendo estes erros caros?</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {erros.map((e) => (
                <div key={e.t} className="border-2 border-red-200 bg-red-50 rounded-xl p-5">
                  <h3 className="font-black text-lg mb-2"><X aria-hidden="true" className="inline w-5 h-5 text-red-600 mr-1" />{e.t}</h3>
                  <p>{e.d}</p>
                </div>
              ))}
            </div>
            <div className="bg-[#173b28] text-white rounded-xl p-6 mt-8 text-center">
              <p className="text-lg font-semibold">Resultado: gasto com calda, ponteira travada e fruto marcado perdendo valor na venda.</p>
            </div>
          </div>
        </section>

        <section className="bg-[#f2f4ef] px-5 py-10 sm:py-14">
          <div className={coluna}>
            <h2 className={titulo + ' text-center mb-4'}>A saída é método, não receita pronta</h2>
            <p className="text-center text-lg mb-8">{c.ciclo.intro}</p>
            <ol className="grid gap-4 sm:grid-cols-2">
              {c.ciclo.fases.map((f, i) => (
                <li key={f.nome} className="bg-white rounded-xl border border-[#cfd5cb] p-5">
                  <strong className={display.className + ' block text-3xl font-bold text-[#2f6b3c]'}>{i + 1}. {f.nome}</strong>
                  {f.texto}
                </li>
              ))}
            </ol>
            <figure className="mt-8">
              <Image src="/frutos-manchados.jpg" alt={c.sinais.fruto.alt} width={900} height={415} sizes="(max-width: 768px) 100vw, 768px" className="w-full h-auto rounded-xl" />
              <figcaption className="pt-3"><strong className="block text-lg">{c.sinais.fruto.titulo}</strong>{c.sinais.fruto.texto}</figcaption>
            </figure>
            <h3 className={display.className + ' text-3xl font-bold mt-8 mb-2'}>{c.sinais.dica.titulo}</h3>
            <p>{c.sinais.dica.texto}</p>
            <div className="border-l-8 border-[#4b2472] bg-[#f4f0f8] rounded-r-lg p-5 mt-8">
              <h3 className={display.className + ' text-3xl font-bold mb-2'}>{c.virose.titulo}</h3>
              <p>{c.virose.texto}</p>
            </div>
          </div>
        </section>

        <section className="px-5 py-10 sm:py-14">
          <div className={coluna}>
            <h2 className={titulo + ' mb-6'}>{c.guia.titulo}</h2>
            <ul className="space-y-4">
              {c.guia.itens.map((item) => (
                <li key={item.titulo} className="flex gap-2 border-b border-[#cfd5cb] pb-4">
                  <Check aria-hidden="true" className="w-6 h-6 mt-0.5 shrink-0 text-[#2f6b3c]" />
                  <span><strong className="block text-lg">{item.titulo}</strong>{item.texto}</span>
                </li>
              ))}
            </ul>
            <h2 className={display.className + ' text-3xl font-bold mt-10 mb-2'}>{c.autor.titulo}</h2>
            <p className="text-lg">{c.autor.texto}</p>
          </div>
        </section>

        <section id="checkout" className="bg-[#173b28] px-4 py-8 sm:px-5 sm:py-14 scroll-mt-3">
          <div className="max-w-md mx-auto bg-white rounded-xl p-5 sm:p-6 text-center">
            <Image src={c.oferta.capa} alt={'Capa do ' + c.oferta.titulo} width={260} height={368} className="mx-auto mb-4 w-32 sm:w-52 h-auto rounded-md border" />
            <h2 className={display.className + ' text-3xl sm:text-4xl font-bold leading-none text-balance mb-4'}>{c.oferta.titulo}</h2>
            <ul className="text-left space-y-2 mb-5">
              {c.guia.itens.map((item) => (
                <li key={item.titulo} className="flex gap-2"><Check aria-hidden="true" className="w-5 h-5 mt-0.5 shrink-0 text-[#2f6b3c]" />{item.titulo}</li>
              ))}
            </ul>
            <p className={display.className + ' text-6xl font-bold mb-4'}>{c.oferta.preco}</p>
            <button type="button" id="botao-compra-antiga" onClick={handleCheckoutRedirect} className={botao + ' w-full text-xl'}>{c.oferta.botao}</button>
            <p className="text-sm mt-3">{c.oferta.garantia}</p>
          </div>
        </section>

        <section className="px-5 py-10 sm:py-14">
          <div className={coluna}>
            <h2 className={titulo + ' mb-4'}>{c.faq.titulo}</h2>
            {c.faq.itens.map((q) => (
              <details key={q.p} className="border-b border-[#d9ddd6]">
                <summary className="font-semibold text-lg cursor-pointer py-4">{q.p}</summary>
                <p className="pb-4">{q.r}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="px-5 py-8 text-center text-sm border-t border-[#d9ddd6]">
        <p className="max-w-2xl mx-auto mb-4">{c.aviso}</p>
        <p className="mb-2">Contato: {c.contato}</p>
        <a href="/privacidade" className="inline-block py-3 underline">Política de Privacidade</a>
        <a href="/termos" className="inline-block py-3 px-3 underline">Termos de Uso</a>
      </footer>

      {mostrarBarra && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#d9ddd6] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
          <button type="button" onClick={scrollToCheckout} className={botao + ' w-full'}>{c.topo.botao}</button>
        </div>
      )}

      <PreCheckoutModal
        isOpen={isPreCheckoutModalOpen}
        onClose={() => setIsPreCheckoutModalOpen(false)}
        onSubmit={handlePreCheckoutSubmit}
      />
    </div>
  );
}
