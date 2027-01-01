'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { Archivo } from 'next/font/google';
import { ArrowRight, BookOpen, CalendarCheck, ClipboardList, Layers, Lock, NotebookPen, RefreshCw, ScanSearch, ShieldCheck, Smartphone, Sprout } from 'lucide-react';
import * as c from '@/content/pagina-longa';
import s from './venda.module.css';
import { useMovimento } from './useMovimento';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--archivo' });

const iconesCapitulos = [ScanSearch, ClipboardList, Sprout, RefreshCw, ShieldCheck, CalendarCheck];
const iconesUso = [Smartphone, Sprout, Layers, NotebookPen];
// Ordem de entrada dentro de um grupo.
const ordem = (i: number) => ({ '--i': i }) as React.CSSProperties;

type Props = {
  previa: boolean;
  onVerOferta: () => void;
  onComprar: (e: React.MouseEvent) => void;
};

export default function PaginaVenda({ previa, onVerOferta, onComprar }: Props) {
  const cta = `Quero o guia por ${c.preco}`;
  const raiz = useRef<HTMLDivElement>(null);
  useMovimento(raiz);
  const janela = useRef<HTMLDialogElement>(null);
  const [ampliada, setAmpliada] = useState<c.Foto | null>(null);
  const botao = (texto = cta) => (
    <button type="button" className={s.botao} onClick={onVerOferta}>{texto}<ArrowRight aria-hidden="true" /></button>
  );
  const foto = (f: c.Foto, classe = '', tamanho = '(min-width: 900px) 40vw, 100vw') =>
    f.src ? (
      <div key={f.pedido} data-r="" className={`${s.foto} ${classe}`}><Image src={f.src} alt={f.alt} fill sizes={tamanho} /></div>
    ) : previa ? (
      <div key={f.pedido} data-r="" className={`${s.vaga} ${classe}`}><strong>Espaço para foto</strong>{f.pedido}</div>
    ) : null;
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
  const temFotos = (lista: c.Foto[]) => previa || lista.some((f) => f.src);
  const campo = (valor: string, nome: string) => valor || <mark className={s.falta}>{nome}: a preencher</mark>;

  return (
    <div ref={raiz} className={`${archivo.variable} ${s.pagina}`}>
      <nav className={s.nav} aria-label="Seções da página">
        <strong>Maracujá Zero Pragas</strong>
        <a href="#porque">Por que volta</a>
        <a href="#guia">O que vem no guia</a>
        <a href="#quem">Quem escreveu</a>
        <a href="#duvidas">Dúvidas</a>
        <button type="button" onClick={onVerOferta}>{c.preco}</button>
        <i className={s.progresso} aria-hidden="true" />
      </nav>

      <header id="topo" className={s.topo}>
        <div className={s.topoTexto}>
          <h1 aria-label="Pare de jogar dinheiro fora com o trips">
            {['Pare', 'de', 'jogar', 'dinheiro', 'fora', 'com', 'o', 'trips'].map((p, i) => (
              <React.Fragment key={p}><span className={s.palavra} aria-hidden="true"><span className={i > 4 ? s.sol : ''} style={ordem(i)}>{p}</span></span>{' '}</React.Fragment>
            ))}
          </h1>
          <p className={s.lead}>Você aplica, melhora uns dias e a praga volta. Este guia mostra as quatro fases do trips no maracujá e como decidir o manejo olhando a sua própria lavoura.</p>
          {botao()}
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
        <section className={s.sinais}>
          <div className={s.duplaFoto}>
            <figure data-r="">
              <div className={s.foto}><Image src="/travamento-ponteiras.jpg" alt="Mão segurando uma ponteira de maracujazeiro com folhas novas enroladas" fill sizes="(min-width: 900px) 30vw, 60vw" /></div>
              <figcaption>Ponteira com folha enrolada. Pode ser trips, e pode não ser.</figcaption>
            </figure>
            <figure data-r="">
              <div className={s.foto}><Image src="/frutos-manchados.jpg" alt="Frutos verdes de maracujá com manchas claras na casca" fill sizes="(min-width: 900px) 22vw, 40vw" /></div>
              <figcaption>Casca manchada também tem mais de uma causa.</figcaption>
            </figure>
          </div>
          <div>
            <h2 data-r="">Isso está acontecendo na sua lavoura?</h2>
            <ul>{c.sinais.map((i, n) => <li key={i.t} data-r="" style={ordem(n)}><h3>{i.t}</h3><p>{i.d}</p></li>)}</ul>
            <p className={s.fecho}>Se você reconheceu dois ou mais, vale investigar o trips antes da próxima compra.</p>
          </div>
        </section>

        <section className={s.erros}>
          <div className={s.larg}>
            <div className={s.fixo}>
            <h2 data-r="">Cinco erros que fazem você pagar duas vezes</h2>
            <p className={s.lead}>O gasto não está só no produto. Está no combustível, na diária, na água e no fruto que perde valor enquanto a praga continua lá.</p>
            </div>
            <ol>{c.erros.map((i) => <li key={i.t} data-r=""><h3>{i.t}</h3><p>{i.d}</p></li>)}</ol>
          </div>
        </section>

        <section id="porque" className={s.ciclo}>
          <div className={s.cicloTopo}>
            <h2 data-r="">Por que o trips volta</h2>
            <p className={s.lead}>Ele não é um problema só. São quatro fases, em lugares diferentes, e cada uma pede um olhar diferente.</p>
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
            <h2 data-r="">Quando você mira só no adulto, sobram três fases</h2>
            <ul data-r="">{c.fases.map((f) => <li key={f.t} className={f.t === 'Adulto' ? s.pega : ''}><b>{f.t}</b><span>{f.t === 'Adulto' ? 'é o alvo' : 'fica na lavoura'}</span></li>)}</ul>
            <p className={s.lead}>Por isso parece que o produto falhou. Muitas vezes ele só encontrou uma parte da praga.</p>
            {botao('Quero entender as quatro fases')}
          </div>
        </section>

        <section className={s.teste}>
          <div>
            <h2 data-r="">Faça este teste hoje, de graça</h2>
            <p className={s.lead}>Você não precisa comprar nada para começar. Precisa de uma folha de papel branco.</p>
            <ol>{c.passosTeste.map((p, n) => <li key={p} data-r="" style={ordem(n)}>{p}</li>)}</ol>
            <p>Achou? O guia ensina a transformar essa contagem em decisão: agir agora ou esperar. Não achou? Olhe de novo na semana que vem antes de gastar.</p>
          </div>
          {foto(c.fotos.teste)}
        </section>

        <section className={s.virose}>
          <div className={s.larg}>
            <h2 data-r="">Trips não é virose</h2>
            <p className={s.lead}>Muita gente trata um achando que é o outro. Antes de comprar o guia, confira qual é o seu caso.</p>
            <table>
              <thead><tr><td /><th scope="col">Trips</th><th scope="col">Virose do endurecimento</th></tr></thead>
              <tbody>{c.comparacao.map((l) => <tr key={l.o} data-r=""><th scope="row">{l.o}</th><td data-l="Trips">{l.trips}</td><td data-l="Virose">{l.virose}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section id="guia" className={s.guia}>
          <div className={s.larg}>
            <h2 data-r="">O que vem nas 36 páginas</h2>
            <ul className={s.capitulos}>{c.capitulos.map((i, n) => {
              const Icone = iconesCapitulos[n];
              return <li key={i.t} data-r="" style={ordem(n % 3)}><Icone aria-hidden="true" /><h3>{i.t}</h3><p>{i.d}</p><small>Páginas {i.p}</small></li>;
            })}</ul>
            <h3 className={s.sub}>Veja por dentro</h3>
            <p>Páginas de verdade do guia. Toque em uma para ler.</p>
            <ul className={s.paginas}>
              {c.fotos.paginas.map((f, n) => (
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
            <h3 className={s.sub}>Como usar na roça</h3>
            <ol className={s.uso}>{c.uso.map((i, n) => {
              const Icone = iconesUso[n];
              return <li key={i.t} data-r="" style={ordem(n)}><Icone aria-hidden="true" /><b>{i.t}</b>{i.d}</li>;
            })}</ol>
            {botao()}
          </div>
        </section>

        {temFotos(c.fotos.galeria) && (
          <section className={s.galeria} aria-label="Fotos de lavoura">
            {c.fotos.galeria.map((f) => foto(f, '', '(min-width: 900px) 50vw, 100vw'))}
          </section>
        )}

        <section className={s.paraQuem}>
          <div><h2 data-r="">É para você se</h2><ul>{c.serve.map((t, n) => <li key={t} data-r="" style={ordem(n)}>{t}</li>)}</ul></div>
          <div><h2 data-r="">Não compre se</h2><ul>{c.naoServe.map((t, n) => <li key={t} data-r="" style={ordem(n)}>{t}</li>)}</ul></div>
        </section>

        <section id="quem" className={s.quem}>
          <div className={s.foto}><Image src="/venda-mao.webp" alt="Mão apontando frutos verdes em um pé de maracujá" fill sizes="(min-width: 900px) 45vw, 100vw" /></div>
          <div>
            <h2 data-r="">Escrito por quem vem do campo</h2>
            <p className={s.lead}>Sou técnico agropecuário e trabalho no agro desde 2006.</p>
            <p>Quando voltei para a minha região, encontrei colegas de infância plantando maracujá e brigando com o trips. Olhando o que eles aplicavam, vi que os produtos miravam o adulto. Ninguém tinha explicado as outras fases.</p>
            <p>Comecei a orientar um e outro. Depois pensei que produtores de outros lugares deviam ter o mesmo problema. Foi daí que nasceu este guia, na linguagem de quem planta.</p>
            <dl>{c.trajetoria.map((i, n) => <div key={i.a} data-r="" style={ordem(n)}><dt>{i.a}</dt><dd>{i.t}</dd></div>)}</dl>
          </div>
        </section>

        <section id="checkout" className={s.oferta}>
          <div className={s.ofertaGrade}>
            <div>
              <h2 data-r="">Guia Premium Trips no Maracujá</h2>
              <ul className={s.itens}>
                <li>PDF de 36 páginas, edição de dezembro de 2026</li>
                <li>Sinais na ponteira, na flor e no fruto</li>
                <li>As quatro fases e o manejo de cada uma</li>
                <li>Plano de 4 semanas</li>
                <li>Fichas para imprimir e anotar</li>
              </ul>
              <p className={s.garantia} data-r=""><ShieldCheck aria-hidden="true" /><b>30 dias de garantia</b>Leu e achou que não serve para você? Peça o dinheiro de volta dentro de 30 dias.</p>
            </div>
            <div className={s.caixa} data-r="">
              {capa(s.capaOferta)}
              <p className={s.preco}>{c.preco}</p>
              <p>Você recebe o arquivo em PDF, não um livro impresso. Pagamento único. A Cakto soma {c.taxa} de taxa de serviço.</p>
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
            {c.vendedor.whatsapp ? (
              <a href={`https://wa.me/${c.vendedor.whatsapp}`} target="_blank" rel="noopener noreferrer">Perguntar no WhatsApp</a>
            ) : previa && <mark className={s.falta}>Botão do WhatsApp: falta o número completo</mark>}
          </div>
          <div>{c.perguntas.map((q) => <details key={q.p}><summary>{q.p}</summary><p>{q.r}</p></details>)}</div>
        </section>

        <section className={s.final}>
          <h2 data-r="">Antes da próxima aplicação, saiba o que está no pé</h2>
          <p className={s.lead}>{c.preco}, com 30 dias para pedir o dinheiro de volta.</p>
          {botao()}
        </section>
      </main>

      <footer className={s.rodape}>
        <div className={s.larg}>
          <address>
            <b>Quem vende</b>
            <span>{campo(c.vendedor.nome, 'Nome ou razão social')}</span>
            <span>{campo(c.vendedor.documento, 'CPF ou CNPJ')}</span>
            <span>{campo(c.vendedor.endereco, 'Endereço')}</span>
            <span>{campo(c.vendedor.whatsapp, 'WhatsApp')}</span>
            <span>{c.vendedor.email}</span>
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
