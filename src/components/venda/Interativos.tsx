'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { insetos } from '@/content/pagina-longa';
import s from './venda.module.css';

// Vídeo curto sem som: só baixa quando está chegando na tela e para quando sai.
// Com a animação desativada no aparelho, fica a foto.
export function Video({ src, poster, alt, pos }: { src: string; poster: string; alt: string; pos?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const o = new IntersectionObserver(([i]) => {
      if (i.isIntersecting) { if (!v.src) v.src = src; void v.play().catch(() => {}); } else v.pause();
    }, { rootMargin: '30% 0px' });
    o.observe(v);
    return () => o.disconnect();
  }, [src]);
  return (
    <>
      <Image src={poster} alt={alt} fill sizes="(min-width: 900px) 50vw, 100vw" style={{ objectPosition: pos }} />
      <video ref={ref} style={{ objectPosition: pos }} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
    </>
  );
}

// Foto real da flor: cada círculo aproxima um inseto.
export function Lupa() {
  const [n, setN] = useState(-1);
  const i = insetos[n];
  return (
    <div className={`${s.lupa} ${i ? s.perto : ''}`}>
      <div style={{ transformOrigin: i ? `${i.x}% ${i.y}%` : undefined, transform: i ? `translate(${50 - i.x}%, ${50 - i.y}%) scale(4)` : 'none' }}>
        <Image src="/venda/trips-na-flor.webp" alt="Flor de maracujá com vários trips, que parecem risquinhos escuros" fill sizes="(min-width: 900px) 110vw, 250vw" />
        {insetos.map((p, k) => (
          <button key={p.x} type="button" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-label={`Aproximar o trips ${k + 1}`} onClick={() => setN(k)} tabIndex={i ? -1 : 0} />
        ))}
      </div>
      {i && (
        <p>
          <button type="button" onClick={() => setN((n + 1) % insetos.length)}>Ver outro</button>
          <button type="button" onClick={() => setN(-1)}>Voltar</button>
        </p>
      )}
    </div>
  );
}

const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

// Conta com os números do próprio produtor. Nada é enviado nem guardado.
export function Conta({ preco }: { preco: string }) {
  const [valor, setValor] = useState(300);
  const [vezes, setVezes] = useState(4);
  const [mexeu, setMexeu] = useState(false);
  const mudar = (f: (v: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) => { f(Number(e.target.value)); setMexeu(true); };
  return (
    <div className={s.conta} data-r="">
      <h3>Faz a conta do seu bolso</h3>
      <label>
        <span>Gasto em cada aplicação <b>{reais(valor)}</b></span>
        <input type="range" min={50} max={3000} step={50} value={valor} onChange={mudar(setValor)} style={{ '--p': `${(valor - 50) / 29.5}%` } as React.CSSProperties} />
      </label>
      <label>
        <span>Vezes que já aplicou <b>{vezes}</b></span>
        <input type="range" min={1} max={20} value={vezes} onChange={mudar(setVezes)} style={{ '--p': `${(vezes - 1) / 0.19}%` } as React.CSSProperties} />
      </label>
      <p className={s.total} aria-live="polite"><span>{mexeu ? 'Já saiu do seu bolso' : 'Neste exemplo, já saiu'}</span>{reais(valor * vezes)}</p>
      <p>{mexeu ? `O guia custa ${preco}. Descobrir o que tá no pé sai mais barato que errar mais uma aplicação.` : 'Arraste as duas barras e ponha os seus números.'}</p>
    </div>
  );
}
