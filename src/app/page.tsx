'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import Image from 'next/image';
import { Barlow_Condensed } from 'next/font/google';
import { conteudo as c } from '@/content/pt-BR';
import PreCheckoutModal from '@/components/PreCheckoutModal';
import { isTrackingDisabled } from '@/lib/trackingGuard';
import OptimizedImage from '@/components/OptimizedImage';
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
      console.log('🎯 Dados persistidos carregados no estado do componente');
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
          trackScrollDepthElite(50).catch(console.error);
        }

        // Disparar evento de 75% do scroll (apenas uma vez)
        if (scrollPercentage >= 75 && !scroll75FiredRef.current && !scrollEventsFired['75']) {
          scroll75FiredRef.current = true;
          setScrollEventsFired(prev => ({ ...prev, '75': true }));
          trackScrollDepthElite(75).catch(console.error);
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
          console.log('🎯 ViewContent disparado por page_load (2s após PageView)');
        })
        .catch((error) => {
          console.error('❌ Erro ao disparar ViewContent:', error);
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
          console.log('🎯 ViewContent disparado por timing (10s)');
        })
        .catch((error) => {
          console.error('❌ Erro ao disparar ViewContent:', error);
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
            console.log('🎯 ViewContent disparado por scroll (20%)');
            window.removeEventListener('scroll', handleScrollForViewContent);
          })
          .catch((error) => {
            console.error('❌ Erro ao disparar ViewContent:', error);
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

    console.log('🚀 Dados recebidos do formulário:', formData);
    
    // Processamento rápido dos dados essenciais
    const cleanFullName = formData.fullName
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/[^a-zA-ZÀ-ÿ\s'-]/g, '')
      .replace(/^-+|-+$/g, '')
      .replace(/^'+|'+$/g, '');
    
    // Formatação rápida do telefone
    const phoneClean = formData.phone.replace(/\D/g, '');
    
    // Salvar dados PERSISTENTEMENTE (com consentimento implícito ao preencher formulário)
    const userDataToSave = {
      email: formData.email,
      phone: phoneClean,
      fullName: cleanFullName,
      city: formData.city?.trim(),
      state: formData.state?.trim(),
      cep: formData.cep?.replace(/\D/g, '')
    };
    
    saveUserData(userDataToSave, true); // Consentimento verdadeiro ao preencher formulário
    
    // Atualizar estado local
    setUserData(userDataToSave);
    
    console.log('💾 Dados salvos persistentemente:', userDataToSave);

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
    console.log('📤 Enviando Lead (primeiro evento crítico)...');
    try {
      const leadResult = await trackLeadElite(trackingUserData);
      console.log('✅ Lead enviado com sucesso:', leadResult);
      
      if (!leadResult.success) {
        console.warn('⚠️ Lead não foi enviado com sucesso:', leadResult.warnings);
      }
    } catch (error) {
      console.error('❌ Erro ao disparar Lead:', error);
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
      console.log('🔍 DEBUG - Fontes de geolocalização:', {
        fromTracking: { city: trackingUserData.city, state: trackingUserData.state, zip: trackingUserData.zip },
        fromLocalStorage: { city: existingUserData?.city, state: existingUserData?.state, zip: existingUserData?.zip }
      });
      
      let geoData = {
        city: trackingUserData.city || existingUserData?.city,
        state: trackingUserData.state || existingUserData?.state,
        zip: trackingUserData.zip || existingUserData?.zip
      };
      
      // Se AINDA não tiver geolocalização, forçar busca da API IP AGORA
      if (!geoData.city || !geoData.state || !geoData.zip) {
        console.warn('⚠️ Geolocalização vazia! Forçando busca via API IP...');
        try {
          const { getCachedIPGeolocation } = await import('@/lib/coldEventsEnrichment');
          const ipGeo = await getCachedIPGeolocation();
          
          if (ipGeo) {
            geoData.city = geoData.city || ipGeo.city;
            geoData.state = geoData.state || ipGeo.state;
            geoData.zip = geoData.zip || ipGeo.zip;
            console.log('✅ Geolocalização capturada via API IP (fallback):', ipGeo);
          } else {
            console.error('❌ API IP retornou null! Sem geolocalização disponível!');
          }
        } catch (error) {
          console.error('❌ ERRO ao buscar API IP:', error);
        }
      }
      
      console.log('📍 Geolocalização FINAL que será salva no KV:', geoData);
      console.log('⚠️ CRÍTICO: Se ainda estiver undefined, DQS será 92 (ao invés de 98)!');
      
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
        console.log('✅ Novo fbc criado a partir do fbclid da URL (clique atual):', {
          fbclid: fbclidFromUrl.substring(0, 20) + '...',
          fbc: fbcToUse.substring(0, 50) + '...',
          timestamp
        });
      } else if (metaCookies.fbc) {
        console.log('ℹ️ Usando fbc do cookie (sem fbclid na URL):', {
          fbc: metaCookies.fbc.substring(0, 50) + '...'
        });
      }
      
      fbcDoClique = fbcToUse;
      
      // 🔍 DEBUG: Log do fbc antes de enviar
      console.log('🔍 DEBUG fbc antes de enviar para save-tracking:', {
        hasFbc: !!fbcToUse,
        fbcLength: fbcToUse?.length || 0,
        fbcPreview: fbcToUse ? fbcToUse.substring(0, 50) + '...' : 'null',
        hasFbclidInUrl: !!fbclidFromUrl,
        email: formData.email
      });
      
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
      
      console.log('✅ fbp/fbc + ATTRIBUTION salvos no Vercel KV para atribuição de Purchase');
    } catch (error) {
      console.error('⚠️ Erro ao salvar tracking (não bloqueia fluxo):', error);
    }

    // CRÍTICO: Aguardar delay mínimo (2s) após Lead para garantir que dados foram processados
    // Conforme padrão Facebook/Stape CAPIG: InitiateCheckout sempre após Lead com delay
    console.log('⏱️ Aguardando 2s após Lead antes de enviar InitiateCheckout...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Disparar evento InitiateCheckout (ELITE)
    // CRÍTICO: InitiateCheckout SEMPRE após Lead (já tem delay na fila, mas garantimos aqui também)
    console.log('📤 Enviando InitiateCheckout (após Lead)...');
    try {
      const checkoutResult = await trackInitiateCheckoutElite(trackingUserData);
      console.log('✅ InitiateCheckout enviado com sucesso:', checkoutResult);
      
      if (!checkoutResult.success) {
        console.warn('⚠️ InitiateCheckout não foi enviado com sucesso:', checkoutResult.warnings);
      }
    } catch (error) {
      console.error('❌ Erro ao disparar InitiateCheckout:', error);
      // Continuar mesmo se InitiateCheckout falhar (não bloquear redirecionamento)
    }

    // ===== MONTAR URL COM DADOS PARA PRÉ-PREENCHER CHECKOUT =====
    // Padrão de mercado: Hotmart, Eduzz, Monetizze, Braip, Kiwify (100% fazem assim)
    // Conversão: 70-85% (vs 25-35% sem pré-preenchimento)
    
    const checkoutUrl = new URL(CHECKOUT_URL);
    
    // ===== 1. DADOS PESSOAIS (100% do mercado passa) =====
    checkoutUrl.searchParams.set('name', cleanFullName);
    checkoutUrl.searchParams.set('email', formData.email);
    
    // TELEFONE: Adicionar DDI +55 (Brasil) para Cakto reconhecer corretamente
    const phoneWithDDI = phoneClean.startsWith('55') ? phoneClean : `55${phoneClean}`;
    checkoutUrl.searchParams.set('phone', phoneWithDDI);
    
    // ===== 2. GEOLOCALIZAÇÃO (100% do mercado passa) =====
    // Busca de MÚLTIPLAS fontes (prioridade):
    // 1. localStorage (se já capturou antes)
    // 2. API IP (se não tiver no localStorage)
    
    const { getAdvancedUserData } = await import('@/lib/advancedDataPersistence');
    const existingData = getAdvancedUserData();
    
    // Tentar obter geolocalização (localStorage ou API IP)
    let geoData = {
      city: existingData?.city || trackingUserData.city,
      state: existingData?.state || trackingUserData.state,
      zip: existingData?.zip || trackingUserData.zip
    };
    
    // Se NÃO tiver dados, tentar buscar da API IP agora
    console.log('📍 Geolocalização antes da API IP:', {
      hasCity: !!geoData.city,
      hasState: !!geoData.state,
      hasZip: !!geoData.zip,
      city: geoData.city,
      state: geoData.state,
      zip: geoData.zip
    });
    
    if (!geoData.city || !geoData.state || !geoData.zip) {
      console.log('🔍 Tentando buscar geolocalização via API IP...');
      try {
        const { getCachedIPGeolocation } = await import('@/lib/coldEventsEnrichment');
        const ipGeo = await getCachedIPGeolocation();
        
        console.log('🌍 API IP retornou:', ipGeo);
        
        if (ipGeo) {
          geoData.city = geoData.city || ipGeo.city;
          geoData.state = geoData.state || ipGeo.state;
          geoData.zip = geoData.zip || ipGeo.zip;
          
          console.log('✅ Geolocalização final após merge:', geoData);
        } else {
          console.warn('⚠️ API IP retornou null (sem dados)');
        }
      } catch (error) {
        console.error('❌ ERRO ao buscar geolocalização via API IP:', error);
      }
    } else {
      console.log('✅ Já tem geolocalização completa (localStorage)');
    }
    
    // Adicionar à URL (se tiver)
    console.log('🔗 Adicionando à URL:', {
      zip: geoData.zip ? geoData.zip.replace(/\D/g, '') : 'NÃO TEM',
      city: geoData.city || 'NÃO TEM',
      state: geoData.state ? geoData.state.toUpperCase() : 'NÃO TEM'
    });
    
    if (geoData.zip) {
      const cleanZip = geoData.zip.replace(/\D/g, '');
      
      // Formato com hífen (padrão brasileiro: 12345-678)
      const formattedZip = cleanZip.length === 8 
        ? `${cleanZip.substring(0, 5)}-${cleanZip.substring(5)}` 
        : cleanZip;
      
      // Adicionar CEP em TODOS os formatos possíveis
      // SEM HÍFEN (12345678):
      checkoutUrl.searchParams.set('zip', cleanZip);
      checkoutUrl.searchParams.set('zipcode', cleanZip);
      checkoutUrl.searchParams.set('postal_code', cleanZip);
      checkoutUrl.searchParams.set('cep', cleanZip);
      checkoutUrl.searchParams.set('address_zip_code', cleanZip);
      checkoutUrl.searchParams.set('address[zip_code]', cleanZip);
      checkoutUrl.searchParams.set('customer[address][zip]', cleanZip);
      
      // COM HÍFEN (12345-678):
      checkoutUrl.searchParams.set('zip_formatted', formattedZip);
      checkoutUrl.searchParams.set('cep_formatted', formattedZip);
      
      console.log('✅ CEP adicionado em 9 formatos (com e sem hífen):', {
        semHifen: cleanZip,
        comHifen: formattedZip
      });
    } else {
      console.warn('⚠️ CEP não adicionado (vazio)');
    }
    
    if (geoData.city) {
      // Adicionar cidade em múltiplos formatos
      checkoutUrl.searchParams.set('city', geoData.city);
      checkoutUrl.searchParams.set('address_city', geoData.city);
      checkoutUrl.searchParams.set('address[city]', geoData.city);
      checkoutUrl.searchParams.set('customer[address][city]', geoData.city);
      console.log('✅ CITY adicionado em 4 formatos:', geoData.city);
    } else {
      console.warn('⚠️ CITY não adicionado (vazio)');
    }
    
    if (geoData.state) {
      const stateUpper = geoData.state.toUpperCase();
      // Adicionar estado em múltiplos formatos
      checkoutUrl.searchParams.set('state', stateUpper);
      checkoutUrl.searchParams.set('address_state', stateUpper);
      checkoutUrl.searchParams.set('address[state]', stateUpper);
      checkoutUrl.searchParams.set('customer[address][state]', stateUpper);
      console.log('✅ STATE adicionado em 4 formatos:', stateUpper);
    } else {
      console.warn('⚠️ STATE não adicionado (vazio)');
    }
    
    // País sempre BR
    checkoutUrl.searchParams.set('country', 'BR');
    console.log('✅ COUNTRY adicionado: BR');
    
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
    
    console.log('🔗 URL do checkout (padrão mercado - 100% pré-preenchido):', finalUrlString);
    
    // ✅ PADRÃO MERCADO: 500ms (Hotmart/Eduzz)
    // Garante que Lead + InitiateCheckout completem 100%
    // InitiateCheckout é o ÚLTIMO evento (precisa mais tempo!)
    // 500ms é IMPERCEPTÍVEL mas garante tracking perfeito!
    await new Promise(resolve => setTimeout(resolve, 500));
    
    console.log('✅ Eventos Lead + InitiateCheckout completados - redirecionando...');
    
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
    
    console.log('🛒 Botão COMPRAR AGORA clicado - disparando AddToCart...');
    
    // Disparar AddToCart para botão "COMPRAR AGORA"
    try {
      const result = await trackAddToCartElite('COMPRAR AGORA', {
        cta_type: 'final_checkout_modal',
        action: 'open_modal'
      });
      
      console.log('🛒 AddToCart resultado:', result);
      
      if (!result.success) {
        console.warn('⚠️ AddToCart não foi enviado com sucesso:', result.warnings);
      }
    } catch (error) {
      console.error('❌ Erro ao disparar AddToCart:', error);
    }
    
    // Redirecionar para o novo fluxo com modal
    openPreCheckoutModal(event);
  };

  const botao = 'min-h-14 rounded-lg bg-[#f3c11b] hover:bg-[#ffd23f] text-[#173b28] font-bold text-lg px-8 py-4 cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#4b2472]';
  const titulo = display.className + ' text-4xl sm:text-5xl font-bold leading-[1.02] text-balance';
  const coluna = 'max-w-2xl mx-auto';
  const temGuia = c.guia.itens.length > 0;

  const aguardando = (texto: string) => (
    <div className="rounded-lg border-2 border-dashed border-[#8a8f87] p-6 text-center text-[#4d554e]">
      <strong className="block">Aguardando o PDF final</strong>
      {texto} Este aviso só aparece no preview.
    </div>
  );

  const fase = (nome: string) => {
    const f = c.ciclo.fases.find((item) => item.nome === nome)!;
    return (
      <li key={f.nome}>
        <strong className={display.className + ' block text-3xl font-bold'}>{f.nome}</strong>
        {f.texto}
      </li>
    );
  };

  return (
    <div className="min-h-screen bg-white text-[#17211b] pb-24 sm:pb-0">
      <header id="topo" className="bg-[#173b28] text-white">
        <div className="relative h-[34svh] min-h-56 sm:h-[60svh] sm:min-h-72">
          <Image src="/travamento-ponteiras.jpg" alt="Mão segurando uma ponteira de maracujazeiro com folhas pequenas e enroladas" fill priority sizes="100vw" className="object-cover object-[center_55%]" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#173b28] to-transparent" />
        </div>
        <div className={'px-5 pt-3 pb-6 sm:pb-8 ' + coluna}>
          <h1 className={display.className + ' text-[2.35rem] sm:text-7xl font-bold leading-[0.98] text-balance mb-3'}>{c.topo.titulo}</h1>
          <p className="text-base sm:text-lg mb-4 sm:mb-5">{c.topo.sub}</p>
          <button type="button" onClick={scrollToCheckout} className={botao + ' w-full sm:w-auto'}>{c.topo.botao}</button>
        </div>
      </header>

      <main>
        <section className="bg-[#4b2472] text-white px-5 py-8">
          <div className={coluna}>
            <h2 className={display.className + ' text-3xl font-bold leading-tight mb-2'}>{c.clima.titulo}</h2>
            <p>{c.clima.texto}</p>
          </div>
        </section>

        <section className="px-5 py-10 sm:py-14">
          <div className={coluna}>
            <h2 className={titulo + ' mb-6'}>{c.sinais.titulo}</h2>
            <figure className="mb-10">
              <Image src="/frutos-manchados.jpg" alt={c.sinais.fruto.alt} width={640} height={295} sizes="(max-width: 672px) 100vw, 672px" className="w-full h-auto rounded-lg" />
              <figcaption className="pt-3"><strong className="block text-lg">{c.sinais.fruto.titulo}</strong>{c.sinais.fruto.texto}</figcaption>
            </figure>

            <h3 className={display.className + ' text-3xl font-bold mb-2'}>{c.sinais.dica.titulo}</h3>
            <p className="mb-4">{c.sinais.dica.texto}</p>
            {/* Desenho da folha com escala. Nao e foto. */}
            <svg viewBox="0 0 320 190" role="img" aria-label="Desenho de uma folha de papel com pequenos riscos, ao lado de uma escala de 2 milímetros" className="w-full h-auto rounded-lg bg-[#173b28]">
              <rect x="22" y="16" width="276" height="158" fill="#ffffff" transform="rotate(-2 160 95)" />
              <g stroke="#6b5416" strokeWidth="3" strokeLinecap="round">
                <path d="M74 58l11 4M132 100l4 -11M198 52l12 1M228 112l-10 6M96 128l9 -7M170 134l12 3" />
              </g>
              <circle cx="204" cy="52" r="17" fill="none" stroke="#4b2472" strokeWidth="2" />
              <path d="M198 78h12M198 73v10M210 73v10" stroke="#17211b" strokeWidth="1.5" />
              <text x="204" y="97" textAnchor="middle" fontSize="12" fill="#17211b">2 mm</text>
              <text x="160" y="163" textAnchor="middle" fontSize="11" fill="#4d554e">Desenho ilustrativo, fora de escala</text>
            </svg>
          </div>
        </section>

        <section className="bg-[#173b28] text-white pt-14">
          <div className={'px-5 ' + coluna}>
            <h2 className={titulo + ' mb-3'}>{c.ciclo.titulo}</h2>
            <p className="mb-8">{c.ciclo.intro}</p>
            <h3 className="font-semibold text-[#f3c11b] mb-4">{c.ciclo.naPlanta}</h3>
            <ul className="space-y-5 pb-8">{['Ovo', 'Ninfa', 'Adulto'].map(fase)}</ul>
          </div>
          <div className="bg-[#5a3a24] border-t-4 border-[#c08a5c] px-5 py-8">
            <div className={coluna}>
              <h3 className="font-semibold text-[#f3c11b] mb-4">{c.ciclo.noSolo}</h3>
              <ul>{['Pupa'].map(fase)}</ul>
              <p className="mt-5">{c.ciclo.fecho}</p>
            </div>
          </div>
        </section>

        <section className="px-5 py-10 sm:py-14">
          <div className={coluna}>
            <div className="border-l-8 border-[#4b2472] bg-[#f4f0f8] rounded-r-lg p-5">
              <h2 className={display.className + ' text-3xl font-bold leading-tight mb-2'}>{c.virose.titulo}</h2>
              <p>{c.virose.texto}</p>
            </div>
          </div>
        </section>

        <section className="px-5 pb-14">
          <div className={coluna}>
            <h2 className={titulo + ' mb-6'}>{c.solucao.titulo}</h2>
            <div className="grid gap-6 sm:grid-cols-2 mb-8">
              {c.solucao.colunas.map((col, i) => (
                <div key={col.titulo} className={'border-t-4 pt-3 ' + (i === 0 ? 'border-[#a33a1f]' : 'border-[#2f6b3c]')}>
                  <h3 className={display.className + ' text-3xl font-bold mb-3'}>{col.titulo}</h3>
                  <ul className="space-y-3">
                    {col.itens.map((item) => (
                      <li key={item} className="flex gap-2">
                        {i === 0 ? <X aria-hidden="true" className="w-5 h-5 mt-0.5 shrink-0 text-[#a33a1f]" /> : <Check aria-hidden="true" className="w-5 h-5 mt-0.5 shrink-0 text-[#2f6b3c]" />}
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <button type="button" onClick={scrollToCheckout} className={botao + ' w-full'}>{c.topo.botao}</button>
          </div>
        </section>

        {(temGuia || isPreview) && (
          <section className="px-5 py-10 sm:py-14 bg-[#f2f4ef]">
            <div className={coluna}>
              <h2 className={titulo + ' mb-6'}>{c.guia.titulo}</h2>
              {temGuia ? (
                <ul className="space-y-4">
                  {c.guia.itens.map((item) => (
                    <li key={item.titulo} className="border-b border-[#cfd5cb] pb-4">
                      <strong className="block text-lg">{item.titulo}</strong>{item.texto}
                    </li>
                  ))}
                </ul>
              ) : aguardando('A lista do que o guia entrega entra aqui.')}
            </div>
          </section>
        )}

        {(c.paginas.length > 0 || isPreview) && (
          <section className="px-5 py-10 sm:py-14">
            <div className={coluna}>
              <h2 className={titulo + ' mb-6'}>Veja o guia por dentro</h2>
              {c.paginas.length > 0 ? (
                <div className="flex gap-3 overflow-x-auto snap-x">
                  {c.paginas.map((pg) => (
                    <Image key={pg.src} src={pg.src} alt={pg.alt} width={600} height={850} className="w-64 h-auto shrink-0 snap-start rounded-lg border" />
                  ))}
                </div>
              ) : aguardando('Aqui entram 3 páginas reais.')}
            </div>
          </section>
        )}

        <section className="px-5 py-12 border-t border-[#d9ddd6]">
          <div className={coluna}>
            <h2 className={display.className + ' text-3xl font-bold mb-2'}>{c.autor.titulo}</h2>
            <p className="text-lg">{c.autor.texto}</p>
          </div>
        </section>

        {c.depoimentos.length > 0 && (
          <section className="px-5 py-10 sm:py-14">
            <div className={coluna + ' space-y-6'}>
              <h2 className={titulo}>Quem já usou</h2>
              {c.depoimentos.map((d) => (
                <blockquote key={d.nome} className="border-l-4 border-[#4b2472] pl-4">
                  <p className="text-lg mb-2">{d.texto}</p>
                  <footer>{d.nome}, {d.cidade}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        <section id="checkout" className="bg-[#4b2472] px-4 py-8 sm:px-5 sm:py-14 scroll-mt-3">
          <div className="max-w-md mx-auto bg-white rounded-xl p-5 sm:p-6 text-center">
            {c.oferta.capa ? (
              <Image src={c.oferta.capa} alt={'Capa do ' + c.oferta.titulo} width={260} height={368} className="mx-auto mb-3 sm:mb-5 w-28 sm:w-52 h-auto rounded-md border" />
            ) : isPreview && <div className="mb-5">{aguardando('A capa limpa entra aqui.')}</div>}
            <h2 className={display.className + ' text-3xl sm:text-4xl font-bold leading-none text-balance mb-3 sm:mb-4'}>{c.oferta.titulo}</h2>
            {temGuia && (
              <ul className="text-left space-y-1.5 sm:space-y-2 mb-4 sm:mb-5 text-[15px] leading-snug sm:text-base">
                {c.guia.itens.map((item) => (
                  <li key={item.titulo} className="flex gap-2"><Check aria-hidden="true" className="w-5 h-5 mt-0.5 shrink-0 text-[#2f6b3c]" />{item.titulo}</li>
                ))}
              </ul>
            )}
            <p className={display.className + ' text-5xl sm:text-6xl font-bold mb-3 sm:mb-4'}>{c.oferta.preco}</p>
            <button type="button" id="botao-compra-allpes" onClick={handleCheckoutRedirect} className={botao + ' w-full text-xl'}>
              {c.oferta.botao}
            </button>
            <p className="text-[13px] sm:text-sm mt-3">{c.oferta.garantia}</p>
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

      {/* Modal de Pré-Checkout */}
      <PreCheckoutModal
        isOpen={isPreCheckoutModalOpen}
        onClose={() => setIsPreCheckoutModalOpen(false)}
        onSubmit={handlePreCheckoutSubmit}
      />
    </div>
  );
}
