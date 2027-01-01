// Textos, fotos e dados da página de vendas longa.

export const preco = 'R$\u00a039,90';
export const taxa = 'R$\u00a00,99';

// Capa do guia, em public/. Para trocar, ponha o arquivo com um NOME NOVO e ajuste aqui
// (com o mesmo nome, a versão antiga pode continuar em cache).
// pronta: true  = imagem já em 3D, com fundo transparente (a página não inclina de novo).
// pronta: false = capa plana na proporção 2:3; o efeito de livro é feito na página.
export const capa = { src: '/capa-guia-folha.webp', largura: 900, altura: 1254, pronta: true };

// Identificação de quem vende (Decreto 7.962/2013, art. 2º).
// Campo vazio aparece como "a preencher" na prévia e IMPEDE o build de produção.
export const vendedor = {
  nome: '',
  documento: '',
  endereco: '',
  whatsapp: '', // só números: 55 + DDD + número
  email: 'maracujalucrativo@gmail.com',
};

export type Foto = { src: string; alt: string; pedido: string };

// src vazio = espaço marcado na prévia; em produção o espaço não aparece.
// Não colocar legenda de trips sem confirmação do diagnóstico.
export const fotos = {
  teste: { src: '', alt: '', pedido: 'Folha branca com o trips em cima, bem de perto' },
  paginas: [
    { src: '', alt: '', pedido: 'Página do guia: sinais na planta' },
    { src: '', alt: '', pedido: 'Página do guia: manejo por fase' },
    { src: '', alt: '', pedido: 'Ficha de monitoramento' },
  ],
  galeria: [
    { src: '', alt: '', pedido: 'Lavoura aberta, com o celular deitado' },
    { src: '', alt: '', pedido: 'Ponteira travada, de perto' },
    { src: '', alt: '', pedido: 'Flor ou botão, de perto' },
    { src: '', alt: '', pedido: 'Fruto manchado, de perto' },
    { src: '', alt: '', pedido: 'Mão mostrando a planta, sem rosto' },
  ],
} satisfies { teste: Foto; paginas: Foto[]; galeria: Foto[] };

export const sinais = [
  { t: 'A ponteira travou', d: 'As folhas novas saem pequenas e enroladas, e o ramo para de crescer.' },
  { t: 'O botão e a flor caem', d: 'A planta floresce, mas parte da florada não vira fruto.' },
  { t: 'O fruto fica marcado', d: 'A casca mancha quando o fruto ainda é novo, e a marca cresce com ele.' },
  { t: 'Você aplicou, e voltou', d: 'Por uns dias parece resolvido. Depois a praga aparece de novo.' },
];

export const erros = [
  { t: 'Mirar só no adulto', d: 'O adulto é o que você vê voando. O ovo, a ninfa e a pupa continuam na lavoura e viram a próxima leva.' },
  { t: 'Pagar qualquer um com uma bomba costal', d: 'Quem aplica sem conhecer a fase da cultura e a fase da praga trabalha no escuro. E o custo da calda é seu.' },
  { t: 'Comprar sem ninguém olhar a lavoura', d: 'Sem saber o que está no pé, a compra vira palpite. Produto caro não corrige diagnóstico errado.' },
  { t: 'Copiar a receita do vizinho', d: 'A pressão da praga, o clima e o manejo dele são outros. O que serviu lá pode não servir aqui.' },
  { t: 'Esperar o fruto manchar', d: 'Quando a marca aparece na casca, o dano já foi feito. Ela não sai mais, e o fruto perde valor.' },
];

export const fases = [
  { t: 'Ovo', d: 'Fica dentro do tecido da planta, protegido.' },
  { t: 'Ninfa', d: 'Raspa e suga as partes novas: brotos, botões e flores.' },
  { t: 'Pupa', d: 'Em boa parte vai para o solo. Não se alimenta e quase ninguém procura.' },
  { t: 'Adulto', d: 'Voa, reinfesta a área e põe novos ovos.' },
];

export const passosTeste = [
  'Pegue uma folha de papel branco.',
  'Segure embaixo da ponteira ou da flor.',
  'Bata de leve algumas vezes.',
  'Procure risquinhos claros ou escuros, de 1 a 2 mm, andando no papel.',
];

export const comparacao = [
  { o: 'Quem causa', trips: 'Um inseto pequeno, que raspa e suga as partes novas.', virose: 'Um vírus. No Brasil, principalmente o CABMV.' },
  { o: 'Como chega', trips: 'Voando, de plantas hospedeiras e de áreas vizinhas.', virose: 'Por pulgões, mãos e ferramentas contaminadas.' },
  { o: 'Sinal que chama atenção', trips: 'Ponteira travada, folha nova enrolada, botão caindo.', virose: 'Fruto duro e deformado, folha com mosaico.' },
  { o: 'O guia resolve?', trips: 'É para isso que ele foi escrito.', virose: 'Não. Procure um agrônomo para confirmar.' },
];

export const capitulos = [
  { t: 'Reconhecer', d: 'Os sinais na ponteira, na flor e no fruto, para você não confundir trips com outro problema.' },
  { t: 'Monitorar', d: 'O teste da folha branca e as armadilhas azuis, para saber quando a praga está subindo.' },
  { t: 'Entender o ciclo', d: 'O que acontece no ovo, na ninfa, na pupa e no adulto, e por que isso muda a sua decisão.' },
  { t: 'Manejar por fase', d: 'Manejo cultural, controle biológico e as regras para alternar grupos de defensivos, sem calendário fixo de pulverização.' },
  { t: 'Aplicar com critério', d: 'O horário que protege a mamangava, a segurança de quem aplica, a carência e a conferência do registro no Agrofit.' },
  { t: 'Seguir o plano', d: 'Um plano de 4 semanas e fichas para imprimir, com espaço para anotar o que viu e o que aplicou.' },
];

export const uso = [
  { t: 'Leia no celular', d: 'O acesso chega pelo e-mail da compra. Dá para baixar o PDF e abrir na roça.' },
  { t: 'Olhe a lavoura', d: 'Faça o teste da folha branca e preencha a ficha de monitoramento.' },
  { t: 'Veja qual fase está lá', d: 'Compare com o guia antes de pensar em comprar qualquer coisa.' },
  { t: 'Decida e anote', d: 'Siga o plano, registre o que fez e volte a olhar. Defensivo, só com receita.' },
];

export const serve = [
  'Você planta maracujá e viu ponteira travada ou flor caindo.',
  'Você já aplicou, melhorou e depois voltou.',
  'Você quer entender a praga antes de gastar de novo.',
  'Você topa olhar a lavoura toda semana e anotar.',
];
export const naoServe = [
  'Você procura um produto milagroso para aplicar uma vez só.',
  'Seu problema é virose, doença de fungo ou falta de adubo.',
  'Sua cultura é outra. O guia foi escrito para o maracujá.',
  'Você quer uma receita de defensivo. Isso exige profissional habilitado.',
];

export const trajetoria = [
  { a: '2006', t: 'Formação em técnico agropecuário' },
  { a: '2006 a 2012', t: 'Fazendas no oeste da Bahia: monitoramento de pragas em soja, algodão e milho e coordenação de aplicação' },
  { a: '2012 a 2014', t: 'Auditoria de campo' },
  { a: '2014 a 2024', t: 'Assistência a produtores, análise de solo e monitoramento, com passagem por tecnologia de aplicação' },
  { a: 'Desde dez/2024', t: 'Maracujá, na região onde nasceu' },
];

export const extras = [
  { t: 'Adubação no Maracujá', d: '27 páginas com cronogramas, tabelas de NPK, fertirrigação e sinais de deficiência.', p: 'R$ 17,90' },
  { t: '30 Pragas e Doenças no Maracujá', d: 'Para quando o problema não é trips e você precisa saber por onde começar.', p: 'R$ 17,90' },
  { t: 'Produção de Mudas de Maracujá', d: 'Para quem vai formar ou renovar a lavoura com muda própria.', p: 'R$ 15,90' },
];

export const perguntas = [
  { p: 'Como recebo o guia?', r: 'O pagamento é feito na Cakto. Depois da confirmação, o acesso é liberado na área de membros, com o e-mail usado na compra. Nada é enviado pelos Correios.' },
  { p: 'Consigo ler no celular?', r: 'Sim. O guia é um PDF de 36 páginas. Você pode ler na tela ou baixar o arquivo.' },
  { p: 'Quanto vou pagar no total?', r: `${preco} pelo guia, mais ${taxa} de taxa de serviço da Cakto. Os guias extras são opcionais e só entram se você marcar.` },
  { p: 'O guia acaba com o trips?', r: 'Nenhum guia pode prometer isso. Ele ensina a reconhecer a praga, acompanhar e decidir melhor. O resultado depende da lavoura, do clima e do manejo.' },
  { p: 'Ele diz qual defensivo usar?', r: 'Ele explica como alternar os grupos e como conferir o registro no Agrofit. Para comprar e aplicar defensivo, é preciso receita de profissional habilitado.' },
  { p: 'Meu fruto está duro e deformado. Serve?', r: 'Fruto duro e deformado costuma ser virose, e o guia não trata disso. Confirme com um agrônomo antes de comprar.' },
  { p: 'Tenho poucos pés. Vale para mim?', r: 'O método é olhar, identificar a fase e decidir. Ele serve para poucas linhas ou para uma área maior.' },
  { p: 'E se eu não gostar?', r: 'Você tem 30 dias para pedir o dinheiro de volta, pela Cakto ou pelo nosso contato no rodapé.' },
];
