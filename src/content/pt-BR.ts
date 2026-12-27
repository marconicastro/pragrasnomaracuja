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
    itens: [
      { src: '/travamento-ponteiras.jpg', w: 640, h: 853, titulo: 'Ponteira que não desenvolve', texto: 'Brotação curta, folhas novas pequenas e enroladas.' },
      { src: '/frutos-manchados.jpg', w: 640, h: 295, titulo: 'Fruto manchado', texto: 'Casca marcada perde valor na hora da venda.' },
    ],
    dica: {
      titulo: 'Teste rápido de campo',
      texto: 'Bata a ponteira ou a flor sobre uma folha de papel branco. O trips aparece como um risquinho claro ou escuro, de 1 a 2 mm, se mexendo.',
    },
  },
  ciclo: {
    titulo: 'As 4 fases do trips',
    intro: 'Quem mira só no adulto deixa as outras fases para trás, e a praga volta.',
    fases: [
      { nome: 'Ovo', texto: 'Fica dentro do tecido da planta, protegido.' },
      { nome: 'Ninfa', texto: 'Raspa e suga as partes novas: brotos, botões e flores.' },
      { nome: 'Pupa', texto: 'Em boa parte vai para o solo e não se alimenta.' },
      { nome: 'Adulto', texto: 'Voa, reinfesta a área e põe novos ovos.' },
    ],
  },
  erros: {
    titulo: 'Erros que custam caro',
    itens: [
      'Agir só quando o adulto já está em toda parte',
      'Esquecer ovos, ninfas e pupas',
      'Copiar a receita do vizinho sem olhar a própria lavoura',
      'Comprar o produto mais caro achando que resolve sozinho',
    ],
  },
  solucao: {
    titulo: 'Antes de gastar com calda, saiba o que você está combatendo',
    colunas: [
      { titulo: 'No escuro', itens: ['Aplica quando o estrago já apareceu', 'Mira só no adulto', 'Repete a receita do vizinho'] },
      { titulo: 'Com método', itens: ['Olha ponteira e flor antes de decidir', 'Considera as 4 fases da praga', 'Decide pelo que vê na própria lavoura'] },
    ],
  },
  guia: {
    titulo: 'O que vem no guia',
    itens: [
      { titulo: 'Ciclo do trips', texto: 'Ovo, ninfa, pupa e adulto: onde cada fase fica e por que mirar só no adulto não resolve.' },
      { titulo: 'Monitoramento', texto: 'Como olhar ponteira, flor e fruto e registrar o que você vê na própria lavoura.' },
      { titulo: 'Nível de ação', texto: 'Critérios para decidir quando agir, sem aplicar no escuro.' },
      { titulo: 'Rotação de modos de ação', texto: 'Como alternar modos de ação para não selecionar praga resistente.' },
      { titulo: 'Controle biológico', texto: 'Inimigos naturais e cuidados para não eliminá-los junto com a praga.' },
      { titulo: 'Práticas culturais', texto: 'Manejos da área que reduzem a pressão da praga.' },
      { titulo: 'Plano de manejo', texto: 'Um passo a passo para juntar tudo na rotina da lavoura.' },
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
    texto: 'Marconi Castro, auditor agrícola. Mais de 20 anos de agronegócio, com experiência direta com trips no maracujá.',
  },
  oferta: {
    titulo: 'Guia de Controle de Trips no Maracujá',
    itens: ['Ciclo do trips: ovo, ninfa, pupa e adulto', 'Monitoramento na lavoura', 'Nível de ação: quando agir', 'Rotação de modos de ação', 'Controle biológico', 'Práticas culturais', 'Plano de manejo'],
    preco: 'R$ 39,90',
    garantia: 'Garantia de 30 dias. Pagamento processado pela Cakto.',
    botao: 'COMPRAR AGORA',
  },
  aviso: 'Este material é educativo e não substitui o receituário agronômico. Defensivos só com receita de profissional habilitado. Os resultados variam conforme a lavoura, o clima e o manejo.',
  contato: 'maracujalucrativo@gmail.com',
};
