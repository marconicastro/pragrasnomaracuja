// Textos da página de vendas. A versão em espanhol será uma cópia deste arquivo.
export const conteudo = {
  topo: {
    etiqueta: 'Para quem produz maracujá',
    titulo: 'Ponteira travada e fruto manchado? Pode ser trips.',
    sub: 'Um guia prático para reconhecer a praga, entender o ciclo dela e parar de aplicar no escuro.',
    botao: 'Quero o guia por R$ 39,90',
  },
  clima: {
    titulo: 'Tempo quente e seco é o que o trips gosta',
    texto: 'Com estiagem e temperatura alta, a praga se multiplica mais rápido. Esperar o estrago aparecer no fruto é começar atrasado.',
  },
  sinais: {
    titulo: 'O que olhar na sua lavoura',
    // Confirmar o diagnostico desta foto antes de publicar
    fruto: { titulo: 'Fruto manchado', texto: 'Casca marcada perde valor na hora da venda.', alt: 'Frutos verdes de maracujá com manchas claras na casca' },
    dica: {
      titulo: 'Teste rápido de campo',
      texto: 'Bata a ponteira ou a flor sobre uma folha de papel branco. O trips aparece como um risquinho claro ou escuro, de 1 a 2 mm, se mexendo.',
    },
  },
  ciclo: {
    titulo: 'As 4 fases do trips',
    intro: 'Quem mira só no adulto deixa as outras fases para trás, e a praga volta.',
    naPlanta: 'Na planta',
    noSolo: 'No solo',
    fecho: 'Do adulto saem novos ovos, e o ciclo recomeça.',
    fases: [
      { nome: 'Ovo', texto: 'Fica dentro do tecido da planta, protegido.' },
      { nome: 'Ninfa', texto: 'Raspa e suga as partes novas: brotos, botões e flores.' },
      { nome: 'Pupa', texto: 'Em boa parte vai para o solo e não se alimenta.' },
      { nome: 'Adulto', texto: 'Voa, reinfesta a área e põe novos ovos.' },
    ],
  },
  virose: {
    titulo: 'Virose do endurecimento é outra história',
    texto: 'O endurecimento dos frutos é causado por vírus (no Brasil, principalmente o CABMV), transmitido por pulgões e por ferramentas e mãos contaminadas. Não é dano do trips. Se suspeitar de virose, procure um agrônomo para confirmar.',
  },
  solucao: {
    titulo: 'Antes de gastar com calda, saiba o que você está combatendo',
    colunas: [
      { titulo: 'No escuro', itens: ['Aplica quando o estrago já apareceu', 'Mira só no adulto', 'Repete a receita do vizinho'] },
      { titulo: 'Com método', itens: ['Olha ponteira e flor antes de decidir', 'Considera as 4 fases da praga', 'Decide pelo que vê na própria lavoura'] },
    ],
  },
  // Preencher SO a partir do PDF final entregue pela Cakto. Vazio = nao aparece em producao.
  guia: {
    titulo: 'O que vem no guia',
    itens: [
      { titulo: '36 páginas em PDF', texto: 'Guia Premium Trips no Maracujá, edição dez/2026, com acesso pela área de membros da Cakto.' },
      { titulo: 'Reconhecer e monitorar', texto: 'Sinais na ponteira, na flor e no fruto, teste da folha branca e armadilhas azuis.' },
      { titulo: 'Manejo por fase', texto: 'Ciclo do trips, manejo cultural, controle biológico e regras de rotação de grupos, sem calendário de pulverização.' },
      { titulo: 'Aplicação com critério', texto: 'Horário protegendo a mamangava, segurança, carência e conferência do registro no Agrofit.' },
      { titulo: 'Plano e fichas', texto: 'Plano de 4 semanas e fichas imprimíveis de monitoramento e de rotação/aplicação.' },
    ],
  },
  // Só preencher com conteúdo real. Vazio = a seção não aparece.
  depoimentos: [] as { nome: string; cidade: string; texto: string }[],
  paginas: [] as { src: string; alt: string }[],
  faq: {
    titulo: 'Perguntas frequentes',
    itens: [
      { p: 'Como recebo o guia?', r: 'O pagamento é feito na Cakto, e o acesso é enviado depois da confirmação.' },
      { p: 'Serve para outras culturas?', r: 'O guia foi escrito para o maracujá.' },
      { p: 'O guia substitui o agrônomo?', r: 'Não. Para comprar e aplicar defensivo é preciso receita de profissional habilitado.' },
      { p: 'E se eu não gostar?', r: 'Você tem 30 dias de garantia para pedir o dinheiro de volta.' },
    ],
  },
  autor: {
    titulo: 'Quem está do outro lado',
    nome: 'Marconi Castro',
    texto: 'Marconi Castro, técnico em agropecuária. Vendas de defensivos e insumos e assistência técnica a produtores de 2014 a 2025 no oeste baiano, com experiência direta com trips no maracujá.',
  },
  oferta: {
    titulo: 'Guia de Controle de Trips no Maracujá',
    capa: '/capa-guia.svg',
    preco: 'R$ 39,90',
    garantia: 'Garantia de 30 dias. Pagamento processado pela Cakto.',
    botao: 'Comprar agora',
  },
  aviso: 'Este material é educativo e não substitui o receituário agronômico. Defensivos só com receita de profissional habilitado. Os resultados variam conforme a lavoura, o clima e o manejo.',
  contato: 'maracujalucrativo@gmail.com',
};
