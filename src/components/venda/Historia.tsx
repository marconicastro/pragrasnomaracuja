'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from './Foto';
import { historia as historiaPt, type Cena } from '@/content/pagina-longa';
import s from './venda.module.css';

// Um palco só, parado atrás do texto: as cenas se fundem e a câmera vai chegando perto
// conforme o dedo rola. Onde o navegador tem animação ligada à rolagem (Chrome no Android),
// tudo corre fora do JavaScript. Nos outros, a troca de cena é uma fusão simples.
export default function Historia({ children, historia = historiaPt, aviso = 'Pode ser trips. Pode ser outra coisa.' }: { children: React.ReactNode; historia?: Cena[]; aviso?: string }) {
  const raiz = useRef<HTMLElement>(null);
  const [cena, setCena] = useState(0);

  useEffect(() => {
    const passos = [...(raiz.current?.querySelectorAll<HTMLElement>('[data-passo]') ?? [])];
    const o = new IntersectionObserver((lista) => {
      for (const i of lista) {
        const n = Number((i.target as HTMLElement).dataset.passo);
        if (i.isIntersecting) setCena(n);
        else if (i.boundingClientRect.top > 0) setCena((a) => Math.min(a, Math.max(n - 1, 0)));
      }
    }, { rootMargin: '0px 0px -45% 0px' });
    passos.forEach((p) => o.observe(p));
    return () => o.disconnect();
  }, []);

  return (
    <section ref={raiz} className={s.historia}>
      <div className={s.palco} aria-hidden="true">
        {historia.map((f, i) => (
          <div key={f.img} className={`${s.camada} ${i <= cena ? s.ligada : ''} ${f.escuro ? s.escuro : ''}`} data-cena={i}>
            <div style={{ transformOrigin: f.pos }}>
              <Image src={f.img} alt="" fill priority={i === 0} sizes="(min-width: 900px) 60vw, 100vw" style={{ objectPosition: f.pos }} />
              {f.video && <Clipe src={f.video} pos={f.pos} carregar={cena >= i - 1 && cena <= i + 1} tocar={cena === i} />}
            </div>
          </div>
        ))}
      </div>
      <div className={s.passos}>
        {children}
        {historia.map((f, i) => (
          <article key={f.t} data-passo={i}>
            <div>
              {i === 0 ? <h2>{f.t}</h2> : <h3>{f.t}</h3>}
              <p>{f.d}</p>
              {f.incerto && <small>{aviso}</small>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Clipe({ src, pos, carregar, tocar }: { src: string; pos?: string; carregar: boolean; tocar: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // A primeira cena espera a página abrir, para o vídeo não disputar a internet com o texto.
    const ligar = () => {
      if (carregar && !v.src) { v.preload = 'auto'; v.src = src; }
      if (tocar && v.src) void v.play().catch(() => {}); else v.pause();
    };
    if (document.readyState === 'complete') { ligar(); return; }
    addEventListener('load', ligar, { once: true });
    return () => removeEventListener('load', ligar);
  }, [src, carregar, tocar]);
  return <video ref={ref} muted loop playsInline preload="none" tabIndex={-1} style={{ objectPosition: pos }} />;
}
