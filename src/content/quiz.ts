// Textos e fotos do quiz (/quiz). Base: manual do Augusto e o guia de 36 páginas.
// Não afirmar que trips causa fruto duro ou virose, nem citar produto, marca ou dose.

export type Foto = { src: string; alt: string; pedido: string; credito?: { texto: string; autor: string; url: string; licenca: string } };

// src vazio = espaço marcado na prévia; em produção o espaço some.
// Só foto real e com autorização. Não legendar como trips sem confirmação.
export const fotos = {
  ponteira: { src: '', alt: '', pedido: 'Foto da ponteira' },
  folha: { src: '', alt: '', pedido: 'Foto da folha' },
  flor: { src: '', alt: '', pedido: 'Foto da flor' },
  casca: { src: '', alt: '', pedido: 'Foto do fruto riscado' },
  // Quadros do vídeo de campo dele, de uma lavoura com virose. Nunca usar como sintoma de trips.
  duro: { src: '/quiz/virose-mini.webp', alt: '', pedido: '' },
  viroseFruto: { src: '/quiz/virose-fruto.webp', alt: 'Frutos de maracujá deformados e endurecidos, ainda no pé', pedido: '' },
  viroseFolha: { src: '/quiz/virose-folha.webp', alt: 'Folhas novas de maracujá encarquilhadas, com bolhas', pedido: '' },
  inseto: {
    src: '/quiz/trips-trevor-van-loon.webp', alt: 'Trips adulto visto muito de perto', pedido: '',
    // https://www.inaturalist.org/observations/261203486 (recortada)
    credito: {
      texto: 'Trips de verdade, muito aumentado: Frankliniella occidentalis, uma das espécies que o guia descreve. Foto feita fora do maracujá.',
      autor: 'Trevor Van Loon', url: 'https://www.inaturalist.org/observations/261203486', licenca: 'CC BY 4.0, recortada',
    },
  },
} satisfies Record<string, Foto>;

// Vídeo opcional antes do WhatsApp: 30 a 45 segundos, em pé, com legenda. Sem src, a tela só aparece na prévia.
// Quem aparece ou fala tem que ser real. Técnico agropecuário não pode ser chamado de agrônomo.
export const video = { src: '', capa: '', legenda: '' };

export type Opcao = { id: string; texto: string; detalhe?: string; frase: string; foto?: Foto; erro?: string; sozinha?: boolean };
export type Pergunta = { titulo: string; ajuda?: string; varias?: boolean; opcoes: Opcao[] };

// "frase" é o que vai escrito na mensagem do WhatsApp.
export const perguntas = {
  sinais: {
    titulo: 'O que você está vendo no seu maracujá?',
    ajuda: 'Pode marcar mais de um.',
    varias: true,
    opcoes: [
      { id: 'ponteira', texto: 'Ponteira travada ou torta', frase: 'ponteira travada', foto: fotos.ponteira },
      { id: 'folha', texto: 'Folha nova enrolada ou prateada', frase: 'folha nova enrolada ou prateada', foto: fotos.folha },
      { id: 'flor', texto: 'Botão ou flor caindo', frase: 'botão ou flor caindo', foto: fotos.flor },
      { id: 'casca', texto: 'Fruto novo riscado ou torto', frase: 'fruto novo riscado ou torto', foto: fotos.casca },
      { id: 'duro', texto: 'Fruto duro e com pouca polpa', frase: 'fruto duro e com pouca polpa', foto: fotos.duro },
      { id: 'nada', texto: 'Nenhum desses', frase: 'nenhum sinal na planta', sozinha: true },
    ],
  },
  viu: {
    titulo: 'Você já viu o trips na flor ou na ponteira?',
    opcoes: [
      { id: 'sim', texto: 'Sim, já vi', frase: 'Já vi o trips na planta.' },
      { id: 'nao', texto: 'Ainda não vi', frase: 'Ainda não vi o inseto.' },
      { id: 'como', texto: 'Não sei como procurar', frase: 'Não sei como procurar o inseto.' },
    ],
  },
  fase: {
    titulo: 'Em que fase está a lavoura?',
    opcoes: [
      { id: 'formacao', texto: 'Muda ou formação', frase: 'em formação' },
      { id: 'flor', texto: 'Florada', frase: 'na florada' },
      { id: 'fruto', texto: 'Com fruto', frase: 'com fruto' },
      { id: 'tudo', texto: 'Flor e fruto ao mesmo tempo', frase: 'com flor e fruto ao mesmo tempo' },
    ],
  },
  pes: {
    titulo: 'Quantos pés você tem?',
    opcoes: [
      { id: 'p', texto: 'Até 500', frase: 'até 500 pés' },
      { id: 'm', texto: 'De 501 a 2.000', frase: 'de 501 a 2.000 pés' },
      { id: 'g', texto: 'De 2.001 a 5.000', frase: 'de 2.001 a 5.000 pés' },
      { id: 'gg', texto: 'Mais de 5.000', frase: 'mais de 5.000 pés' },
    ],
  },
  aplicou: {
    titulo: 'Você já aplicou alguma coisa contra o trips?',
    opcoes: [
      { id: 'voltou', texto: 'Sim, melhorou e depois voltou', frase: 'Já apliquei, melhorou e depois voltou.' },
      { id: 'nada', texto: 'Sim, e não resolveu', frase: 'Já apliquei e não resolveu.' },
      { id: 'ok', texto: 'Sim, e está controlado', frase: 'Já apliquei e está controlado por enquanto.' },
      { id: 'nao', texto: 'Ainda não apliquei', frase: 'Ainda não apliquei nada.' },
    ],
  },
  como: {
    titulo: 'O que aconteceu nessa aplicação?',
    ajuda: 'Pode marcar mais de um.',
    varias: true,
    opcoes: [
      { id: 'diarista', texto: 'Quem aplicou foi um diarista', frase: 'foi um diarista que aplicou', erro: 'Sem conhecer a praga, fica difícil acertar a flor e a ponteira, que é onde o trips se esconde.' },
      { id: 'compra', texto: 'Comprei sem ninguém olhar a lavoura', frase: 'comprei sem ninguém olhar a lavoura', erro: 'Sem saber o que está no pé, a compra vira palpite.' },
      { id: 'adulto', texto: 'Miramos no inseto que dava para ver', frase: 'miramos no inseto que dava para ver', erro: 'O que mais se vê é o adulto. O ovo e a pupa continuam na lavoura.' },
      { id: 'fase', texto: 'Ninguém olhou a fase da praga', frase: 'ninguém olhou a fase da praga', erro: 'Cada fase fica num lugar. Sem olhar, não dá para saber o que a calda alcançou.' },
      { id: 'nada', texto: 'Nenhuma dessas', frase: '', sozinha: true },
    ],
  },
  palpite: {
    titulo: 'Uma aplicação na planta pega o trips em todas as fases?',
    ajuda: 'Responda no palpite. Na próxima tela você mesmo testa.',
    opcoes: [
      { id: 'sim', texto: 'Pega todas', frase: '' },
      { id: 'nao', texto: 'Não pega todas', frase: '' },
    ],
  },
  quer: {
    titulo: 'Como você prefere fazer isso?',
    opcoes: [
      { id: 'guia', texto: 'Aprender e fazer sozinho', detalhe: 'Com o guia digital de 36 páginas', frase: 'Prefiro aprender e fazer sozinho, com o guia.' },
      { id: 'junto', texto: 'Ter alguém me acompanhando', detalhe: '4 semanas pelo WhatsApp, serviço pago', frase: 'Prefiro ter acompanhamento.' },
    ],
  },
} satisfies Record<string, Pergunta>;

export const fases = [
  { nome: 'Adulto', texto: 'Na flor e na ponteira. É o que você vê', depois: 'Diminuiu', dias: 'Voltou' },
  { nome: 'Ninfa', texto: 'Escondida na flor e no botão', depois: 'Parte escapou', dias: 'Virou pupa' },
  { nome: 'Ovo', texto: 'Dentro do tecido da planta', depois: 'Continua lá', dias: 'Virou ninfa' },
  { nome: 'Pupa', texto: 'Quase sempre no solo', depois: 'Continua lá', dias: 'Virou adulto', solo: true },
];

export const passosTeste = [
  'Segure uma folha branca embaixo da ponteira ou da flor.',
  'Dê três batidas firmes no ramo.',
  'Olhe na hora: o trips é um risquinho de 1 a 2 mm andando no papel.',
];

export const passosManejo = [
  { t: 'Confirmar', d: 'Ver o inseto antes de gastar. Ácaro, virose e calda forte imitam o dano.' },
  { t: 'Contar', d: 'Bater a folha branca nos mesmos pontos, toda semana.' },
  { t: 'Agir nas quatro fases', d: 'Planta, solo e mato em volta, e não só o adulto.' },
  { t: 'Conferir de novo', d: 'Voltar aos mesmos pontos e ver se surgiu dano novo.' },
];
