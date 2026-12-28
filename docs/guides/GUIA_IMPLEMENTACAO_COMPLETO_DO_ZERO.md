# Guia completo: montar a estrutura de uma oferta do zero

Atualizado em 28/12/2026. Passo a passo reutilizável: página, checkout, entrega, tracking e prova antes de anúncio. O exemplo de estado é o Maracujá Zero Pragas; troque nomes, domínio, produto e IDs na próxima oferta.

## Estado de referência (28/12/2026)

- Página V3 publicada em produção, sem alegação falsa.
- Guia Premium de 36 páginas entregue pelo Cakto Members V3, único canal de entrega; entrega antiga por e-mail/Drive desligada.
- Tracking: GTM web + sGTM (Stape) + KV/Upstash + webhook do checkout. Capig abandonado; UTMify congelado.
- EMQ medido em 27/12/2026: Purchase 6,9/10; Lead/InitiateCheckout 9,3/10; PageView/ViewContent/AddToCart 6,1/10. Meta de Purchase 9 ou mais, pendente de compra de teste.
- Ordem obrigatória: estrutura → página → prova de compra → só então anúncio, com autorização expressa do dono.

## Princípios

1. Verdade na página e no produto: nada de depoimento inventado, escassez falsa, preço riscado fictício ou promessa de resultado.
2. Número só com medição e data. Estimativa se rotula estimativa.
3. Segredo nunca em código, documentação, print ou chat; só em variável de ambiente e cofre.
4. Uma frente por vez: feche e prove uma etapa antes de abrir outra.
5. Quem aprova gasto, publicação e mudança em produção é o dono da oferta.

## Fase 1 — Produto e entrega

- [ ] Produto final revisado (conteúdo, ortografia, promessas removidas, contato comercial correto).
- [ ] Arquivo final no formato de entrega (ex.: PDF), com capa.
- [ ] Checkout criado: oferta ativa, preço conferido abrindo o link, downsells/upsells só se existirem de verdade.
- [ ] Entrega configurada e testada como comprador (ex.: área de membros com download liberado).
- [ ] Suporte definido: canal, horário e respostas prontas, sem expor número pessoal.

## Fase 2 — Domínio e site

- [ ] Domínio registrado no nome do dono, vencimento anotado com alerta de renovação.
- [ ] DNS apontado para a Vercel, SSL ativo, raiz redirecionando para `www` (ou o padrão escolhido).
- [ ] Projeto na Vercel com deploy de produção a partir da branch principal.
- [ ] Página com: promessa verdadeira, o que vem no produto, preço igual ao checkout, garantia real se houver, perguntas frequentes, termos e privacidade acessíveis.
- [ ] Formulário curto antes do checkout (nome, e-mail, telefone), quando a estratégia usa Lead.
- [ ] Preview protegido e sem disparar tracking de produção; nunca comprar em URL de preview.

## Fase 3 — Tracking

Siga os guias específicos:

- DataLayer, GTM web e sGTM: `GUIA_COMPLETO_IMPLEMENTACAO_DATALAYER.md`
- `fbc` no Purchase via webhook: `GUIA_COMPLETO_IMPLEMENTACAO_FBC_PURCHASE_WEBHOOK.md`
- Variáveis: `../reference/VARIAVEIS_AMBIENTE.md`

Resumo da montagem:

- [ ] Dataset/pixel correto conferido no Events Manager; pixel antigo fora.
- [ ] GTM web instalado; eventos PageView, ViewContent, AddToCart, Lead e InitiateCheckout com `event_id`.
- [ ] sGTM (Stape) com subdomínio próprio de eventos e tag CAPI de Purchase mapeada (IP, navegador, URL e `fbc` reais; geração de `fbp` desligada).
- [ ] KV/Upstash conectado à Vercel; Lead salvando dados de casamento por 90 dias.
- [ ] Webhook de compra aprovada do checkout apontando para a rota própria, com validação e `event_id` determinístico por pedido.
- [ ] Pixel/CAPI dentro do checkout desativados para não duplicar o Purchase.
- [ ] Rastreador do checkout, se usado na página, apontando para a oferta ativa (oferta morta gera 404 e perde dado).

Ferramentas fora da estrutura atual, não replicar por hábito: Capig (abandonado nesta oferta) e UTMify (congelado). Se uma nova oferta for usar algo assim, decida antes, documente o porquê e prove com compra de teste.

## Fase 4 — Audiências e conteúdo (antes de gastar)

- [ ] Público de compradores existentes criado a partir de lista legítima, sem exibir dado pessoal em documento.
- [ ] Semelhante (lookalike) criado e preenchendo, se fizer sentido para a oferta.
- [ ] Palavras negativas/comentários: lista revisada para não esconder reclamação real de cliente.
- [ ] Conteúdo orgânico programado com fuso horário conferido na ferramenta (horário real do primeiro post confirmado na tela, não presumido).
- [ ] Canal de suporte conectado à página/perfil comercial.

## Fase 5 — Prova (compra de teste)

- [ ] Entrar pela página com `fbclid` e UTMs de teste, preencher o formulário e comprar de verdade.
- [ ] UTMs exatas no checkout; webhook 200; exatamente um Purchase no Events Manager.
- [ ] Entrega recebida e aberta como comprador.
- [ ] EMQ de cada evento anotado com data no README.
- [ ] Se o EMQ de Purchase ficar abaixo da meta, corrigir causa (casamento, KV, `fbc`, IP/navegador) e repetir o teste. Não anunciar para "ver se melhora".

## Fase 6 — Anúncio de teste

- [ ] Autorização expressa do dono, com valor/dia e duração definidos.
- [ ] Começar pequeno, um conjunto por vez, para a página já provada.
- [ ] Ler custo por compra e EMQ com dado real; pausar se a estrutura quebrar (checkout, webhook, entrega).
- [ ] Escalar só com compra rastreada e margem conhecida, nunca com número de documentação antiga.

## Manutenção

- Semanal: Events Manager (duplicidade, EMQ, eventos parados), webhook, entrega e suporte.
- Mensal: variáveis e acessos (quem tem acesso, segredo para rotacionar), domínio, assinaturas e custos da estrutura.
- A cada mudança: atualizar README e guias no mesmo PR, com data e medição nova quando houver.
- Segredo que já apareceu em documentação ou histórico: remover do arquivo atual não apaga o histórico; rotacione/revogue o valor e só então considere resolvido.

## Replicar em outra oferta — o que trocar

| Item | Trocar |
|---|---|
| Domínio, projeto Vercel, repositório | novo |
| Produto, preço, checkout, oferta, entrega | novo |
| Pixel/dataset, GTM web, sGTM, subdomínio de eventos | novo |
| KV, variáveis de ambiente, segredos | novo, nunca reaproveitar valor |
| Página, conteúdo, audiências | novo, sem copiar alegação |
| Estrutura de eventos, guias, checklist de prova | reaproveitar |

## Checklist final antes de anunciar

- [ ] Produto e entrega provados como comprador
- [ ] Página verdadeira, preço igual ao checkout
- [ ] Tracking provado com compra de teste e EMQ datado
- [ ] Um único Purchase, sem duplicidade
- [ ] Suporte funcionando no canal comercial
- [ ] Autorização expressa de gasto registrada
