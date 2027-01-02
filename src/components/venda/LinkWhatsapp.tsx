'use client';

import React from 'react';
import { hasConsent } from '@/lib/advancedDataPersistence';
import { contarEtapa } from './contar';

const numero = process.env.NEXT_PUBLIC_WHATSAPP;

/** Mesmos códigos do quiz, com P na frente: no WhatsApp, "Ref: P-V1" é quem veio da página pelo vídeo 1. */
function codigo() {
  const anuncio = new URLSearchParams(window.location.search).get('utm_content') ?? '';
  const imagem = anuncio.match(/^img0?(\d+)_/);
  const c = { video_dinheiro_a_toa: 'V1', video_besta: 'V2' }[anuncio] ?? (imagem ? `F${imagem[1]}` : '');
  return c ? `P-${c}` : 'P';
}

/** Um contato por visita: contagem sem cookies na Vercel e, só com cookies aceitos, "Contact" na Meta (navegador e servidor, mesmo id). */
function contar() {
  if (!contarEtapa('whatsapp')) return;
  const w = window as unknown as {
    fbq?: (acao: string, evento: string, dados: object, opcoes: { eventID: string }) => void;
  };
  if (!hasConsent('marketing')) return;
  const id = `pagina_whatsapp_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  navigator.sendBeacon('/api/quiz-contato', id);
  w.fbq?.('track', 'Contact', {}, { eventID: id });
}

export default function LinkWhatsapp({ texto, children, ...resto }: { texto: string } & React.ComponentProps<'a'>) {
  if (!numero) return null;
  const url = (ref = 'P') => `https://wa.me/${numero}?text=${encodeURIComponent(`${texto}\nRef: ${ref}`)}`;
  return (
    <a {...resto} href={url()} onClick={(e) => { e.currentTarget.href = url(codigo()); contar(); }}>{children}</a>
  );
}
