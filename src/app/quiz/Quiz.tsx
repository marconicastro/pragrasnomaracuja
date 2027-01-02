'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { hasConsent } from '@/lib/advancedDataPersistence';
import Vendedor from '@/components/Vendedor';
import { aberturas, fases, fotos, paginasGuia, passosConsultoria, passosManejo, passosTeste, perguntas, sadiaVirose, video, type Foto, type Opcao, type Pergunta } from '@/content/quiz';
import { isTrackingDisabled } from '@/lib/trackingGuard';
import css from './quiz.module.css';

type Chave = keyof typeof perguntas;
type Tela = 'ini' | Chave | 'inseto' | 'resposta' | 'ciclo' | 'manejo' | 'plano' | 'fim' | 'outro' | 'virose';
// seguir: chegou com virose ou outro problema, mas contou que também viu o trips.
type Caso = { r: Partial<Record<Chave, string[]>>; seguir: boolean };

const BLOCOS: { nome: string; telas: Tela[] }[] = [
  { nome: 'Sua roça', telas: ['sinais', 'outro', 'virose', 'viu', 'inseto', 'fase', 'pes', 'acompanha'] },
  { nome: 'O motivo', telas: ['aplicou', 'compra', 'tres', 'gasto', 'resposta', 'palpite', 'ciclo', 'tentou'] },
  { nome: 'O que fazer', telas: ['manejo', 'plano', 'sadia', 'quer', 'fim'] },
];
const FUNDO: Partial<Record<Tela, string>> = { ini: css.mata, resposta: css.alerta, ciclo: css.lima, manejo: css.flor, plano: css.flor, virose: css.flor };

// Liga o que a pessoa viu depois de aplicar ao ciclo que acabou de testar.
const VOLTA: Record<string, string> = {
  pior: ' Por isso dá a impressão de que você aplicou e piorou.',
  igual: ' Por isso dá a impressão de que o produto não fez nada.',
  voltou: ' Foi o que você viu: diminuiu e depois voltou.',
  ok: ' Por isso, mesmo controlado, continue olhando toda semana.',
};

const ehPergunta = (t: Tela): t is Chave => t in perguntas;
const marcou = (c: Caso, p: Chave, id: string) => !!c.r[p]?.includes(id);
const escolhidas = (c: Caso, p: Chave): Opcao[] => (perguntas[p] as Pergunta).opcoes.filter((o) => marcou(c, p, o.id));
const viroseSo = (c: Caso) => !!c.r.sinais?.length && c.r.sinais.every((s) => s === 'duro' || s === 'mosaico');
/** Chegou com virose ou outro problema: segue para a consultoria, sem as telas do trips nem a oferta do guia. */
const semTrips = (c: Caso) => !c.seguir && (viroseSo(c) || marcou(c, 'sinais', 'outro'));

function proxima(t: Tela, c: Caso): Tela {
  switch (t) {
    case 'ini': return 'sinais';
    case 'sinais':
      if (!semTrips(c)) return 'viu';
      return viroseSo(c) ? 'virose' : 'outro';
    case 'outro':
    case 'virose': return semTrips(c) ? 'fase' : 'viu';
    case 'viu': return 'inseto';
    case 'inseto': return 'fase';
    case 'fase': return 'pes';
    case 'pes': return 'acompanha';
    case 'acompanha': return semTrips(c) ? 'tentou' : 'aplicou';
    case 'tentou': return 'plano';
    case 'plano': return 'sadia';
    case 'aplicou': return marcou(c, 'aplicou', 'nao') ? 'palpite' : 'compra';
    case 'compra': return 'tres';
    case 'tres': return 'gasto';
    case 'gasto': return 'resposta';
    case 'resposta': return 'palpite';
    case 'palpite': return 'ciclo';
    case 'ciclo': return 'manejo';
    case 'manejo': return 'sadia';
    case 'sadia': return semTrips(c) ? 'fim' : 'quer';
    case 'quer': return 'fim';
    default: return 'fim';
  }
}

/** Voltar e avançar pelo navegador pode cair numa tela cujas respostas se perderam ou mudaram. */
function alcancavel(alvo: Tela, c: Caso) {
  for (let t: Tela = 'ini'; ; t = proxima(t, c)) {
    if (t === alvo) return true;
    // Quem disse "também vi o trips" passou antes por uma destas telas.
    if (t === 'sinais' && c.seguir && (alvo === 'virose' || alvo === 'outro')) return true;
    if (t === 'fim' || (ehPergunta(t) && !c.r[t]?.length)) return false;
  }
}

const juntar = (itens: string[]) => (itens.length > 1 ? `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}` : itens[0]);

/** A primeira linha diz o que a pessoa quer: é a que aparece na lista de conversas do WhatsApp. */
function montarMensagem(c: Caso) {
  const frase = (p: Chave) => escolhidas(c, p)[0]?.frase ?? '';
  const naRoca = `Na roça: ${juntar(escolhidas(c, 'sinais').map((o) => o.frase))}.`;
  const tamanho = `Tenho ${frase('pes')}, ${frase('fase')}.`;
  if (semTrips(c)) {
    return ['Oi, Augusto! Estou interessado na sua consultoria. Meu problema pode não ser trips.', naRoca, tamanho, frase('tentou')].join('\n');
  }
  return [
    `Oi, Augusto! ${frase('quer')}`,
    `${naRoca} ${frase('viu')}`,
    tamanho,
    marcou(c, 'aplicou', 'nao') ? frase('aplicou') : frase('tres'),
  ].join('\n');
}

/** Código curto do anúncio, lido do link (utm_content), para saber no WhatsApp de onde a pessoa veio. */
function codigoDoAnuncio() {
  const anuncio = new URLSearchParams(window.location.search).get('utm_content') ?? '';
  if (anuncio === 'video_dinheiro_a_toa') return 'V1';
  if (anuncio === 'video_besta') return 'V2';
  const imagem = anuncio.match(/^img0?(\d+)_/);
  return imagem ? `F${imagem[1]}` : '';
}

// Nomes próprios no começo e no fim: o "Lead" do pixel já é da página de vendas.
type Etapa = Tela | 'whatsapp' | 'direto' | 'ficou-3s' | 'ficou-10s' | 'encostou' | 'erro';
const EVENTOS_META: Partial<Record<Etapa, [string, string]>> = {
  sinais: ['trackCustom', 'QuizComecou'],
  fim: ['trackCustom', 'QuizTerminou'],
  whatsapp: ['track', 'Contact'],
  direto: ['track', 'Contact'],
};
const naFila: [string, string, string][] = [];

/** Conta por onde a pessoa passou, sem cookies (Vercel Web Analytics), e avisa a Meta das etapas acima. Não envia as respostas. */
function medir(etapa: Etapa) {
  if (isTrackingDisabled()) return;
  const w = window as unknown as {
    va?: (tipo: string, dados: Record<string, string>) => void;
  };
  const path = `/quiz/${etapa}`;
  w.va?.('pageview', { route: path, path });
  const evento = EVENTOS_META[etapa];
  const id = `quiz_${etapa}_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  if (evento) naFila.push([...evento, id]);
  // O toque também vai pelo servidor, com o mesmo id, caso o WhatsApp abra antes de o pixel terminar.
  if ((etapa === 'whatsapp' || etapa === 'direto') && hasConsent('marketing')) navigator.sendBeacon('/api/quiz-contato', id);
  esvaziarFila();
}

/** O pixel só existe depois do aceite de cookies e demora a carregar. Até lá, o evento espera na página. */
function esvaziarFila() {
  const { fbq } = window as unknown as { fbq?: (acao: string, evento: string, dados: object, opcoes: { eventID: string }) => void };
  if (!hasConsent('marketing')) return false;
  if (fbq) for (const [acao, nome, eventID] of naFila.splice(0)) fbq(acao, nome, {}, { eventID });
  return !!fbq;
}

export default function Quiz({ codigo: entrada, fontClass, whatsapp, previa }: { codigo: string; fontClass: string; whatsapp: string; previa: boolean }) {
  const [pedida, setPedida] = useState<Tela>('ini');
  const [caso, setCaso] = useState<Caso>({ r: {}, seguir: false });
  const [aplicacao, setAplicacao] = useState<0 | 1 | 2>(0);
  const [voltando, setVoltando] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const medidas = useRef(new Set<string>());
  const passo = useRef(0);
  const pausa = useRef(0);

  const medirUmaVez = useCallback((etapa: Etapa) => {
    if (medidas.current.has(etapa)) return;
    medidas.current.add(etapa);
    medir(etapa);
  }, []);

  // O botão voltar do celular volta uma tela, em vez de sair do quiz.
  useEffect(() => {
    const aoVoltar = (e: PopStateEvent) => {
      window.clearTimeout(pausa.current);
      pausa.current = 0;
      const n = (e.state?.passo as number) ?? 0;
      setVoltando(n < passo.current);
      passo.current = n;
      setPedida((e.state?.quiz as Tela) || 'ini');
      window.scrollTo(0, 0);
    };
    // Ao recarregar no meio, as respostas se perdem: recomeça do início.
    window.history.replaceState({ ...window.history.state, quiz: 'ini', passo: 0 }, '');
    window.addEventListener('popstate', aoVoltar);
    return () => window.removeEventListener('popstate', aoVoltar);
  }, []);

  // Código do anúncio para a mensagem de quem prefere chamar direto.
  const [anuncio, setAnuncio] = useState('');
  useEffect(() => setAnuncio(codigoDoAnuncio()), []);

  // Aceitou os cookies: manda o que estava esperando assim que o pixel carregar, sem depender do próximo toque.
  useEffect(() => {
    let relogio = 0;
    const aoDecidir = () => {
      window.clearInterval(relogio);
      if (!hasConsent('marketing')) return;
      let vezes = 0;
      relogio = window.setInterval(() => { if (esvaziarFila() || ++vezes > 60) window.clearInterval(relogio); }, 500);
    };
    window.addEventListener('consent-changed', aoDecidir);
    return () => { window.clearInterval(relogio); window.removeEventListener('consent-changed', aoDecidir); };
  }, []);

  // Separa quem abriu sem querer de quem olhou e não quis: 3 e 10 segundos com a página à vista, e o primeiro toque.
  useEffect(() => {
    const olhou = (e: Etapa) => () => { if (document.visibilityState === 'visible') medirUmaVez(e); };
    const t3 = window.setTimeout(olhou('ficou-3s'), 3000);
    const t10 = window.setTimeout(olhou('ficou-10s'), 10000);
    const encostou = () => medirUmaVez('encostou');
    window.addEventListener('pointerdown', encostou, { once: true });
    // Erro do próprio site, por aparelho: mostra se a página trava em algum celular. Erros do app que abriu a página não contam.
    const falhou = (e: ErrorEvent) => { if (e.filename?.includes('/_next/')) medirUmaVez('erro'); };
    window.addEventListener('error', falhou);
    return () => { window.clearTimeout(t3); window.clearTimeout(t10); window.removeEventListener('pointerdown', encostou); window.removeEventListener('error', falhou); };
  }, [medirUmaVez]);

  const tela: Tela = alcancavel(pedida, caso) ? pedida : 'ini';

  useEffect(() => {
    if (tela === 'ini') return;
    titulo.current?.focus({ preventScroll: true });
    // O aviso de cookies só aparece daqui em diante. Antes dele, nenhum cookie é usado.
    window.dispatchEvent(new Event('quiz-comecou'));
  }, [tela]);

  const avancar = (c: Caso = caso) => {
    const t = proxima(tela, c);
    passo.current += 1;
    window.history.pushState({ ...window.history.state, quiz: t, passo: passo.current }, '');
    medirUmaVez(t);
    setVoltando(false);
    setAplicacao(0);
    setCaso(c);
    setPedida(t);
    window.scrollTo(0, 0);
  };

  const escolher = (p: Chave, o: Opcao) => {
    const atual = caso.r[p] ?? [];
    const { varias, opcoes }: Pergunta = perguntas[p];
    if (!varias) {
      // Mostra a opção marcada por um instante e passa sozinho. Toque repetido não pula tela.
      if (pausa.current) return;
      const novo = { ...caso, r: { ...caso.r, [p]: [o.id] } };
      setCaso(novo);
      pausa.current = window.setTimeout(() => { pausa.current = 0; avancar(novo); }, 260);
      return;
    }
    const sozinhas = opcoes.filter((x) => x.sozinha).map((x) => x.id);
    const nova = atual.includes(o.id)
      ? atual.filter((x) => x !== o.id)
      : o.sozinha ? [o.id] : [...atual.filter((x) => !sozinhas.includes(x)), o.id];
    setCaso({ ...caso, seguir: p === 'sinais' ? false : caso.seguir, r: { ...caso.r, [p]: nova } });
  };

  const semTer = () => avancar({ ...caso, seguir: false });
  const tambemVi = () => avancar({ ...caso, seguir: true });

  const pergunta: Pergunta | null = ehPergunta(tela) ? perguntas[tela] : null;
  const tres = escolhidas(caso, 'tres')[0];
  const bloco = BLOCOS.findIndex((b) => b.telas.includes(tela));
  const codigo = tela === 'fim' ? codigoDoAnuncio() : '';
  const mensagem = tela === 'fim' ? montarMensagem(caso) + (codigo && `\nRef: ${codigo}`) : '';
  const abertura = aberturas[entrada];
  const comVideo = !!video.src && !semTrips(caso);
  const h1 = { ref: titulo, tabIndex: -1 };
  const continuar = (texto = 'Continuar') => (
    <div className={css.pe}><button type="button" className={css.botao} onClick={() => avancar()}>{texto}</button></div>
  );

  return (
    <div className={`${fontClass} ${css.quiz} ${FUNDO[tela] ?? css.claro}`}>
      {tela !== 'ini' && (
        <div className={css.topo}>
          <button type="button" aria-label="Voltar" onClick={() => window.history.back()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          {bloco >= 0 && (
            <ol aria-label="Etapas do quiz">
              {BLOCOS.map((b, i) => {
                const feito = i < bloco ? 1 : i > bloco ? 0 : (b.telas.indexOf(tela) + 1) / b.telas.length;
                return (
                  <li key={b.nome} aria-current={i === bloco ? 'step' : undefined}>
                    <i><b style={{ transform: `scaleX(${feito})` }} /></i>{b.nome}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}

      <main key={tela} className={`${css.tela} ${voltando ? css.volta : css.vai} ${tela === 'ini' ? css.inicio : ''}`}>
        {tela === 'ini' && (
          <>
            <div className={`${css.ceu} ${abertura.capa ? '' : css.perto}`}><Movimento key={abertura.foto.src} foto={abertura.foto} depois /></div>
            <div className={css.chamada}>
              <h1 {...h1} aria-label={abertura.linhas.join(' ')}>
                {abertura.linhas.map((linha, i) => <span key={linha} className={i === abertura.destaque ? css.destaque : undefined} aria-hidden="true">{linha}</span>)}
              </h1>
              <div>
                <div className={abertura.capa ? css.comCapa : undefined}>
                  {abertura.capa && <Figura src={fotos.guia.src} alt={fotos.guia.alt} />}
                  <h2>{abertura.pergunta}</h2>
                </div>
                <div className={css.respostas}>
                  {abertura.respostas.map((o) => (
                    <button key={o.texto} type="button" onClick={() => avancar(o.marca ? { ...caso, r: { ...caso.r, sinais: [o.marca] } } : caso)}>{o.texto}</button>
                  ))}
                </div>
                <p className={css.nota}>Eu sou o Augusto, técnico agropecuário. Responda e a gente conversa no WhatsApp. Se preferir, <a className={css.link} href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Oi, Augusto! Vi o seu anúncio e quero falar sobre o meu maracujá.${anuncio && `\nRef: ${anuncio}`}`)}`} onClick={() => medirUmaVez('direto')}>chame direto</a>.</p>
              </div>
            </div>
          </>
        )}

        {pergunta && ehPergunta(tela) && (
          <>
            <h1 {...h1}>{tela === 'sadia' && semTrips(caso) && viroseSo(caso) ? sadiaVirose : pergunta.titulo}</h1>
            {pergunta.ajuda && <p>{pergunta.ajuda}</p>}
            {pergunta.foto && <div className={`${css.cena} ${tela === 'sadia' ? css.alta : ''}`}><Retrato foto={pergunta.foto} previa={previa} />{pergunta.foto.legenda && <p className={css.nota}>{pergunta.foto.legenda}</p>}</div>}
            <div className={`${css.opcoes} ${pergunta.varias ? css.varias : ''} ${pergunta.opcoes.length === 2 ? css.dupla : ''}`}>
              {pergunta.opcoes.map((o, i) => (
                <button key={o.id} type="button" style={{ '--i': i } as React.CSSProperties} aria-pressed={marcou(caso, tela, o.id)} onClick={() => escolher(tela, o)}>
                  {o.foto && <Retrato foto={o.foto} previa={previa} pequena />}
                  <span>{o.texto}{o.detalhe && <small>{o.detalhe}</small>}</span>
                </button>
              ))}
            </div>
            {tela === 'quer' && <PorDentro />}
            {pergunta.nota && <p className={css.nota}>{pergunta.nota}</p>}
            {pergunta.varias && (
              <div className={css.pe}><button type="button" className={css.botao} disabled={!caso.r[tela]?.length} onClick={() => avancar()}>Continuar</button></div>
            )}
          </>
        )}

        {tela === 'inseto' && (
          <>
            {marcou(caso, 'viu', 'muito') || marcou(caso, 'viu', 'pouco') ? (
              <>
                <h1 {...h1}>Pequeno assim, e faz esse estrago</h1>
                <p>Ele fica escondido na flor e na ponteira, raspando o que ia virar fruto.</p>
                <Lupa />
                <p>Quando a ponteira trava, ele já está ali há um tempo.</p>
              </>
            ) : (
              <>
                <h1 {...h1}>Dá para ver o trips com uma folha branca</h1>
                <ol className={css.passos}>{passosTeste.map((p) => <li key={p}>{p}</li>)}</ol>
                <Lupa baixa />
                <p>Repita em pelo menos 10 pontos. Se não cair nenhum, o problema pode ser outro.</p>
              </>
            )}
            {continuar()}
          </>
        )}

        {tela === 'resposta' && tres && (
          <>
            <h1 {...h1}>{tres.resposta?.t}</h1>
            <p>{tres.resposta?.d}</p>
            <ul className={css.erros}>
              {[{ t: 'O que você vê é só o adulto', d: 'Se tem adulto na roça, é bem provável que tenha ovo, ninfa e pupa também.' },
                ...(['compra', 'acompanha', 'gasto'] as const).flatMap((p) => escolhidas(caso, p).map((o) => o.resposta)).filter(Boolean).slice(0, 2),
              ].map((x, i) => x && <li key={x.t} style={{ '--i': i } as React.CSSProperties}><b>{x.t}</b>{x.d}</li>)}
            </ul>
            {tres.id !== 'ok' && <p className={css.nota}>Calda que não chegou na flor e trips resistente ao produto também causam isso.</p>}
            {continuar('Ver como o trips vive')}
          </>
        )}

        {tela === 'ciclo' && (
          <>
            <h1 {...h1}>{['O adulto você vê. E o ovo, a ninfa e a pupa?', 'Parece que resolveu', '3 dias depois, tem trips de novo'][aplicacao]}</h1>
            <ul className={css.fases} data-aplicacao={aplicacao}>
              {fases.map((f, i) => (
                <li key={f.nome} className={f.solo ? css.solo : undefined} data-adulto={i === 0 || undefined}>
                  <span><b>{f.nome}</b>{f.texto}</span>
                  <em key={aplicacao}>{[null, f.depois, f.dias][aplicacao]}</em>
                </li>
              ))}
            </ul>
            <div aria-live="polite">
              {aplicacao === 0 && <p>Na mesma roça tem trips nas quatro fases. Faça o teste: aplique na planta e veja quem sobra.</p>}
              {aplicacao === 1 && <p>Você bate a mão na ponteira e cai menos trips. Só que o ovo e a pupa continuam na roça.</p>}
              {aplicacao === 2 && (
                <p><strong>{marcou(caso, 'palpite', 'nao') ? 'Você acertou: uma aplicação não pega todas as fases.' : 'Não pega todo: uma aplicação deixa fase para trás.'}</strong> A que ficou vai virando adulto.{!marcou(caso, 'aplicou', 'nao') && tres && VOLTA[tres.id]}</p>
              )}
            </div>
            {aplicacao === 2 && <p className={css.nota}>Desenho simplificado. O tempo de cada fase muda com o calor.</p>}
            {aplicacao === 2 ? continuar() : (
              <div className={css.pe}><button type="button" className={css.botao} onClick={() => setAplicacao(aplicacao === 0 ? 1 : 2)}>{aplicacao === 0 ? 'Aplicar a calda' : 'Passar 3 dias'}</button></div>
            )}
          </>
        )}

        {tela === 'manejo' && (
          <>
            <h1 {...h1}>O que tem que ser feito, nesta ordem</h1>
            <ol className={css.passos}>{passosManejo.map((p) => <li key={p.t}><span><b>{p.t}</b>{p.d}</span></li>)}</ol>
            <p className={css.nota}>Defensivo só com receita de profissional habilitado e registro para trips no maracujá.</p>
            {continuar()}
          </>
        )}

        {tela === 'fim' && (
          <>
            <h1 {...h1}>{semTrips(caso) ? 'Antes de gastar de novo, me mostra a sua roça' : 'Antes da próxima aplicação, me mostra a sua roça'}</h1>
            {comVideo
              ? <video className={css.video} src={video.src} poster={video.capa} controls playsInline preload="none" />
              : <p>Seu caso já está escrito. É só enviar:</p>}
            {!comVideo && <blockquote className={css.mensagem}>{mensagem}</blockquote>}
            {comVideo && <><p>Seu caso já vai escrito assim:</p><blockquote className={css.mensagem}>{mensagem}</blockquote></>}
            <p className={css.nota}>Se puder, mande também {semTrips(caso) ? 'foto da planta doente e do fruto' : 'uma foto da ponteira e uma da flor aberta'}. O quiz não é diagnóstico: outros problemas dão sinais parecidos.</p>
            {!semTrips(caso) && (marcou(caso, 'sinais', 'duro') || marcou(caso, 'sinais', 'mosaico')) && (
              <p className={css.aviso}><b>Pode ter virose junto.</b> Fruto duro e folha amarela e verde com bolhas são sinais dela, e controlar o trips não resolve essa parte. A gente conversa sobre as duas coisas.</p>
            )}
            {previa && !whatsapp && <p className={css.nota}><b>Prévia:</b> falta o número. O WhatsApp vai perguntar para quem enviar.</p>}
            <div className={css.pe}>
              <a className={css.botao} href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(mensagem)}`} onClick={() => medirUmaVez('whatsapp')}>
                Enviar no WhatsApp
              </a>
            </div>
          </>
        )}

        {tela === 'outro' && (
          <>
            <h1 {...h1}>Nem todo problema da roça é trips</h1>
            <div className={css.cena}><Retrato foto={fotos.frutoManchaClara} previa={previa} /></div>
            <p>Praga, doença, adubação e calda forte às vezes deixam a planta com a mesma cara. Comprar produto sem saber o que é só aumenta o prejuízo.</p>
            <p>No WhatsApp você me mostra a foto, e a gente vê junto o que pode ser.</p>
            <div className={css.pe}>
              <button type="button" className={css.botao} onClick={semTer}>Continuar</button>
              <button type="button" className={css.segundo} onClick={tambemVi}>Eu vi trips na planta</button>
            </div>
          </>
        )}

        {tela === 'virose' && (
          <>
            <h1 {...h1}>Isso pode ser virose</h1>
            <div className={css.par}><Retrato foto={fotos.viroseFruto} previa={previa} /><Retrato foto={fotos.mosaicoGrande} previa={previa} /></div>
            <p>Fruto deformado e folha com bolhas são sinais comuns. Só o exame confirma.</p>
            <p>Segundo a <a className={css.link} href="https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1123980/1/FOLDER-Virus-do-endurecimento-dos-frutos-do-maracujazeiro-13-07-20.pdf">Embrapa</a>, quem passa esse vírus é o pulgão, não o trips. Planta doente não volta ao normal, e produto nenhum cura.</p>
            <p>Mas dá para cuidar do que ainda está sadio e acertar o próximo plantio.</p>
            <div className={css.pe}>
              <button type="button" className={css.botao} onClick={semTer}>É o meu caso, continuar</button>
              <button type="button" className={css.segundo} onClick={tambemVi}>Eu também vi trips na planta</button>
            </div>
          </>
        )}

        {tela === 'plano' && (
          <>
            <h1 {...h1}>Como a gente trabalha esse problema</h1>
            <ol className={css.passos}>{passosConsultoria.map((p) => <li key={p.t}><span><b>{p.t}</b>{p.d}</span></li>)}</ol>
            <p className={css.nota}>Serviço pago, pelo WhatsApp. Defensivo, só com receita de profissional habilitado.</p>
            {continuar()}
          </>
        )}
        {/* Na abertura, os dados do vendedor ficam a um toque; no fim, onde a pessoa entra em contato, aparecem abertos. */}
        {tela === 'ini' && (
          <div className={css.rodape}>
            <a href="/privacidade">Política de Privacidade</a>
            <details><summary>Dados da empresa</summary><Vendedor email="maracujalucrativo@gmail.com" /></details>
          </div>
        )}
        {tela === 'fim' && <div className={css.rodape}><a href="/privacidade">Política de Privacidade</a><Vendedor email="maracujalucrativo@gmail.com" /></div>}
      </main>
      {tela !== 'fim' && <Adiante tela={tela} caso={caso} />}
    </div>
  );
}

/** Baixa antes as fotos das duas próximas telas, para a passagem não mostrar espaço vazio. */
function Adiante({ tela, caso }: { tela: Tela; caso: Caso }) {
  // Espera a página terminar de abrir, para não disputar a internet com a primeira foto.
  const [pode, setPode] = useState(false);
  useEffect(() => {
    const liberar = () => setPode(true);
    if (document.readyState === 'complete') return liberar();
    window.addEventListener('load', liberar);
    return () => window.removeEventListener('load', liberar);
  }, []);
  if (!pode) return null;
  const t1 = proxima(tela, caso);
  const telas = new Set<Tela>([t1, proxima(t1, caso)]);
  const lista = [...telas].flatMap((t): Foto[] => {
    if (t === 'virose') return [fotos.viroseFruto, fotos.mosaicoGrande];
    if (t === 'outro') return [fotos.frutoManchaClara];
    if (t === 'inseto') return [fotos.tripsDePerto];
    if (!ehPergunta(t)) return [];
    const q: Pergunta = perguntas[t];
    return [q.foto, ...q.opcoes.map((o) => o.foto)].filter((f) => f !== undefined);
  });
  return (
    <div hidden>
      {lista.map((foto) => <img key={foto.src} src={foto.src} alt="" fetchPriority="low" />)}
    </div>
  );
}

/** Foto real do trips na flor. O toque aproxima de dois insetos, marcados pelo anel. */
function Lupa({ baixa }: { baixa?: boolean }) {
  const [perto, setPerto] = useState(false);
  const { src, alt } = fotos.tripsDePerto;
  return (
    <figure className={`${css.lupa} ${baixa ? css.baixa : ''}`}>
      <button type="button" aria-pressed={perto} aria-label={perto ? 'Afastar a foto' : 'Aproximar do trips'} onClick={() => setPerto(!perto)}>
        <span className={perto ? css.perto : undefined}><Figura src={src} alt={alt} /></span>
        {!perto && <i aria-hidden="true" />}
      </button>
      <figcaption>{perto ? 'Esse é o trips. Tem de 1 a 2 milímetros. Toque para afastar.' : 'São esses risquinhos escuros. Toque na foto para ver de perto.'}</figcaption>
    </figure>
  );
}

/** Imagem direto do arquivo, sem passar pelo otimizador da Vercel, que tem limite de uso. Se falhar, tenta mais duas vezes. */
function Figura({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [vez, setVez] = useState(0);
  useEffect(() => {
    const img = ref.current;
    if (!img || vez >= 2) return;
    let espera = 0;
    const falhou = () => { espera = window.setTimeout(() => setVez(vez + 1), 1200 * (vez + 1)); };
    // Pode ter falhado antes de o React assumir a página.
    if (img.complete && !img.naturalWidth) falhou(); else img.addEventListener('error', falhou, { once: true });
    return () => { window.clearTimeout(espera); img.removeEventListener('error', falhou); };
  }, [vez]);
  return <img ref={ref} src={vez ? `${src}?t=${vez}` : src} alt={alt} decoding="async" />;
}

function Retrato({ foto, previa, pequena }: { foto: Foto; previa: boolean; pequena?: boolean }) {
  const classe = pequena ? css.miniatura : css.foto;
  if (foto.video) return <span className={classe}><Movimento foto={foto} /></span>;
  if (foto.src) return <span className={classe}><Figura src={foto.src} alt={foto.alt} /></span>;
  return previa ? <span className={`${classe} ${css.vaga}`} aria-hidden={pequena}>{pequena ? 'Foto' : foto.pedido}</span> : null;
}

/** Trecho curto sem som, em repetição. Quem desativa animação no celular vê só a imagem parada. */
function Movimento({ foto, depois }: { foto: Foto; depois?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let espera = 0;
    const tocar = () => { v.play().catch(() => {}); };
    if (!depois) return tocar();
    // Na abertura, o vídeo espera o texto e as fotos da primeira pergunta. Com economia de dados, fica a foto.
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const agendar = () => { espera = window.setTimeout(tocar, 900); };
    if (document.readyState === 'complete') agendar(); else window.addEventListener('load', agendar, { once: true });
    return () => { window.clearTimeout(espera); window.removeEventListener('load', agendar); };
  }, [depois]);
  if (!foto.video) return <Figura src={foto.src} alt={foto.alt} />;
  return <video ref={ref} src={foto.video} poster={foto.src} aria-label={foto.alt} muted loop playsInline preload="none" />;
}

/** Páginas reais do guia. Tocar abre a página grande, para dar para ler. */
function PorDentro() {
  const janela = useRef<HTMLDialogElement>(null);
  const [aberta, setAberta] = useState<(typeof paginasGuia)[number] | null>(null);
  return (
    <section className={css.dentro} aria-label="Páginas do guia">
      <h2>O guia por dentro: toque para ler</h2>
      <ul>
        {paginasGuia.map((g) => (
          <li key={g.src}>
            <button type="button" onClick={() => { setAberta(g); janela.current?.showModal(); }}>
              <span><Figura src={g.mini} alt={g.alt} /></span>{g.titulo}
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={janela} className={css.janela} aria-label="Página do guia ampliada" onClick={() => janela.current?.close()} onClose={() => setAberta(null)}>
        <button type="button">Fechar</button>
        {aberta && <div><Figura key={aberta.src} src={aberta.src} alt={aberta.alt} /></div>}
      </dialog>
    </section>
  );
}
