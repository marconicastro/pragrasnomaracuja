// Textos e fotos do quiz (/quiz). Base: manual do Augusto e o guia de 36 páginas.
// Não afirmar que trips causa fruto duro ou virose, nem citar produto, marca ou dose.

export type Foto = { src: string; alt: string; pedido: string; video?: string; legenda?: string; credito?: { texto: string; autor: string; url: string; licenca: string } };

// src vazio = espaço marcado na prévia; em produção o espaço some.
// Só foto real e com autorização. Não legendar como trips sem confirmação.
export const fotos = {
  // Fotos do Marconi, 01/01/2027, cópias sem localização. Nenhuma mostra o trips, e há mosaico nas plantas:
  // usar só como "o que você está vendo", sem dizer que o dano é de trips, até ele confirmar.
  ponteira: { src: '/quiz/ponteira-travada-mini.webp', alt: '', pedido: '' },
  ponteiraGrande: { src: '/quiz/ponteira-travada.webp', alt: 'Ponteira de maracujá travada, com as folhas novas encarquilhadas', pedido: '' },
  aplicacao: { src: '/quiz/ponteira-depois.webp', alt: 'Ramo de maracujá com folhas novas pequenas e enroladas', pedido: '' },
  folha: { src: '/quiz/folha-enrolada-mini.webp', alt: '', pedido: '' },
  // Lavouras sadias, fotos dele.
  rua: { src: '/quiz/rua.webp', alt: 'Rua de um pomar de maracujá', pedido: '' },
  frutos: { src: '/quiz/frutos.webp', alt: 'Maracujás verdes no pé', pedido: '' },
  // Filmado pelo Marconi em 2024, na roça de um colega. Recorte sem o texto, sem som e sem localização.
  tripsNoFruto: {
    src: '/quiz/trips-no-fruto.webp', video: '/quiz/trips-no-fruto.mp4', alt: 'Maracujá maduro coberto de trips', pedido: '',
    legenda: 'Filmei este maracujá na roça, em 2024. Cada risquinho escuro é um trips.',
  },
  // Foto do Marconi, lavoura sadia. É outra lavoura: nunca apresentar como antes e depois.
  sadia: { src: '/quiz/mao.webp', alt: 'Maracujás verdes e sadios no pé', pedido: '' },
  guia: { src: '/quiz/capa-guia-folha.webp', alt: 'Capa do guia Controle de Trips no Maracujá', pedido: '' },
  // Desenho de um celular com conversa de exemplo. Sem nome, resultado ou depoimento.
  acompanhamento: { src: '/quiz/acompanhamento.webp', alt: 'Desenho de um celular com uma conversa de acompanhamento e o aviso de 4 semanas', pedido: '' },
  // Trips na flor: vídeo de um cliente do Marconi, que confirmou a autorização em 01/01/2027.
  // Botão e fruto com mancha clara: uso liberado por ele. Causa não confirmada, não dar nome.
  tripsNaFlor: { src: '/quiz/trips-na-flor.webp', video: '/quiz/trips-na-flor.mp4', alt: 'Trips andando na flor do maracujá', pedido: '', legenda: 'Trips andando na flor do maracujá. É pequeno assim: tem que olhar de perto.' },
  flor: { src: '/quiz/botao-manchado-mini.webp', alt: '', pedido: '' },
  frutoManchaClara: { src: '/quiz/fruto-mancha-clara.webp', alt: 'Maracujás verdes com mancha clara em cima', pedido: '' },
  // Já estavam na página de vendas. Um cliente mandou ao Marconi em 2026, que confirmou a autorização. Causa não confirmada.
  ponteiraMao: { src: '/quiz/ponteira-mao.webp', alt: 'Mão segurando uma ponteira de maracujá com as folhas novas encrespadas', pedido: '' },
  viroseMao: { src: '/quiz/folha-virose-mao.webp', alt: 'Mão segurando um ramo de maracujá com folhas manchadas e com bolhas', pedido: '' },
  cascaGrande: { src: '/quiz/fruto-manchado.webp', alt: 'Maracujás verdes com a casca manchada de cinza', pedido: '' },
  casca: { src: '/quiz/fruto-manchado-mini.webp', alt: '', pedido: '' },
  // Quadros do vídeo de campo dele, de uma lavoura com virose. Nunca usar como sintoma de trips.
  duro: { src: '/quiz/virose-mini.webp', alt: '', pedido: '' },
  viroseFruto: { src: '/quiz/virose-fruto.webp', alt: 'Frutos de maracujá deformados e endurecidos, ainda no pé', pedido: '' },
  // Foto do Marconi, 01/01/2027. Sinais de virose, sem exame.
  mosaico: { src: '/quiz/mosaico-mini.webp', alt: '', pedido: '' },
  mosaicoGrande: { src: '/quiz/mosaico.webp', alt: 'Folhas de maracujá com manchas amarelas e verdes e bolhas', pedido: '' },
  inseto: {
    src: '/quiz/trips-trevor-van-loon.webp', alt: 'Trips adulto visto muito de perto', pedido: '',
    // https://www.inaturalist.org/observations/261203486 (recortada)
    credito: {
      texto: 'Trips de verdade, muito aumentado: Frankliniella occidentalis, uma das espécies que o guia descreve. Foto feita fora do maracujá.',
      autor: 'Trevor Van Loon', url: 'https://www.inaturalist.org/observations/261203486', licenca: 'CC BY 4.0, recortada',
    },
  },
} satisfies Record<string, Foto>;

// Vídeo em pé, com legenda na imagem, logo acima do botão do WhatsApp e só no caminho do trips. Sem src, não aparece.
// Técnico agropecuário não pode ser chamado de agrônomo.
export const video = { src: '/quiz/video-final.mp4', capa: '/quiz/video-final-capa.webp' };

export type Opcao = { id: string; texto: string; detalhe?: string; frase: string; foto?: Foto; resposta?: { t: string; d: string }; sozinha?: boolean };
export type Pergunta = { titulo: string; ajuda?: string; varias?: boolean; foto?: Foto; nota?: string; opcoes: Opcao[] };

// Na língua do produtor, como o Augusto fala nos áudios. Quem aplica é o próprio produtor: não falar em diarista.
// "resposta" é o que ele lê de volta na tela seguinte às perguntas da aplicação.
// "frase" é o que vai escrito na mensagem do WhatsApp.
export const perguntas = {
  sinais: {
    titulo: 'O que você está vendo na sua roça?',
    ajuda: 'Pode marcar mais de um.',
    varias: true,
    opcoes: [
      { id: 'ponteira', texto: 'Ponteira travada', frase: 'ponteira travada', foto: fotos.ponteira },
      { id: 'folha', texto: 'Folha nova enrolada ou prateada', frase: 'folha nova enrolada ou prateada', foto: fotos.folha },
      { id: 'flor', texto: 'Botão ou flor manchada, ou caindo', frase: 'botão ou flor manchada, ou caindo', foto: fotos.flor },
      { id: 'casca', texto: 'Fruto manchado, acinzentado', frase: 'fruto manchado, acinzentado', foto: fotos.casca },
      { id: 'duro', texto: 'Fruto duro e com pouca polpa', frase: 'fruto duro e com pouca polpa', foto: fotos.duro },
      { id: 'mosaico', texto: 'Folha amarela e verde, com bolhas', frase: 'folha amarela e verde, com bolhas', foto: fotos.mosaico },
      { id: 'outro', texto: 'É outro problema', frase: 'outro problema, que não estava na lista', sozinha: true },
    ],
  },
  viu: {
    titulo: 'Quando você bate a mão na ponteira, cai trips?',
    foto: fotos.tripsNoFruto,
    opcoes: [
      { id: 'muito', texto: 'Cai muito', frase: 'Bato a mão na ponteira e cai muito trips.' },
      { id: 'pouco', texto: 'Cai um ou outro', frase: 'Bato a mão na ponteira e cai um ou outro trips.' },
      { id: 'nada', texto: 'Não cai nenhum', frase: 'Bati a mão na ponteira e não caiu trips.' },
      { id: 'nunca', texto: 'Nunca bati para ver', frase: 'Ainda não bati a mão na ponteira para ver se cai trips.' },
    ],
  },
  fase: {
    titulo: 'Como está a roça hoje?',
    foto: fotos.frutos,
    opcoes: [
      { id: 'formacao', texto: 'Nova, ainda formando', frase: 'a roça ainda está formando' },
      { id: 'flor', texto: 'Florindo', frase: 'a roça está florindo' },
      { id: 'fruto', texto: 'Com fruto no pé', frase: 'a roça está com fruto no pé' },
      { id: 'tudo', texto: 'Flor e fruto juntos', frase: 'a roça está com flor e fruto juntos' },
    ],
  },
  pes: {
    titulo: 'Quantos pés você tem plantados?',
    foto: fotos.rua,
    opcoes: [
      { id: 'p', texto: 'Até 500', frase: 'até 500 pés' },
      { id: 'm', texto: 'De 501 a 2.000', frase: 'de 501 a 2.000 pés' },
      { id: 'g', texto: 'De 2.001 a 5.000', frase: 'de 2.001 a 5.000 pés' },
      { id: 'gg', texto: 'Mais de 5.000', frase: 'mais de 5.000 pés' },
    ],
  },
  acompanha: {
    titulo: 'Quem acompanha a sua lavoura?',
    foto: fotos.ponteiraMao,
    opcoes: [
      { id: 'agronomo', texto: 'Um engenheiro agrônomo', frase: 'Um engenheiro agrônomo acompanha a lavoura.', resposta: { t: 'Você tem agrônomo. Use isso', d: 'Pergunte a ele em que fase o trips está hoje, antes da próxima aplicação.' } },
      { id: 'assistente', texto: 'Um assistente técnico', frase: 'Um assistente técnico acompanha a lavoura.', resposta: { t: 'Você tem assistente. Use isso', d: 'Pergunte a ele em que fase o trips está hoje, antes da próxima aplicação.' } },
      { id: 'ajuda', texto: 'Alguém me ajuda de vez em quando', frase: 'Alguém me ajuda com a lavoura de vez em quando.', resposta: { t: 'Ajuda de vez em quando não acompanha o trips', d: 'Ele muda de fase em poucos dias. Precisa de olho na roça toda semana.' } },
      { id: 'sozinho', texto: 'Sou eu sozinho', frase: 'Cuido da lavoura sozinho.', resposta: { t: 'Você está sozinho nessa', d: 'Não é falta de capricho. É que pouca gente explica ao produtor como essa praga vive.' } },
    ],
  },
  aplicou: {
    titulo: 'Você já aplicou produto contra o trips?',
    foto: fotos.ponteiraGrande,
    opcoes: [
      { id: 'sim', texto: 'Já apliquei', frase: '' },
      { id: 'nao', texto: 'Ainda não', frase: 'Ainda não apliquei nada contra o trips.' },
    ],
  },
  compra: {
    titulo: 'Quando você compra o produto na revenda, alguém te orienta?',
    opcoes: [
      { id: 'orienta', texto: 'Sim, me explicam como usar', frase: 'Na revenda me explicam como usar o produto.', resposta: { t: 'Ter orientação já ajuda', d: 'Na próxima compra, faça mais uma pergunta: esse produto pega o trips em qual fase?' } },
      { id: 'indicam', texto: 'Conto o problema e levo o que indicarem', frase: 'Na revenda conto o problema e levo o que indicarem.', resposta: { t: 'Produto indicado sem ver a roça', d: 'Ele pode ser bom e, mesmo assim, não servir para a fase em que o seu trips está.' } },
      { id: 'so', texto: 'Só compro, vou lá e aplico', frase: 'Compro o produto, vou lá e aplico, sem orientação.', resposta: { t: 'Comprar, ir lá e aplicar', d: 'Sem saber a fase da praga, cada aplicação é uma tentativa. E tentativa custa caro.' } },
      { id: 'vizinho', texto: 'Faço igual ao vizinho', frase: 'Copio a receita do vizinho.', resposta: { t: 'Receita do vizinho', d: 'O que deu certo na roça dele pode não dar na sua. O trips pode estar em outra fase.' } },
    ],
  },
  tres: {
    titulo: 'Uns 3 dias depois de aplicar, o que você viu?',
    foto: fotos.tripsNaFlor,
    opcoes: [
      { id: 'pior', texto: 'O trips aumentou', frase: 'Uns 3 dias depois de aplicar, o trips tinha aumentado.', resposta: { t: 'Parece que você deu vitamina para o trips', d: 'Escuto muito isso. E nem sempre a culpa é do produto: pode ser uma turma nova, que já estava na roça e você não via.' } },
      { id: 'igual', texto: 'Continuou a mesma coisa', frase: 'Uns 3 dias depois de aplicar, o trips continuou igual.', resposta: { t: 'Você gastou, e o trips continuou lá', d: 'Nem sempre a culpa é do produto. Enquanto uns morrem, pode sair uma turma nova, que já estava na roça.' } },
      { id: 'voltou', texto: 'Diminuiu, mas depois voltou', frase: 'Apliquei, o trips diminuiu e depois voltou.', resposta: { t: 'Deu um alívio, e ele voltou', d: 'O produto fez a parte dele com o trips que você via. O resto da turma ainda estava na roça.' } },
      { id: 'ok', texto: 'Diminuiu e está controlado', frase: 'Apliquei, o trips diminuiu e está controlado por enquanto.', resposta: { t: 'Está controlado. Agora é não deixar voltar', d: 'Muita gente para de olhar justo nessa hora.' } },
    ],
  },
  gasto: {
    titulo: 'Quanto você já gastou com trips nesta safra?',
    ajuda: 'Pode ser mais ou menos.',
    foto: fotos.aplicacao,
    opcoes: [
      { id: 'p', texto: 'Até R$ 500', frase: 'Já gastei até R$ 500 com trips nesta safra.' },
      { id: 'm', texto: 'De R$ 500 a R$ 2.000', frase: 'Já gastei de R$ 500 a R$ 2.000 com trips nesta safra.' },
      { id: 'g', texto: 'Mais de R$ 2.000', frase: 'Já gastei mais de R$ 2.000 com trips nesta safra.' },
      { id: 'nao', texto: 'Nem sei quanto', frase: 'Não sei quanto já gastei com trips nesta safra.', resposta: { t: 'Você não sabe quanto já gastou', d: 'Anote a data, o produto e o valor de cada aplicação. Sem isso, não dá para saber o que valeu a pena.' } },
    ],
  },
  // Só para quem chegou com virose ou outro problema, sem trips.
  tentou: {
    titulo: 'Você já gastou com produto para resolver isso?',
    foto: fotos.viroseMao,
    opcoes: [
      { id: 'nada', texto: 'Já gastei, e não resolveu', frase: 'Já gastei com produto e não resolveu.' },
      { id: 'pouco', texto: 'Já gastei, e melhorou um pouco', frase: 'Já gastei com produto e melhorou um pouco.' },
      { id: 'nao', texto: 'Ainda não', frase: 'Ainda não gastei com produto.' },
    ],
  },
  palpite: {
    titulo: 'Com uma aplicação, você pega todo o trips da roça?',
    ajuda: 'O que você acha? Na próxima tela você mesmo testa.',
    opcoes: [
      { id: 'sim', texto: 'Pega todo', frase: '' },
      { id: 'nao', texto: 'Não pega todo', frase: '' },
    ],
  },
  sadia: {
    titulo: 'Você quer ter uma lavoura sadia assim?',
    foto: fotos.sadia,
    nota: 'Foto de outra lavoura, para mostrar uma planta sadia. O resultado muda de roça para roça.',
    opcoes: [
      { id: 'sim', texto: 'Quero, sim', frase: '' },
      { id: 'entender', texto: 'Primeiro quero entender meu problema', frase: '' },
    ],
  },
  quer: {
    titulo: 'Daqui para a frente, como você prefere?',
    opcoes: [
      { id: 'guia', texto: 'Aprender e fazer sozinho', detalhe: 'Com o guia digital de 36 páginas', foto: fotos.guia, frase: 'Prefiro aprender e fazer sozinho, com o guia.' },
      { id: 'junto', texto: 'Ter você me acompanhando', detalhe: '4 semanas pelo WhatsApp, serviço pago', foto: fotos.acompanhamento, frase: 'Prefiro ter o seu acompanhamento.' },
    ],
  },
} satisfies Record<string, Pergunta>;

export const fases = [
  { nome: 'Adulto', texto: 'Na flor e na ponteira. É o que você vê', depois: 'Diminuiu', dias: 'Tem de novo' },
  { nome: 'Ninfa', texto: 'Escondida na flor e no botão', depois: 'Parte escapou', dias: 'Vai virando pupa' },
  { nome: 'Ovo', texto: 'Dentro do tecido da planta', depois: 'Continua lá', dias: 'Vai virando ninfa' },
  { nome: 'Pupa', texto: 'Quase sempre no chão', depois: 'Continua lá', dias: 'Vai virando adulto', solo: true },
];

export const passosTeste = [
  'Segure uma folha branca embaixo da ponteira ou da flor.',
  'Dê três batidas firmes no ramo.',
  'Olhe na hora: o trips é um risquinho de 1 a 2 mm andando no papel.',
];

export const passosManejo = [
  { t: 'Ver se é trips mesmo', d: 'Antes de gastar. Ácaro, virose e calda forte também deixam a planta feia.' },
  { t: 'Contar', d: 'Bater a ponteira na folha branca, nos mesmos pontos, toda semana.' },
  { t: 'Pegar as quatro fases', d: 'Cuidar da planta, do chão e do mato em volta, e não só do adulto.' },
  { t: 'Voltar lá e conferir', d: 'Nos mesmos pontos, para saber se caiu de verdade.' },
];

// Consultoria para quem não chegou pelo trips. Não prometer cura nem resultado: planta com virose não volta ao normal.
export const passosConsultoria = [
  { t: 'Descobrir o que é', d: 'Você me manda foto e vídeo da roça. Se precisar de exame, eu te explico como fazer.' },
  { t: 'Ver o tamanho do problema', d: 'Quantos pés estão assim e em que parte da roça começou.' },
  { t: 'Segurar o que dá para segurar', d: 'O que fazer com a planta doente, com a ferramenta de poda e com a praga que espalha o problema.' },
  { t: 'Planejar o próximo plantio', d: 'Muda sadia e cuidado desde o começo, para não repetir o prejuízo.' },
];

/** Planta com virose não volta ao normal: nesse caso a pergunta é sobre o próximo plantio. */
export const sadiaVirose = 'No próximo plantio, você quer uma lavoura sadia assim?';

// Páginas do PDF atual. Nunca mostrar a 1, a 34 e a 35 (nome, registro e telefone) nem a 10 (texto sobreposto).
export const paginasGuia = [
  { src: '/guia/pagina-05.webp', alt: 'Página 5 do guia: tabela com o ciclo do trips e o ponto fraco de cada fase', titulo: 'O ciclo do trips' },
  { src: '/guia/pagina-29.webp', alt: 'Página 29 do guia: plano de ação de quatro semanas', titulo: 'O plano de 4 semanas' },
  { src: '/guia/pagina-31.webp', alt: 'Página 31 do guia: ficha da visita e lista do que conferir antes e depois de aplicar', titulo: 'A ficha para levar na roça' },
];
