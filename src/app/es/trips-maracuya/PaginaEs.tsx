'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Archivo } from 'next/font/google';
import { ArrowRight, Lock, ShieldCheck, Smartphone } from 'lucide-react';
import Image from '@/components/venda/Foto';
import Historia from '@/components/venda/Historia';
import { Bomba, Casos, Conta, Lupa } from '@/components/venda/Interativos';
import { useMovimento } from '@/components/venda/useMovimento';
import { contarEtapa } from '@/components/venda/contar';
import Vendedor from '@/components/Vendedor';
import { hasConsent } from '@/lib/advancedDataPersistence';
import { isTrackingDisabled } from '@/lib/trackingGuard';
import * as c from '@/content/guia-es';
import type { Foto } from '@/content/pagina-longa';
import s from '@/components/venda/venda.module.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--archivo' });
const ordem = (i: number) => ({ '--i': i }) as React.CSSProperties;

const BASE = '/es/trips-maracuya';
const OFERTA = process.env.NEXT_PUBLIC_CAKTO_OFERTA_ES;
const contar = (etapa: Parameters<typeof contarEtapa>[0]) => contarEtapa(etapa, BASE);

/** Evento na Meta, só com cookies aceitos e fora da prévia. */
function avisarMeta(evento: 'ViewContent' | 'InitiateCheckout') {
  if (isTrackingDisabled() || !hasConsent('marketing')) return;
  const { fbq } = window as unknown as { fbq?: (acao: string, evento: string, dados: object, opcoes: { eventID: string }) => void };
  fbq?.('track', evento, { value: c.valor, currency: 'USD', content_type: 'product', content_ids: [OFERTA], content_name: 'Guía trips maracuyá ES' },
    { eventID: `es_${evento}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}` });
}

/** Direto para a Cakto: sem formulário antes. Leva o nome da campanha; o clique da Meta, só com cookies aceitos. */
function irPagar() {
  contar('comprar');
  if (isTrackingDisabled() || !OFERTA) { window.alert('Vista previa: el pago todavía no está activo.'); return; }
  avisarMeta('InitiateCheckout');
  const url = new URL(`https://pay.cakto.com.br/${OFERTA}`);
  const aqui = new URLSearchParams(window.location.search);
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const v = aqui.get(k);
    if (v) url.searchParams.set(k, v);
  }
  if (!url.searchParams.has('utm_source')) { url.searchParams.set('utm_source', 'site'); url.searchParams.set('utm_content', 'es-trips-maracuya'); }
  if (hasConsent('marketing')) {
    const cookie = (n: string) => document.cookie.match(new RegExp(`(?:^|; )${n}=([^;]+)`))?.[1];
    const fbclid = aqui.get('fbclid');
    const fbp = cookie('_fbp'), fbc = fbclid ? `fb.1.${Date.now()}.${fbclid}` : cookie('_fbc');
    if (fbp) url.searchParams.set('fbp', fbp);
    if (fbc) url.searchParams.set('fbc', fbc);
  }
  contar('foi-pagar');
  // Um instante para a contagem e o evento saírem antes da troca de página.
  window.setTimeout(() => { window.location.href = url.toString(); }, 300);
}

export default function PaginaEs() {
  const raiz = useRef<HTMLDivElement>(null);
  useMovimento(raiz);
  const janela = useRef<HTMLDialogElement>(null);
  const [ampliada, setAmpliada] = useState<Foto | null>(null);
  const [barra, setBarra] = useState(false);
  const cta = `La quiero por ${c.preco}`;

  // Etapas sem cookies: aparecem na Vercel como /es/trips-maracuya/<etapa>.
  useEffect(() => {
    const respondeu = () => { contar(hasConsent('marketing') ? 'aceitou-cookies' : 'recusou-cookies'); };
    const t = window.setTimeout(() => { if (document.visibilityState === 'visible') { contar('ficou-10s'); avisarMeta('ViewContent'); } }, 10000);
    window.addEventListener('consent-changed', respondeu);
    return () => { window.clearTimeout(t); window.removeEventListener('consent-changed', respondeu); };
  }, []);

  // O botão fixo some enquanto o topo ou a oferta estão na tela.
  useEffect(() => {
    const visiveis = new Set<Element>();
    const o = new IntersectionObserver((l) => {
      l.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
      setBarra(visiveis.size === 0);
    });
    ['topo', 'checkout'].forEach((id) => { const el = document.getElementById(id); if (el) o.observe(el); });
    return () => o.disconnect();
  }, []);

  const verOferta = () => { contar('ver-oferta'); document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const boton = <button type="button" className={s.botao} onClick={verOferta}>{cta}<ArrowRight aria-hidden="true" /></button>;
  const portada = (classe = '', prioridade = false) => (
    <figure className={`${s.capa} ${classe}`}>
      <Image className={s.pronta} src={c.capa.src} alt="Portada de la guía digital Manejo del trips en maracuyá" width={c.capa.largura} height={c.capa.altura} priority={prioridade} sizes="(min-width: 900px) 400px, 230px" />
      <figcaption><Smartphone aria-hidden="true" />Guía digital en PDF</figcaption>
    </figure>
  );

  return (
    <div ref={raiz} lang="es" className={`${archivo.variable} ${s.pagina}`}>
      <nav className={s.nav} aria-label="Secciones de la página">
        <strong>Guía del trips</strong>
        <a href="#porque">Por qué vuelve</a>
        <a href="#guia">Qué trae la guía</a>
        <a href="#quem">Quién la escribió</a>
        <a href="#duvidas">Preguntas</a>
        <button type="button" onClick={verOferta}>{c.preco}</button>
        <i className={s.progresso} aria-hidden="true" />
      </nav>

      <Historia historia={c.historia} aviso={c.aviso}>
        <header id="topo" className={s.topo} style={{ paddingBottom: "calc(24px + var(--aviso, 0px))" }}>
          <h1 aria-label="Productor, deje de botar la plata con el trips">
            {['Productor,', 'deje de botar', 'la plata', 'con el trips'].map((linha, l) => (
              <span key={linha} className={l === 2 ? s.sol : ''} style={ordem(l)} aria-hidden="true">{linha}</span>
            ))}
          </h1>
          <div className={s.topoPe}>
            {portada(s.capaTopo, true)}
            <p>Usted compra lo más caro, aplica, y a los pocos días ahí está otra vez. Le muestro <b>por qué vuelve</b> y qué mirar en el cogollo antes de gastar más.</p>
            {boton}
            <ul className={s.provas}>
              <li>PDF, 36 páginas</li>
              <li>En el celular</li>
              <li>30 días de garantía</li>
            </ul>
          </div>
        </header>
      </Historia>

      <main>
        <section className={s.risquinhos}>
          <div>
            <h2>Ahora búsquelo usted</h2>
            <p className={s.lead}>Hay cinco trips bien visibles en esta flor. Arrastre la lupa y vea cuántos encuentra.</p>
          </div>
          <Lupa t={c.interativos.lupa} />
        </section>

        <section className={s.virose}>
          <div className={s.larg}>
            <h2 data-r="">Pero no todo es trips</h2>
            <p className={s.lead}>También hay virosis y otras causas. Lo que sirve para una no resuelve la otra. Antes de comprar esta guía, mire cuál es su caso.</p>
            <Casos linhas={c.comparacion} t={c.interativos.casos} />
          </div>
        </section>

        <section className={s.erros}>
          <div className={s.larg}>
            <div className={s.causo}>
              <h2 data-r="">Aplicar sin saber es botar la plata</h2>
              <p>AGROSAVIA, el centro de investigación agropecuaria de Colombia, describe que en el manejo convencional se hacen <b>entre 24 y 48 aplicaciones de insecticida en seis meses</b>. Es casi una o dos por semana.</p>
              <p>El producto hasta podía ser bueno. Pero alcanzó una parte de la plaga, y el resto se quedó en el cogollo y abajo, esperando.</p>
              <p><b>La culpa no siempre es del producto. Es de aplicar sin mirar antes.</b></p>
              <p className={s.miudo}>Fuente: <a href={c.fuentes[0].u} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>AGROSAVIA, trips del maracuyá</a></p>
            </div>
            <Conta preco={c.preco} t={c.interativos.conta} />
          </div>
        </section>

        <section id="porque" className={s.ciclo}>
          <div className={s.cicloTopo}>
            <h2 data-r="">Por qué vuelve</h2>
            <p className={s.lead}>El trips pasa por cuatro fases, y cada una vive en un lugar distinto. Toque el botón y vea qué pasa cuando usted le apunta solo al adulto.</p>
          </div>
          <Bomba textos={c.interativos.bomba} />
        </section>

        <section id="quem" className={s.quem}>
          <div className={s.foto}><Image src="/venda-mao.webp" alt="Mano señalando frutos verdes en una planta de maracuyá" fill sizes="(min-width: 900px) 45vw, 100vw" /></div>
          <div>
            <h2 data-r="">Soy Augusto</h2>
            <p className={s.lead}>Técnico agropecuario de Brasil, en el campo desde 2006. Empecé revisando plagas en fincas del oeste de Bahía.</p>
            <p>A finales de 2024 volví a la región donde nací. Mis amigos de infancia cultivaban maracuyá, y todos peleaban con el trips.</p>
            <p>Fui al lote con ellos y miré qué aplicaban. Solo alcanzaba al adulto. Del huevo, la larva y la pupa nadie les había hablado.</p>
            <p><b>Por eso escribí esta guía, como se la explico a un productor al pie de la planta.</b> Para la edición en español busqué lo que se ha publicado en Colombia, porque allá el trips citado es otro y prefiere el cogollo.</p>
            <details className={s.estrada}>
              <summary>Dónde he trabajado</summary>
              <dl>{c.trayectoria.map((i) => <div key={i.a}><dt>{i.a}</dt><dd>{i.t}</dd></div>)}</dl>
            </details>
          </div>
        </section>

        <section id="guia" className={s.guia}>
          <div className={s.larg}>
            <h2 data-r="">Abra la guía antes de comprar</h2>
            <p className={s.lead}>Son 36 páginas en PDF. Estas cuatro son de verdad, toque una para leerla.</p>
            <ul className={s.paginas}>
              {c.paginas.map((f, n) => (
                <li key={f.src} data-r="" style={ordem(n)}>
                  <button type="button" onClick={() => { setAmpliada(f); janela.current?.showModal(); }}>
                    <Image src={f.src} alt={f.alt} width={1075} height={1521} sizes="(min-width: 900px) 280px, 66vw" />
                    <span>{f.pedido}</span>
                  </button>
                </li>
              ))}
            </ul>
            <dialog ref={janela} className={s.janela} aria-label="Página de la guía ampliada" onClick={() => janela.current?.close()} onClose={() => setAmpliada(null)}>
              <button type="button">Cerrar</button>
              {ampliada && <Image src={ampliada.src} alt={ampliada.alt} width={1075} height={1521} sizes="(min-width: 900px) 760px, 160vw" />}
            </dialog>
            <h3 className={s.sub}>Lo que aprende, en orden</h3>
            <ol className={s.capitulos}>{c.capitulos.map((i) => (
              <li key={i.t} data-r=""><h4>{i.t}<span>p. {i.p}</span></h4><p>{i.d}</p></li>
            ))}</ol>
            {boton}
          </div>
        </section>

        <section className={s.paraQuem}>
          <div><h2 data-r="">Es para usted si</h2><ul>{c.sirve.map((t, n) => <li key={t} data-r="" style={ordem(n)}>{t}</li>)}</ul></div>
          <div><h2 data-r="">No la compre si</h2><ul>{c.noSirve.map((t, n) => <li key={t} data-r="" style={ordem(n)}>{t}</li>)}</ul></div>
        </section>

        <section id="checkout" className={s.oferta}>
          <div className={s.ofertaGrade}>
            <div>
              <h2 data-r="">Manejo del trips en maracuyá</h2>
              <ul className={s.itens}>
                <li>PDF de 36 páginas, edición en español de enero de 2027</li>
                <li>Cómo encontrar y contar el trips en cogollo, botón y flor</li>
                <li>Desde qué conteo actuar, según lo publicado en Colombia</li>
                <li>Plan de cuatro semanas para seguir en el lote</li>
                <li>Fichas para imprimir y anotar</li>
              </ul>
              <p className={s.garantia} data-r=""><ShieldCheck aria-hidden="true" /><b>30 días de garantía</b>¿La leyó y no le sirve para su finca? Pida la devolución de su dinero dentro de los 30 días. El riesgo es mío.</p>
            </div>
            <div className={s.caixa} data-r="">
              {portada(s.capaOferta)}
              <p className={s.preco}>{c.preco}</p>
              <p>Un solo pago, más US$ 0,99 de tarifa de servicio de Cakto. El valor en su moneda aparece antes de confirmar. Es un archivo PDF para leer en el celular, no llega un libro a su casa.</p>
              <button type="button" id="boton-compra" className={s.botao} onClick={irPagar}>Comprar la guía<ArrowRight aria-hidden="true" /></button>
              <p className={`${s.miudo} ${s.seguro}`}><Lock aria-hidden="true" />Pago procesado por Cakto. El acceso llega al correo de la compra, después de la confirmación.</p>
            </div>
          </div>
        </section>

        <section id="duvidas" className={s.duvidas}>
          <div>
            <h2 data-r="">Preguntas antes de comprar</h2>
            <a href={`mailto:${c.email}`}>Escribir al correo</a>
          </div>
          <div>{c.preguntas.map((q) => <details key={q.p}><summary>{q.p}</summary><p>{q.r}</p></details>)}</div>
        </section>

        <section className={s.final}>
          <Image src="/venda/lavoura-720.webp" alt="" fill sizes="100vw" />
          <h2 data-r="">Antes de echarse la bomba a la espalda otra vez, mire qué hay en el cogollo</h2>
          <p className={s.lead}>{c.preco}, con 30 días para pedir la devolución.</p>
          {boton}
        </section>
      </main>

      {barra && (
        <div className="barra-compra fixed bottom-[var(--aviso,0px)] inset-x-0 z-40 bg-white border-t border-[#d9ddd6] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] min-[900px]:hidden">
          <button type="button" onClick={verOferta} className="w-full min-h-14 rounded-xl bg-[#ffcb2e] text-[#1d2a10] font-bold text-base leading-tight cursor-pointer">{cta}</button>
        </div>
      )}

      <footer className={s.rodape}>
        <div className={s.larg}>
          <address>
            <span>Guía del trips en maracuyá</span>
            <Vendedor email={c.email} />
          </address>
          <div>
            <p>Material educativo. No reemplaza la etiqueta del producto ni al profesional habilitado en su país. Los resultados cambian según el lote, el clima y el manejo. Las fotos son de cultivos de Brasil. Las instituciones citadas no patrocinan esta guía.</p>
            <p>Fuentes: {c.fuentes.map((f) => <a key={f.u} href={f.u} target="_blank" rel="noopener noreferrer">{f.t}</a>)}</p>
            <p><a href="/es/privacidad">Política de privacidad</a> <a href="/es/terminos">Términos de uso</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
