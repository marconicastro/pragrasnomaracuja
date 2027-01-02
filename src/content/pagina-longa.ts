// Textos, fotos e dados da página de vendas longa.

export const preco = 'R$\u00a039,90';
export const taxa = 'R$\u00a00,99';

// Capa do guia, em public/. Para trocar, ponha o arquivo com um NOME NOVO e ajuste aqui
// (com o mesmo nome, a versão antiga pode continuar em cache).
// pronta: true  = imagem já em 3D, com fundo transparente (a página não inclina de novo).
// pronta: false = capa plana na proporção 2:3; o efeito de livro é feito na página.
export const capa = { src: '/venda/capa-trips.webp', largura: 900, altura: 1254, pronta: true };

// Nome, CNPJ e endereço ficam só na Vercel (NEXT_PUBLIC_VENDEDOR), porque o repositório é público.
export const email = 'maracujalucrativo@gmail.com';

export type Foto = { src: string; alt: string; pedido: string };

// De cima para baixo, onde cada fase vive.
export const estratos = [
  { t: 'Adulto', d: 'Voando. É o que você vê.' },
  { t: 'Ovo', d: 'Dentro da folha e do botão. A calda passa por cima.' },
  { t: 'Ninfa', d: 'No broto e na flor, raspando e sugando. Também chamada de larva.' },
  { t: 'Pupa', d: 'Boa parte no chão. Quase ninguém olha ali.' },
];

// Páginas do PDF atual (36 páginas, edição dez/2026). Nunca mostrar a 1, a 34 e a 35: trazem nome, registro e telefone.
export const paginas: Foto[] = [
  { src: '/guia/pagina-05.webp', alt: 'Página 5 do guia: tabela com o ciclo do trips, onde cada fase fica e o ponto fraco dela', pedido: 'Onde cada fase se esconde e o ponto fraco dela' },
  { src: '/guia/pagina-12.webp', alt: 'Página 12 do guia: como posicionar, ler e trocar as armadilhas azuis', pedido: 'Como usar a armadilha azul' },
  { src: '/guia/pagina-29.webp', alt: 'Página 29 do guia: plano de ação de quatro semanas', pedido: 'O plano de quatro semanas' },
  { src: '/guia/pagina-31.webp', alt: 'Página 31 do guia: ficha da visita e listas do que conferir antes e depois de aplicar', pedido: 'Ficha para imprimir e levar pra roça' },
];

// A história, na mesma ordem e com as mesmas falas dos anúncios.
// Só a flor e o fruto maduro são trips confirmado. Nas outras imagens a causa não é conhecida: manter "incerto".
export type Cena = { t: string; d: string; img: string; alt: string; video?: string; incerto?: boolean; escuro?: boolean; pos?: string };
export const historia: Cena[] = [
  { t: 'Você passa na rua, olha de longe, e tá tudo verde.', d: 'Bonito. Parece que esse ano vai.', img: '/venda/lavoura-720.webp', video: '/venda/lavoura-720.mp4', alt: 'Linha de maracujá vista de longe, com céu azul', pos: '60% 100%' },
  { t: 'Aí você bate a mão na ponteira: travada.', d: 'A folha nova vem miúda, enrolada, e o ramo não vai pra frente.', img: '/venda/ponteira.webp', alt: 'Ponteiras de maracujazeiro com folhas novas amareladas e enroladas', incerto: true, pos: '35% 40%' },
  { t: 'Procura o botão, e ele apodreceu.', d: 'Era pra virar flor. Era pra virar fruto.', img: '/venda/botao.webp', video: '/venda/botao.mp4', alt: 'Botão de maracujá apodrecido na ponta', incerto: true, pos: '50% 75%' },
  { t: 'E o fruto que vingou, manchou.', d: 'O comprador bate o olho, torce o nariz e joga o seu preço lá embaixo.', img: '/venda/fruto.webp', alt: 'Frutos verdes de maracujá com manchas claras na casca', incerto: true, pos: '42% 50%' },
  { t: 'Você corre na revenda e compra o mais caro.', d: 'Bota a bomba nas costas e aplica. Com três dias o bicho tá lá de novo.', img: '/venda-rua.webp', alt: 'Rua entre duas linhas de maracujá', escuro: true },
  { t: 'Ó ele aí, dentro da flor.', d: 'Esses risquinhos escuros são o trips. Ele é tão miúdo que você olha para a flor e não vê.', img: '/venda/flor.webp', video: '/venda/flor.mp4', alt: 'Trips, risquinhos escuros, andando na flor do maracujá', pos: '52% 62%' },
];

// Posição, em % da foto trips-na-flor.webp, dos insetos bem visíveis. O bicho do canto de cima é formiga.
export const insetos = [
  { x: 30.3, y: 49 },
  { x: 57.1, y: 60.2 },
  { x: 64.6, y: 52.8 },
  { x: 27, y: 86.6 },
  { x: 37.8, y: 96 },
];

export const comparacao = [
  { o: 'O que é', trips: 'Um bichinho que raspa e suga broto, botão e flor.', virose: 'Um vírus que entra na planta toda.' },
  { o: 'Como chega', trips: 'Voando, do mato e da roça do lado.', virose: 'Principalmente pelo pulgão. Mão e ferramenta suja também passam.' },
  { o: 'O que você vê', trips: 'Ponteira travada, folha nova enrolada, flor caindo.', virose: 'Folha com mosaico, fruto duro e com pouca polpa.' },
  { o: 'O guia serve?', trips: 'Serve. Foi escrito para isso.', virose: 'Só ajuda a separar um do outro. Não cura. Se for só virose, não compre.' },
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

export const serve = [
  'Sua ponteira travou ou a flor tá caindo.',
  'Você aplicou, melhorou uns dias e voltou tudo.',
  'Você quer entender o bicho antes de gastar de novo.',
  'Você topa olhar a roça toda semana e anotar.',
];
export const naoServe = [
  'Você quer um produto milagroso pra aplicar uma vez só.',
  'Seu problema é virose, doença de fungo ou falta de adubo.',
  'Você planta outra coisa. O guia é só de maracujá.',
  'Você quer receita de defensivo. Isso só com profissional habilitado.',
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
