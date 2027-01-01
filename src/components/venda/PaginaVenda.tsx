'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { Archivo } from 'next/font/google';
import { ArrowRight, BookOpen, Play, CalendarCheck, ClipboardList, Lock, RefreshCw, ScanSearch, ShieldCheck, Smartphone, Sprout } from 'lucide-react';
import * as c from '@/content/pagina-longa';
import s from './venda.module.css';
import { useMovimento } from './useMovimento';
import Vendedor from '@/components/Vendedor';
import { Conta, Lupa, Video } from './Interativos';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--archivo' });

const iconesCapitulos = [ScanSearch, ClipboardList, Sprout, RefreshCw, ShieldCheck, CalendarCheck];
const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP;
// Ordem de entrada dentro de um grupo.
const ordem = (i: number) => ({ '--i': i }) as React.CSSProperties;

type Props = {
  onVerOferta: () => void;
  onComprar: (e: React.MouseEvent) => void;
};

export default function PaginaVenda({ onVerOferta, onComprar }: Props) {
  const cta = `Quero o guia por ${c.preco}`;
  const raiz = useRef<HTMLDivElement>(null);
  useMovimento(raiz);
  const janela = useRef<HTMLDialogElement>(null);
  const cinema = useRef<HTMLDialogElement>(null);
  const fala = useRef<HTMLVideoElement>(null);
  const [ampliada, setAmpliada] = useState<c.Foto | null>(null);
  const botao = (texto = cta) => (
    <button type="button" className={s.botao} onClick={onVerOferta}>{texto}<ArrowRight aria-hidden="true" /></button>
  );
  const capa = (classe = '', prioridade = false) => {
    const alt = 'Capa do guia digital Controle de Trips no Maracujá';
    const sizes = '(min-width: 900px) 400px, 230px';
    return (
      <figure className={`${s.capa} ${classe}`}>
        {c.capa.pronta ? (
          <Image className={s.pronta} src={c.capa.src} alt={alt} width={c.capa.largura} height={c.capa.altura} priority={prioridade} sizes={sizes} />
        ) : (
          <div className={s.livro}>
            <div className={s.livroCorpo}>
              <span className={s.folhas} aria-hidden="true" />
              <div className={s.frente}><Image src={c.capa.src} alt={alt} fill priority={prioridade} sizes={sizes} /></div>
            </div>
          </div>
        )}
        <figcaption><Smartphone aria-hidden="true" />Guia digital em PDF</figcaption>
      </figure>
    );
  };
  const ouvir = () => { cinema.current?.showModal(); void fala.current?.play().catch(() => {}); };

  return (
    <div ref={raiz} className={`${archivo.variable} ${s.pagina}`}>
      <nav className={s.nav} aria-label="Seções da página">
        <strong>Maracujá Zero Pragas</strong>
        <a href="#porque">Por que ele volta</a>
        <a href="#guia">O que vem no guia</a>
        <a href="#quem">Quem escreveu</a>
        <a href="#duvidas">Dúvidas</a>
        <button type="button" onClick={onVerOferta}>{c.preco}</button>
        <i className={s.progresso} aria-hidden="true" />
      </nav>

      <header id="topo" className={s.topo}>
        <div className={s.topoTexto}>
          <h1 aria-label="Produtor, para de gastar dinheiro à toa com o trips">
            {/* linhas fixas: a troca de fonte não empurra o resto da página */}
            {[['Produtor,', 'para'], ['de', 'gastar'], ['dinheiro', 'à toa'], ['com', 'o', 'trips']].map((linha, l) => (
              <span key={l} className={s.linha} aria-hidden="true">
                {linha.map((p, i) => <React.Fragment key={p}><span className={s.palavra}><span className={l === 2 ? s.sol : ''} style={ordem(l * 2 + i)}>{p}</span></span>{' '}</React.Fragment>)}
              </span>
            ))}
          </h1>
          <p className={s.lead}>Você compra o mais caro, aplica, e com três dias o bicho tá lá de novo. Neste guia eu mostro por que ele volta e o que olhar na roça antes de botar a bomba nas costas outra vez.</p>
          {botao()}
          <button type="button" className={s.ouvir} onClick={ouvir}>
            <span><Image src="/venda/augusto.webp" alt="" fill sizes="64px" /><Play aria-hidden="true" /></span>
            <b>Prefere ouvir?</b>O Augusto conta em 42 segundos
          </button>
          <ul className={s.provas}>
            <li><BookOpen aria-hidden="true" />PDF de 36 páginas</li>
            <li><Smartphone aria-hidden="true" />Lê no celular</li>
            <li><ShieldCheck aria-hidden="true" />30 dias de garantia</li>
          </ul>
        </div>
        <div className={s.topoFoto}>
          <Image src="/venda-rua.webp" alt="Rua entre duas linhas de um pomar de maracujá" fill priority sizes="(min-width: 900px) 62vw, 100vw" />
        </div>
        {capa(s.capaTopo, true)}
      </header>

      <main>
        <section className={s.historia} aria-label="O que acontece na roça">
          {c.historia.map((f, i) => (
            <article key={f.t} className={f.escuro ? s.escuro : ''}>
              <div className={s.cena}>
                {f.video ? <Video src={f.video} poster={f.img} alt={f.alt} pos={f.pos} /> : <Image src={f.img} alt={f.alt} fill sizes="(min-width: 900px) 50vw, 130vw" style={{ objectPosition: f.pos }} />}
                {f.incerto && <small>Pode ser trips. Pode ser outra coisa.</small>}
              </div>
              <div className={s.fala}>
                {i === 0 ? <h2>{f.t}</h2> : <h3>{f.t}</h3>}
                <p>{f.d}</p>
              </div>
            </article>
          ))}
        </section>

        <section className={s.risquinhos}>
          <div>
            <h2 data-r="">Tá vendo esses risquinhos?</h2>
            <p className={s.lead}>Os três marcados são trips de verdade. Toque num círculo e chegue perto.</p>
            <Lupa />
          </div>
          <div className={s.noFruto}>
            <div className={s.foto}><Video src="/quiz/trips-no-fruto.mp4" poster="/quiz/trips-no-fruto.webp" alt="Trips andando na casca de um maracujá maduro" /></div>
            <p><b>No fruto maduro também.</b> Eu mesmo filmei, em 2024, na roça de um colega. De longe parece sujeira na casca.</p>
          </div>
        </section>

        <section className={s.virose}>
          <div className={s.larg}>
            <h2 data-r="">Mas nem tudo é trips não, moço</h2>
            <p className={s.lead}>Tem virose, tem outras coisas. E remédio pra um não resolve o outro. Antes de comprar este guia, confere qual é o seu caso.</p>
            <div className={s.casos}>
              {([['Trips', 'trips', '/venda/trips-na-flor.webp', 'Trips na flor do maracujá'], ['Virose', 'virose', '/venda/mosaico.webp', 'Folhas de maracujá com manchas de mosaico']] as const).map(([nome, k, src, alt]) => (
                <article key={k} data-r="">
                  <div className={s.foto}><Image src={src} alt={alt} fill sizes="(min-width: 900px) 45vw, 100vw" /></div>
                  <h3>{nome === 'Virose' ? 'Cara de virose' : 'Isto é trips'}</h3>
                  <dl>{c.comparacao.map((l) => <div key={l.o}><dt>{l.o}</dt><dd>{l[k]}</dd></div>)}</dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={s.erros}>
          <div className={s.larg}>
            <div className={s.causo}>
              <h2 data-r="">Aplicar sem saber é jogar dinheiro no chão</h2>
              <p>O vizinho falou que um produto era bom. Você foi lá e comprou. Ninguém pisou na sua roça pra ver o que tinha no pé.</p>
              <p>O produto podia até ser bom. Só que pegou uma parte do bicho, e o resto ficou no broto e no chão, esperando. Dali a uns dias parece que você deu vitamina pro trips.</p>
              <p><b>A culpa nem sempre tá no produto. Tá em aplicar sem olhar antes.</b></p>
            </div>
            <Conta preco={c.preco} />
          </div>
        </section>

        <section id="porque" className={s.ciclo}>
          <div className={s.cicloTopo}>
            <h2 data-r="">Por que ele volta</h2>
            <p className={s.lead}>O trips passa por quatro fases, e cada uma fica num lugar. Você só enxerga a última.</p>
          </div>
          <div className={s.trilha} data-r="">
            <svg className={s.ida} viewBox="0 -60 100 580" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9H48Q50 9 50 29V250" /><path d="M50 250V299H70Q72 299 72 279V250" /><path d="M72 250V29Q72 9 74 9H75" /></svg>
            <svg className={s.volta} viewBox="0 -60 100 580" preserveAspectRatio="none" aria-hidden="true"><path d="M75 9V-30Q75 -50 73 -50H2Q0 -50 0 -30V9" /></svg>
            <ol className={s.fases}>
              {c.fases.map((f, i) => <li key={f.t} style={ordem(i)} className={f.t === 'Pupa' ? s.solo : ''}><h3>{f.t}</h3><p>{f.d}</p></li>)}
            </ol>
            <p className={s.recomeca}><RefreshCw aria-hidden="true" />e começa tudo de novo</p>
          </div>
          <p className={s.linhaSolo} aria-hidden="true">Solo</p>
        </section>

        <section className={s.alcance}>
          <div className={s.larg}>
            <h2 data-r="">Mirou só no adulto? Três fases ficaram na roça</h2>
            <ul data-r="">{c.fases.map((f) => <li key={f.t} className={f.t === 'Adulto' ? s.pega : ''}><b>{f.t}</b><span>{f.t === 'Adulto' ? 'é o alvo' : 'fica na roça'}</span></li>)}</ul>
            <p className={s.lead}>Elas crescem, voam e começa tudo de novo. E você volta na revenda.</p>
            {botao('Quero entender as quatro fases')}
          </div>
        </section>

        <section id="quem" className={s.quem}>
          <div className={s.foto}><Image src="/venda-mao.webp" alt="Mão apontando frutos verdes em um pé de maracujá" fill sizes="(min-width: 900px) 45vw, 100vw" /></div>
          <div>
            <h2 data-r="">Eu sou o Augusto</h2>
            <p className={s.lead}>Técnico agropecuário, no campo desde 2006. Comecei de monitor de pragas em fazenda no oeste da Bahia.</p>
            <p>No fim de 2024 voltei pra região onde nasci. Meus colegas de infância plantavam maracujá, e todo mundo brigava com o trips.</p>
            <p>Fui pra roça com eles e olhei o que aplicavam. Só pegava o adulto. Do ovo, da ninfa e da pupa, ninguém nunca tinha falado pra eles.</p>
            <p>Fui explicando pra um, pra outro. Aí pensei: se aqui é assim, nas outras regiões também é. <b>Sentei e escrevi este guia, do jeito que eu explico na beira da roça.</b></p>
            <details className={s.estrada}>
              <summary>Por onde eu passei antes</summary>
              <dl>{c.trajetoria.map((i) => <div key={i.a}><dt>{i.a}</dt><dd>{i.t}</dd></div>)}</dl>
            </details>
          </div>
        </section>

        <section id="guia" className={s.guia}>
          <div className={s.larg}>
            <h2 data-r="">Abre o guia e olha antes de comprar</h2>
            <p className={s.lead}>São 36 páginas em PDF. Estas quatro são de verdade, toque em uma para ler.</p>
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
            <dialog ref={janela} className={s.janela} aria-label="Página do guia ampliada" onClick={() => janela.current?.close()} onClose={() => setAmpliada(null)}>
              <button type="button">Fechar</button>
              {ampliada && <Image src={ampliada.src} alt={ampliada.alt} width={1075} height={1521} sizes="(min-width: 900px) 760px, 160vw" />}
            </dialog>
            <h3 className={s.sub}>O que você aprende, na ordem</h3>
            <ul className={s.capitulos}>{c.capitulos.map((i, n) => {
              const Icone = iconesCapitulos[n];
              return <li key={i.t} data-r="" style={ordem(n % 3)}><Icone aria-hidden="true" /><h3>{i.t}</h3><p>{i.d}</p><small>Páginas {i.p}</small></li>;
            })}</ul>
            {botao()}
          </div>
        </section>

        <section className={s.paraQuem}>
          <div><h2 data-r="">É para você se</h2><ul>{c.serve.map((t, n) => <li key={t} data-r="" style={ordem(n)}>{t}</li>)}</ul></div>
          <div><h2 data-r="">Não compre se</h2><ul>{c.naoServe.map((t, n) => <li key={t} data-r="" style={ordem(n)}>{t}</li>)}</ul></div>
        </section>

        <section id="checkout" className={s.oferta}>
          <div className={s.ofertaGrade}>
            <div>
              <h2 data-r="">Guia Premium Trips no Maracujá</h2>
              <ul className={s.itens}>
                <li>PDF de 36 páginas, edição de dezembro de 2026</li>
                <li>Como achar o trips na ponteira, na flor e no fruto</li>
                <li>Onde cada fase fica e o que fazer com ela</li>
                <li>Plano de 4 semanas pra seguir na roça</li>
                <li>Fichas para imprimir e anotar</li>
              </ul>
              <p className={s.garantia} data-r=""><ShieldCheck aria-hidden="true" /><b>30 dias de garantia</b>Leu e achou que não serve pra sua roça? Pede o dinheiro de volta dentro de 30 dias. O risco fica comigo.</p>
            </div>
            <div className={s.caixa} data-r="">
              {capa(s.capaOferta)}
              <p className={s.preco}>{c.preco}</p>
              <p>Pagamento único. Com a taxa de {c.taxa} da Cakto, dá R$&nbsp;40,89. É um arquivo em PDF pra ler no celular, não chega livro em casa.</p>
              <button type="button" id="botao-compra-allpes" className={s.botao} onClick={onComprar}>Comprar o guia<ArrowRight aria-hidden="true" /></button>
              <p className={`${s.miudo} ${s.seguro}`}><Lock aria-hidden="true" />Pagamento processado pela Cakto. O acesso chega pelo e-mail da compra, depois da confirmação.</p>
            </div>
          </div>
          <div className={s.extras}>
            <h3>Guias extras, se você quiser</h3>
            <p>Você escolhe na hora do pagamento. O guia do trips funciona sem eles.</p>
            <ul>{c.extras.map((i, n) => <li key={i.t} data-r="" style={ordem(n)}><b>{i.t}</b><span>{i.d}</span><strong>+ {i.p}</strong></li>)}</ul>
          </div>
        </section>

        <section id="duvidas" className={s.duvidas}>
          <div>
            <h2 data-r="">Dúvidas antes de comprar</h2>
            {whatsapp && <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Estou com uma dúvida sobre o guia de trips no maracujá.')}`} target="_blank" rel="noopener noreferrer">Perguntar no WhatsApp</a>}
          </div>
          <div>{c.perguntas.map((q) => <details key={q.p}><summary>{q.p}</summary><p>{q.r}</p></details>)}</div>
        </section>

        <section className={s.final}>
          <h2 data-r="">Antes de botar a bomba nas costas de novo, descobre o que tá no pé</h2>
          <p className={s.lead}>{c.preco}, com 30 dias para pedir o dinheiro de volta.</p>
          {botao()}
        </section>
      </main>

      <dialog ref={cinema} className={s.cinema} aria-label="Vídeo do Augusto" onClick={(e) => { if (e.target === cinema.current) cinema.current?.close(); }} onClose={() => fala.current?.pause()}>
        <button type="button" onClick={() => cinema.current?.close()}>Fechar</button>
        <video ref={fala} src="/venda/augusto-42s.mp4" poster="/venda/augusto.webp" controls playsInline preload="none" />
        <button type="button" className={s.botao} onClick={() => { cinema.current?.close(); onVerOferta(); }}>{cta}</button>
      </dialog>

      <footer className={s.rodape}>
        <div className={s.larg}>
          <address>
            <span>Maracujá Zero Pragas</span>
            <Vendedor email={c.email} />
          </address>
          <div>
            <p>Material educativo. Não substitui o receituário agronômico. Defensivos só com receita de profissional habilitado. Os resultados variam conforme a lavoura, o clima e o manejo.</p>
            <p><a href="/privacidade">Política de Privacidade</a> <a href="/termos">Termos de Uso</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
}
