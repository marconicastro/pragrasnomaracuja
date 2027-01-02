'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from './Foto';
import { Droplets, Minus, Plus, RefreshCw, Hourglass } from 'lucide-react';
import { estratos, insetos } from '@/content/pagina-longa';
import type { TextosInterativos } from '@/content/guia-es';
import s from './venda.module.css';

// Vídeo curto sem som: só baixa e toca quando aparece. Com a animação desativada, fica a foto.
export function Video({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const o = new IntersectionObserver(([i]) => {
      if (i.isIntersecting) { if (!v.src) v.src = src; void v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.15 });
    o.observe(v);
    return () => o.disconnect();
  }, [src]);
  return (
    <>
      <Image src={poster} alt={alt} fill sizes="(min-width: 900px) 40vw, 100vw" />
      <video ref={ref} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
    </>
  );
}

const FOTO = '/venda/trips-na-flor.webp';
const SIZES = '(min-width: 900px) 1200px, 250vw';

// Textos em português. A página em espanhol passa os seus em `t`.
const pt: TextosInterativos = {
  lupa: {
    alt: 'Flor de maracujá com trips, que parecem risquinhos escuros', lente: 'Lente. Use as setas do teclado ou arraste',
    de: 'de', todos: 'Achou todos. Agora pensa na roça inteira.', mais: 'Continua, tem mais.', zero: 'Arraste a lente pela flor.', mostra: 'Me mostra um', novo: 'De novo',
  },
  conta: {
    locale: 'pt-BR', moeda: 'BRL', min: 50, max: 3000, passo: 50, inicio: 300,
    valor: 'Quanto vai em cada aplicação?', vezes: 'Quantas vezes já aplicou?', menos: 'Uma a menos', maisUma: 'Uma a mais',
    sua: 'A sua conta', exemplo: 'Exemplo de conta', linha: 'ª aplicação', total: 'Já saiu do bolso', guia: 'Guia de trips',
  },
  bomba: {
    estratos,
    falas: [
      { t: 'As quatro fases tão na roça ao mesmo tempo. Você só enxerga a de cima.', b: 'Aplicar' },
      { t: 'Os adultos sumiram, parece que resolveu. Agora olha o que ficou embaixo.', b: 'Esperar uns dias' },
      { t: 'A pupa virou adulto, o ovo virou ninfa. Tá tudo lá de novo, e o dinheiro já foi.', b: 'Ver de novo' },
    ],
    nota: 'Desenho para explicar o ciclo, com um produto que só pega o adulto. A quantidade muda de roça para roça.',
  },
  casos: {
    grupo: 'Escolha o que comparar', trips: 'Trips', virose: 'Virose', isto: 'Isto é trips', cara: 'Cara de virose',
    altTrips: 'Trips na flor do maracujá', altVirose: 'Folhas de maracujá com manchas de mosaico',
  },
};

// Lente de verdade sobre a foto real: arraste e ache os insetos.
export function Lupa({ t = pt.lupa }: { t?: TextosInterativos['lupa'] }) {
  const caixa = useRef<HTMLDivElement>(null);
  const pega = useRef<{ dx: number; dy: number } | null>(null);
  const [p, setP] = useState({ x: insetos[1].x, y: insetos[1].y, solta: true });
  const [achados, setAchados] = useState<number[]>([1]); // a lente já nasce em cima do primeiro

  const mover = (x: number, y: number, solta: boolean) => {
    const nx = Math.min(97, Math.max(3, x)), ny = Math.min(97, Math.max(3, y));
    setP({ x: nx, y: ny, solta });
    const k = insetos.findIndex((i) => Math.hypot(i.x - nx, i.y - ny) < 5);
    if (k >= 0) setAchados((a) => (a.includes(k) ? a : [...a, k]));
  };
  const ponto = (e: React.PointerEvent | React.MouseEvent) => {
    const r = caixa.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const proximo = insetos.findIndex((_, k) => !achados.includes(k));
  const total = insetos.length, n = achados.length;

  return (
    <div className={s.lupa}>
      <div ref={caixa} className={s.lupaFoto} onClick={(e) => { const q = ponto(e); mover(q.x, q.y, true); }}>
        <Image src={FOTO} alt={t.alt} fill sizes={SIZES} />
        {insetos.map((i, k) => achados.includes(k) && <i key={k} style={{ left: `${i.x}%`, top: `${i.y}%` }} />)}
        <div className={`${s.lenteTrilho} ${p.solta ? s.solta : ''}`} style={{ transform: `translate(${p.x}%, ${p.y}%)` }}>
          <button
            type="button"
            className={s.lente}
            aria-label={t.lente}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => { const q = ponto(e); pega.current = { dx: p.x - q.x, dy: p.y - q.y }; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { if (!pega.current) return; const q = ponto(e); mover(q.x + pega.current.dx, q.y + pega.current.dy, false); }}
            onPointerUp={() => { pega.current = null; }}
            onPointerCancel={() => { pega.current = null; }}
            onKeyDown={(e) => {
              const d = ({ ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] } as Record<string, number[]>)[e.key];
              if (d) { e.preventDefault(); mover(p.x + d[0], p.y + d[1], true); }
            }}
          >
            <span className={p.solta ? s.solta : ''} style={{ transform: `translate(-${p.x}%, -${p.y}%)` }}>
              <Image src={FOTO} alt="" fill sizes={SIZES} draggable={false} />
            </span>
          </button>
        </div>
      </div>
      <div className={s.placar}>
        <p aria-live="polite"><b>{n} {t.de} {total}</b>{n === total ? t.todos : n ? t.mais : t.zero}</p>
        {n < total
          ? <button type="button" onClick={() => mover(insetos[proximo].x, insetos[proximo].y, true)}>{t.mostra}</button>
          : <button type="button" onClick={() => setAchados([])}>{t.novo}</button>}
      </div>
    </div>
  );
}

// Conta com os números do próprio produtor. Nada é enviado nem guardado.
export function Conta({ preco, t = pt.conta }: { preco: string; t?: TextosInterativos['conta'] }) {
  const reais = (v: number) => v.toLocaleString(t.locale, { style: 'currency', currency: t.moeda, maximumFractionDigits: 0 });
  const [valor, setValor] = useState(t.inicio);
  const [vezes, setVezes] = useState(4);
  const [mexeu, setMexeu] = useState(false);
  const aplicar = (v: number) => { setVezes(Math.min(12, Math.max(1, v))); setMexeu(true); };
  return (
    <div className={s.conta}>
      <div className={s.ajustes}>
        <label htmlFor="conta-valor">{t.valor}</label>
        <output htmlFor="conta-valor">{reais(valor)}</output>
        <input id="conta-valor" type="range" min={t.min} max={t.max} step={t.passo} value={valor} onChange={(e) => { setValor(Number(e.target.value)); setMexeu(true); }} style={{ '--p': `${((valor - t.min) / (t.max - t.min)) * 100}%` } as React.CSSProperties} />
        <p id="conta-vezes">{t.vezes}</p>
        <div className={s.passo} role="group" aria-labelledby="conta-vezes">
          <button type="button" aria-label={t.menos} onClick={() => aplicar(vezes - 1)} disabled={vezes === 1}><Minus aria-hidden="true" /></button>
          <b aria-live="polite">{vezes}</b>
          <button type="button" aria-label={t.maisUma} onClick={() => aplicar(vezes + 1)} disabled={vezes === 12}><Plus aria-hidden="true" /></button>
        </div>
      </div>
      <div className={s.papel}>
        <p>{mexeu ? t.sua : t.exemplo}</p>
        <ol>{Array.from({ length: vezes }, (_, i) => <li key={i}><span>{i + 1}{t.linha}</span><span>{reais(valor)}</span></li>)}</ol>
        <p className={s.total}><span>{t.total}</span><b>{reais(valor * vezes)}</b></p>
        <p className={s.guiaLinha}><span>{t.guia}</span><span>{preco}</span></p>
      </div>
    </div>
  );
}

// Explica o ciclo: um produto que só pega o adulto deixa as outras fases.
const QUANTOS = [[6, 8, 7, 6], [0, 8, 7, 6], [8, 5, 8, 7]];
const ICONES = [Droplets, Hourglass, RefreshCw];
export function Bomba({ textos = pt.bomba }: { textos?: TextosInterativos['bomba'] }) {
  const [f, setF] = useState(0);
  const { t, b } = textos.falas[f];
  const I = ICONES[f];
  return (
    <div className={s.bomba}>
      <div className={s.comando}>
        <p aria-live="polite">{t}</p>
        <button type="button" onClick={() => setF((f + 1) % 3)}><I aria-hidden="true" />{b}</button>
      </div>
      <ul>
        {textos.estratos.map((e, k) => (
          <li key={e.t}>
            <div><h3>{e.t}</h3><p>{e.d}</p></div>
            <span aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i < QUANTOS[f][k] ? '' : s.some} style={{ '--i': i } as React.CSSProperties} />)}</span>
          </li>
        ))}
      </ul>
      <small>{textos.nota}</small>
    </div>
  );
}

// No celular, um de cada vez; no computador, lado a lado.
export function Casos({ linhas, t = pt.casos }: { linhas: { o: string; trips: string; virose: string }[]; t?: TextosInterativos['casos'] }) {
  const [v, setV] = useState<'trips' | 'virose'>('trips');
  const casos = [
    { k: 'trips' as const, n: t.isto, src: FOTO, alt: t.altTrips },
    { k: 'virose' as const, n: t.cara, src: '/venda/mosaico.webp', alt: t.altVirose },
  ];
  return (
    <div className={s.casos} data-ver={v}>
      <div className={s.chave} role="group" aria-label={t.grupo}>
        {casos.map((i) => <button key={i.k} type="button" aria-pressed={v === i.k} onClick={() => setV(i.k)}>{t[i.k]}</button>)}
      </div>
      {casos.map((i) => (
        <article key={i.k} data-caso={i.k}>
          <div className={s.foto}><Image src={i.src} alt={i.alt} fill sizes="(min-width: 900px) 45vw, 100vw" /></div>
          <h3>{i.n}</h3>
          <dl>{linhas.map((l) => <div key={l.o}><dt>{l.o}</dt><dd>{l[i.k]}</dd></div>)}</dl>
        </article>
      ))}
    </div>
  );
}
