'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { isTrackingDisabled } from '@/lib/trackingGuard';
import css from './quiz.module.css';

// Número completo, só dígitos: 55 + DDD + número. Preencher ANTES de publicar.
// Vazio: o WhatsApp abre com a mensagem pronta e pergunta para quem enviar.
const WHATSAPP = '';

type Pergunta = 'viu' | 'onde' | 'pes' | 'aplicou' | 'quer';
type Tela = 'ini' | Pergunta | 'ciclo' | 'fim' | 'outro' | 'virose';
type Respostas = Partial<Record<Pergunta, string>>;
type Opcao = { valor: string; texto: string; detalhe?: string };

const FOTO = { mao: '/quiz/mao.webp', rua: '/quiz/rua.webp', frutos: '/quiz/frutos.webp' };
const ORDEM: Tela[] = ['ini', 'viu', 'onde', 'pes', 'aplicou', 'ciclo', 'quer', 'fim'];
const LISTA: Pergunta[] = ['viu', 'onde', 'pes', 'aplicou', 'quer'];

// Fruto endurecido costuma ser virose transmitida por pulgão (Embrapa): não leva à oferta de trips.
const FRUTO_DURO = 'Fruto duro ou deformado';

const PERGUNTAS: Record<Pergunta, { foto: string; titulo: string; opcoes: Opcao[] }> = {
  viu: {
    foto: FOTO.rua,
    titulo: 'Você está tendo problema com trips no seu maracujá?',
    opcoes: [
      { valor: 'sim', texto: 'Sim, já vi o trips' },
      { valor: 'duvida', texto: 'Acho que é trips, mas não tenho certeza' },
      { valor: 'outro', texto: 'Não, meu problema é outro' },
    ],
  },
  onde: {
    foto: FOTO.frutos,
    titulo: 'Onde o problema aparece mais?',
    opcoes: [
      { valor: 'Aparece mais na ponteira', texto: 'Na ponteira' },
      { valor: 'Aparece mais na flor', texto: 'Na flor' },
      { valor: FRUTO_DURO, texto: 'No fruto, que fica duro ou deformado' },
      { valor: 'Aparece mais no fruto, sem endurecer', texto: 'No fruto, sem endurecer' },
      { valor: 'Aparece em mais de um lugar', texto: 'Em mais de um lugar' },
    ],
  },
  pes: {
    foto: FOTO.rua,
    titulo: 'Quantos pés de maracujá você tem?',
    opcoes: [
      { valor: 'até 500 pés', texto: 'Até 500' },
      { valor: 'de 501 a 2.000 pés', texto: 'De 501 a 2.000' },
      { valor: 'de 2.001 a 5.000 pés', texto: 'De 2.001 a 5.000' },
      { valor: 'mais de 5.000 pés', texto: 'Mais de 5.000' },
    ],
  },
  aplicou: {
    foto: FOTO.mao,
    titulo: 'Você já aplicou alguma coisa para controlar?',
    opcoes: [
      { valor: 'Ainda não apliquei nada', texto: 'Ainda não' },
      { valor: 'Já apliquei, melhorou e depois voltou', texto: 'Sim, melhorou e depois voltou' },
      { valor: 'Já apliquei e não resolveu', texto: 'Sim, e não resolveu' },
    ],
  },
  quer: {
    foto: FOTO.mao,
    titulo: 'Como você prefere resolver?',
    opcoes: [
      { valor: 'Quero o guia para fazer por conta própria', texto: 'Fazer por conta própria', detalhe: 'Com o guia digital em mãos' },
      { valor: 'Quero acompanhamento', texto: 'Com alguém me acompanhando', detalhe: '4 semanas pelo WhatsApp, serviço pago' },
      { valor: 'Quero entender qual opção serve para mim', texto: 'Ainda não sei', detalhe: 'O Augusto explica as duas opções' },
    ],
  },
};

const FASES = [
  { nome: 'Ovo', texto: 'Fica dentro do tecido da planta', protegida: true },
  { nome: 'Ninfa', texto: 'Se alimenta na planta', protegida: false },
  { nome: 'Pupa', texto: 'Costuma ficar no solo', protegida: true },
  { nome: 'Adulto', texto: 'Voa e recomeça o ciclo', protegida: false },
];

const ehPergunta = (t: Tela): t is Pergunta => t in PERGUNTAS;

function montarMensagem(r: Respostas) {
  return [
    'Oi, Augusto! Fiz o quiz do maracujá.',
    `${r.viu === 'sim' ? 'Já vi o trips na lavoura' : 'Acho que é trips, mas não tenho certeza'}. ${r.onde}.`,
    `Tenho ${r.pes}.`,
    `${r.aplicou}.`,
    `${r.quer}.`,
  ].join('\n');
}

/** Conta a etapa sem cookies (Vercel Web Analytics) e sem enviar as respostas. */
function medir(etapa: 'comecou' | 'terminou' | 'outro-problema' | 'fruto-duro' | 'whatsapp') {
  if (isTrackingDisabled()) return;
  const w = window as unknown as {
    va?: (tipo: string, dados: Record<string, string>) => void;
    dataLayer?: Record<string, unknown>[];
  };
  const path = `/quiz/${etapa}`;
  w.va?.('pageview', { route: path, path });
  // Só chega ao GTM depois do aceite de cookies. Ainda sem acionador lá.
  (w.dataLayer = w.dataLayer || []).push({ event: `quiz_${etapa.replaceAll('-', '_')}` });
}

export default function Quiz({ fontClass }: { fontClass: string }) {
  const [tela, setTela] = useState<Tela>('ini');
  const [respostas, setRespostas] = useState<Respostas>({});
  const titulo = useRef<HTMLHeadingElement>(null);
  const medidas = useRef(new Set<string>());

  const medirUmaVez = useCallback((etapa: Parameters<typeof medir>[0]) => {
    if (medidas.current.has(etapa)) return;
    medidas.current.add(etapa);
    medir(etapa);
  }, []);

  const mostrar = useCallback((t: Tela) => {
    setTela(t);
    window.scrollTo(0, 0);
  }, []);

  // O botão voltar do celular volta uma pergunta, em vez de sair do quiz.
  useEffect(() => {
    const aoVoltar = (e: PopStateEvent) => mostrar((e.state?.quiz as Tela) || 'ini');
    // Ao recarregar no meio, as respostas se perdem: recomeça do início.
    window.history.replaceState({ ...window.history.state, quiz: 'ini' }, '');
    window.addEventListener('popstate', aoVoltar);
    return () => window.removeEventListener('popstate', aoVoltar);
  }, [mostrar]);

  useEffect(() => {
    if (tela !== 'ini') titulo.current?.focus({ preventScroll: true });
  }, [tela]);

  const ir = (t: Tela) => {
    window.history.pushState({ ...window.history.state, quiz: t }, '');
    if (t === 'viu') medirUmaVez('comecou');
    if (t === 'fim') medirUmaVez('terminou');
    if (t === 'outro') medirUmaVez('outro-problema');
    if (t === 'virose') medirUmaVez('fruto-duro');
    mostrar(t);
  };
  const proxima = () => ir(ORDEM[ORDEM.indexOf(tela) + 1]);

  const responder = (p: Pergunta, valor: string) => {
    setRespostas((r) => ({ ...r, [p]: valor }));
    if (p === 'viu' && valor === 'outro') ir('outro');
    else if (p === 'onde' && valor === FRUTO_DURO) ir('virose');
    else ir(ORDEM[ORDEM.indexOf(p) + 1]);
  };

  // Voltar ou avançar pelo navegador pode cair numa tela sem as respostas dela.
  const incompleta = tela === 'fim' && LISTA.some((p) => !respostas[p]);
  const atual: Tela = incompleta ? 'ini' : tela;
  const pergunta = ehPergunta(atual) ? PERGUNTAS[atual] : null;
  const foto = pergunta?.foto ?? (atual === 'ciclo' ? FOTO.rua : FOTO.mao);
  const progresso = atual === 'outro' || atual === 'virose' ? 100 : (ORDEM.indexOf(atual) / (ORDEM.length - 1)) * 100;
  const mensagem = atual === 'fim' ? montarMensagem(respostas) : '';

  return (
    <div className={`${fontClass} ${css.quiz} ${atual === 'ini' ? css.inicio : ''}`}>
      <div className={css.foto} style={{ backgroundImage: `url(${foto})` }} />
      <main className={css.folha}>
        {atual !== 'ini' && (
          <div className={css.topo}>
            <button type="button" aria-label="Voltar" onClick={() => window.history.back()}>‹</button>
            <div className={css.barra}><div style={{ width: `${progresso}%` }} /></div>
            {ehPergunta(atual) && <span>{LISTA.indexOf(atual) + 1} de 5</span>}
          </div>
        )}

        {atual === 'ini' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>O trips não sai do seu maracujá?</h1>
            <p>Responda 5 perguntas e fale com o Augusto, técnico agropecuário, já com o seu caso explicado.</p>
            <button type="button" className={css.botao} onClick={() => ir('viu')}>Começar</button>
            <p className={css.nota}>É só tocar nas respostas. Leva menos de 1 minuto.</p>
          </>
        )}

        {pergunta && ehPergunta(atual) && (
          <>
            <h1 ref={titulo} tabIndex={-1}>{pergunta.titulo}</h1>
            <div className={css.opcoes}>
              {pergunta.opcoes.map((o) => (
                <button
                  key={o.valor}
                  type="button"
                  aria-pressed={respostas[atual] === o.valor}
                  onClick={() => responder(atual, o.valor)}
                >
                  <span>{o.texto}{o.detalhe && <small>{o.detalhe}</small>}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {atual === 'ciclo' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>
              {respostas.aplicou?.includes('voltou') ? 'Por que o trips costuma voltar' : 'Por que o trips é difícil de controlar'}
            </h1>
            <p>Você bate a mão na ponteira e vê cair o adulto. Mas são quatro fases, e duas ficam mais protegidas da aplicação.</p>
            <ol className={css.fases}>
              {FASES.map((f) => (
                <li key={f.nome} className={f.protegida ? css.protegida : undefined}><b>{f.nome}</b>{f.texto}</li>
              ))}
            </ol>
            <button type="button" className={css.botao} onClick={proxima}>Continuar</button>
          </>
        )}

        {atual === 'fim' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>Pronto! Agora é só enviar</h1>
            <p>Sua mensagem para o Augusto já está escrita:</p>
            <blockquote className={css.mensagem}>{mensagem}</blockquote>
            <a
              className={css.botao}
              href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`}
              onClick={() => medirUmaVez('whatsapp')}
            >
              Enviar no WhatsApp
            </a>
            <p className={css.nota}>
              {respostas.viu === 'sim' ? 'Se puder, mande também' : 'Para tirar a dúvida, mande também'} uma foto da ponteira e uma da flor.
              O quiz não é diagnóstico: outros problemas dão sinais parecidos.
            </p>
            {!WHATSAPP && <p className={css.nota}><b>Prévia:</b> falta o número do Augusto. O WhatsApp vai perguntar para quem enviar.</p>}
          </>
        )}

        {atual === 'outro' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>Nesse caso, este guia não é para você</h1>
            <p>O guia e o acompanhamento do Augusto são só para trips no maracujá. Não seria certo te vender algo que não resolve o seu problema.</p>
            <p>Procure a assistência técnica rural do seu município ou um agrônomo da região, e leve fotos da planta.</p>
            <button type="button" className={css.botao} onClick={() => responder('viu', 'duvida')}>Na verdade, pode ser trips</button>
          </>
        )}
        {atual === 'virose' && (
          <>
            <h1 ref={titulo} tabIndex={-1}>Fruto duro costuma ser virose</h1>
            <p>Segundo a Embrapa, o endurecimento do fruto é causado por um vírus que o pulgão transmite. Controlar o trips não resolve isso.</p>
            <p>Só olhando de perto dá para ter certeza. Procure a assistência técnica rural do seu município ou um agrônomo da região.</p>
            <p><a className={css.link} href="https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1123980/1/FOLDER-Virus-do-endurecimento-dos-frutos-do-maracujazeiro-13-07-20.pdf">Ver o folheto da Embrapa</a></p>
            <button type="button" className={css.botao} onClick={() => responder('onde', 'O fruto está duro ou deformado, mas também vi trips')}>Também vi trips na lavoura</button>
          </>
        )}
        <p className={css.rodape}><a href="/privacidade">Política de Privacidade</a></p>
      </main>
    </div>
  );
}
