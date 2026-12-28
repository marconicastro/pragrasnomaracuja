# Checklist rápido de implementação e prova

Atualizado em 28/12/2026. Use em qualquer oferta; marque só o que foi conferido na tela ou com teste real, não o que "deve estar certo".

Estado de referência: página V3 em produção; PDF de 36 páginas no Cakto Members V3; Capig abandonado; UTMify congelado; EMQ de 27/12/2026 — Purchase 6,9/10, Lead/InitiateCheckout 9,3/10, PageView/ViewContent/AddToCart 6,1/10; meta de Purchase 9 ou mais pendente de compra de teste.

## 1. Produto, checkout e entrega

- [ ] Produto final revisado, sem promessa sem prova e com contato comercial correto
- [ ] Oferta ativa no checkout, link aberto e preço conferido
- [ ] Preço da página igual ao do checkout
- [ ] Entrega configurada (arquivo + capa, download liberado) e testada como comprador
- [ ] Suporte no canal comercial, sem número pessoal exposto

## 2. Página e domínio

- [ ] Domínio com SSL, raiz e `www` resolvendo para a página certa
- [ ] Página verdadeira: sem depoimento inventado, escassez falsa ou preço riscado fictício
- [ ] Termos e privacidade acessíveis
- [ ] Formulário funcionando e salvando o Lead
- [ ] Preview sem tracking de produção; nenhuma compra em URL de preview

## 3. Tracking

- [ ] Dataset/pixel correto no Events Manager; pixel antigo fora
- [ ] GTM web publicado; PageView, ViewContent, AddToCart, Lead e InitiateCheckout disparando uma vez cada
- [ ] sGTM publicado; tag de Purchase com `fbc`, `fbp`, IP, navegador e URL reais; geração de `fbp` desligada
- [ ] KV/Upstash conectado; Lead salvando dados de casamento por 90 dias
- [ ] Webhook de compra aprovada ativo, validado e com `event_id` determinístico por pedido
- [ ] Pixel/CAPI do checkout desativados (sem Purchase duplicado)
- [ ] Rastreador da página apontando para a oferta ativa, não para oferta morta
- [ ] Variáveis conferidas por nome em `VARIAVEIS_AMBIENTE.md`; segredo só na Vercel, Production, Sensitive
- [ ] Variáveis de Capig removidas e chave antiga revogada; nada de UTMify na estrutura

## 4. Prova antes de anúncio

- [ ] Compra de teste real entrando com `fbclid` e UTMs
- [ ] UTMs exatas no checkout e webhook respondendo 200
- [ ] Exatamente um Purchase no Events Manager
- [ ] Entrega recebida e aberta como comprador
- [ ] EMQ de cada evento anotado com data no README
- [ ] EMQ de Purchase abaixo da meta? Corrigir causa e repetir o teste antes de gastar

## 5. Anúncio de teste

- [ ] Autorização expressa do dono, com valor/dia e duração
- [ ] Um conjunto por vez, para a página já provada
- [ ] Audiências conferidas (compradores e semelhante, se usados)
- [ ] Leitura diária: gasto, compras rastreadas, custo por compra, EMQ
- [ ] Pausar se checkout, webhook ou entrega quebrarem

## 6. Depois de qualquer mudança

- [ ] README e guias atualizados no mesmo PR, com data
- [ ] Número novo só com medição; estimativa rotulada
- [ ] Segredo trocado = rotação provada e valor antigo revogado, sem registrar valor
- [ ] Versão publicada de GTM/sGTM anotada

## Se algo falhar

Siga `../troubleshooting/TROUBLESHOOTING.md` pelo sintoma. Não anuncie para compensar estrutura quebrada.
