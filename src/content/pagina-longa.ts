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
  // Páginas do PDF atual (36 páginas, edição dez/2026). Não mostrar a 1 e a 34: trazem nome e registro.
  paginas: [
    { src: '/guia/pagina-05.webp', alt: 'Página 5 do guia: tabela com o ciclo do trips, onde cada fase fica e o ponto fraco dela', pedido: 'O ciclo e o ponto fraco de cada fase' },
    { src: '/guia/pagina-12.webp', alt: 'Página 12 do guia: como posicionar, ler e trocar as armadilhas azuis', pedido: 'Como usar a armadilha azul' },
    { src: '/guia/pagina-29.webp', alt: 'Página 29 do guia: plano de ação de quatro semanas', pedido: 'O plano de quatro semanas' },
    { src: '/guia/pagina-31.webp', alt: 'Página 31 do guia: ficha da visita e listas do que conferir antes e depois de aplicar', pedido: 'Ficha para imprimir e levar' },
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
  { t: 'Ninfa', d: 'Também chamada de larva. Raspa e suga brotos, botões e flores.' },
  { t: 'Pupa', d: 'Em boa parte vai para o solo. Não se alimenta e quase ninguém procura.' },
  { t: 'Adulto', d: 'Voa, reinfesta a área e põe novos ovos.' },
];

export const passosTeste = [
  'Segure uma folha branca embaixo da ponteira ou da flor, sem encostar.',
  'Dê três batidas firmes no ramo.',
  'Conte na hora os risquinhos de 1 a 2 mm andando no papel. O adulto voa rápido.',
  'Repita em pelo menos 10 pontos, sem escolher só a planta mais feia.',
];

export const comparacao = [
  { o: 'Quem causa', trips: 'Um inseto pequeno, que raspa e suga as partes novas.', virose: 'Um vírus. No Brasil, principalmente o CABMV.' },
  { o: 'Como chega', trips: 'Voando, de plantas hospedeiras e de áreas vizinhas.', virose: 'Por pulgões, mãos e ferramentas contaminadas.' },
  { o: 'Sinal que chama atenção', trips: 'Ponteira travada, folha nova enrolada, botão caindo.', virose: 'Fruto duro e deformado, folha com mosaico.' },
  { o: 'O guia resolve?', trips: 'É para isso que ele foi escrito.', virose: 'Ajuda a diferenciar, mas não cura. Planta com virose pede outro manejo.' },
];

// Sumário da página 2 do PDF.
export const capitulos = [
  { t: 'Conhecer', p: '4 a 9', d: 'As espécies, o ciclo, o dano na folha, na flor e no fruto, e como separar trips de ácaro, falta de adubo e virose.' },
  { t: 'Monitorar', p: '10 a 14', d: 'Onde olhar, o teste da folha branca, a armadilha azul e o ponto em que vale agir ou esperar.' },
  { t: 'Prevenir', p: '15 a 18', d: 'Mato que abriga a praga, adubação, poda, água e os inimigos naturais que trabalham a seu favor.' },
  { t: 'Intervir', p: '19 a 24', d: 'Os grupos de defensivos, como alternar sem repetir o mesmo modo de ação e como conferir o registro no Agrofit.' },
  { t: 'Aplicar', p: '25 a 28', d: 'Calda que chega na flor e na ponteira, horário que protege a mamangava, carência, segurança e como medir se funcionou.' },
  { t: 'Executar', p: '29 a 33', d: 'O plano de 4 semanas, o ajuste por fase da cultura e três fichas para imprimir e levar para a roça.' },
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
  { p: 'Ele diz qual defensivo usar?', r: 'Não traz receita, dose nem calendário de produto. Ele explica os grupos, como alternar e como conferir no Agrofit o que tem registro para trips no maracujá. Para comprar e aplicar defensivo, é preciso receita de profissional habilitado.' },
  { p: 'Meu fruto está duro e deformado. Serve?', r: 'Fruto duro e deformado costuma ser virose, transmitida por pulgão e ferramenta suja, não por trips. O guia tem uma página para ajudar a separar os dois, mas não resolve a virose. Se for só isso, não compre.' },
  { p: 'Tenho poucos pés. Vale para mim?', r: 'O método é olhar, identificar a fase e decidir. Ele serve para poucas linhas ou para uma área maior.' },
  { p: 'E se eu não gostar?', r: 'Você tem 30 dias para pedir o dinheiro de volta, pela Cakto ou pelo nosso contato no rodapé.' },
];
