# Troubleshooting da estrutura e do tracking

Atualizado em 28/12/2026. Sintoma → causa provável → como conferir → correção. Sem número sem medição: a referência atual é o EMQ de 27/12/2026 (Purchase 6,9/10; Lead/InitiateCheckout 9,3/10; PageView/ViewContent/AddToCart 6,1/10), com meta de Purchase 9 ou mais pendente de compra de teste.

Estado em 28/12/2026: página V3 em produção; PDF de 36 páginas no Cakto Members V3 como única entrega; Capig abandonado; UTMify congelado.

## Purchase não aparece no Events Manager

Confira, nesta ordem:

1. A compra foi aprovada de verdade no checkout (não só gerou Pix/boleto)?
2. O webhook de compra aprovada está ativo e apontando para a rota certa do domínio de produção?
3. Logs da função do webhook na Vercel: chegou, respondeu 200, erro de validação?
4. A tag de Purchase do sGTM disparou no Preview com esse evento?
5. Você está olhando o dataset/pixel correto e a janela de tempo certa? Evento de servidor pode levar alguns minutos.
6. Código de teste (`META_TEST_EVENT_CODE`) ativo sem querer: evento vai para Test Events, não para a atividade normal. Em produção, ele fica desligado.

Correção típica: webhook desativado/oferta errada, segredo do webhook divergente, ou tag do sGTM sem publicar a versão nova.

## Purchase duplicado

Causas: Pixel/CAPI do checkout ligados junto com a estrutura própria; `event_id` diferente entre navegador e servidor; webhook reenviado sem `event_id` determinístico por pedido.

Correção: uma única fonte de Purchase (estrutura própria), `event_id` estável por pedido e deduplicação conferida no Events Manager com compra de teste.

## EMQ de Purchase baixo

Leia o EMQ por evento, com data, e compare com o funil: se Lead/InitiateCheckout estão altos e o Purchase está baixo, o problema costuma estar no casamento servidor, não na página.

Causas já vistas nesta estrutura:

- KV/Upstash inacessível ou desconectado: o webhook não recupera `fbc`/`fbp`/IP/navegador. Reconecte, redeploy e prove com teste.
- E-mail/telefone diferentes entre formulário e checkout: sem casamento, o Purchase sai frio. Normalize igual dos dois lados e oriente o comprador a usar os mesmos dados.
- `fbc` descartado cedo demais ou timestamp em segundos: persistência de 90 dias e timestamp em milissegundos (ver guia de fbc).
- Tag do sGTM sem mapear IP, navegador e URL reais, ou gerando `fbp` falso: mapear campos reais e desligar geração automática.
- IP do servidor do checkout enviado como IP do comprador: remover; IP válido é o capturado na visita.

Não existe atalho de documentação: corrigiu, faz compra de teste com `fbclid` e anota o EMQ novo com data.

## fbc inválido, modificado ou ausente

- Formato esperado: `fb.1.<timestamp_ms>.<fbclid>`, sem edição manual.
- `fbclid` truncado por redirecionamento ou encurtador: preserve a query string até a página.
- Visita orgânica/direta não tem `fbclid`: `fbc` ausente é o comportamento correto, não se inventa.
- Cookie bloqueado/consentimento negado: respeite a escolha e não force captura.

## KV não salva ou não encontra

1. KV conectado ao projeto certo na Vercel, no ambiente de produção?
2. Variáveis do KV presentes depois da conexão? Redeploy feito?
3. Chave de busca normalizada igual no salvamento e no webhook (e-mail minúsculo, telefone só dígitos com DDI)?
4. TTL expirado (janela de 90 dias)?
5. Limite do plano atingido? Confira uso no painel antes de culpar o código.

Nunca crie rota pública para "ver" dado de comprador no KV. Depuração é pelo painel e por log sem dado pessoal.

## Eventos de navegador não disparam

- Guarda de ambiente: preview não dispara produção (correto). Teste no domínio oficial.
- Consentimento pendente/negado bloqueando a tag.
- GTM web não publicado ou gatilho com nome de evento diferente do dataLayer.
- Pixel de outro dataset instalado na página: confira o ID no Events Manager e no código, sem colar segredo em documento.
- Bloqueador de anúncio no navegador de teste: repita em janela limpa/celular.

## sGTM não recebe ou tag não dispara

1. Subdomínio de eventos resolvendo e com SSL válido?
2. Preview do sGTM recebendo a requisição do webhook?
3. Variáveis de Event Data com caminho exato do campo enviado?
4. Gatilho filtrando a origem certa (filtro errado = tag nunca dispara; sem filtro = risco de evento estranho entrar)?
5. Versão publicada depois da última alteração? Alteração em rascunho não vale em produção.

Capig não faz parte da estrutura atual: se algum guia antigo mandar configurar Capig, ignore e siga o sGTM. UTMify também está congelado.

## Webhook recebe, mas não processa

- Validação de segredo/assinatura falhando: confira o valor na Vercel e no checkout sem expor em chat/print; se vazou, rotacione.
- Evento diferente de compra aprovada sendo ignorado (correto).
- Erro ao buscar no KV ou ao enviar ao sGTM: log da função mostra a etapa; corrija a etapa, não desligue a validação.
- Resposta lenta/timeout: responda 200 e processe de forma resiliente, com `event_id` determinístico para reenvio não duplicar.

## Checkout ou entrega quebrados

- Link da página abrindo oferta morta/404: confira a oferta ativa no checkout e o rastreador da página apontando para ela.
- Preço da página diferente do checkout: corrija a página antes de anunciar.
- Comprador sem acesso: entrega configurada no canal certo (nesta oferta, Cakto Members V3 como único canal), arquivo e capa salvos, download liberado.
- Teste sempre como comprador, com compra real de teste, não só olhando o painel.

## Geolocalização por IP no limite

Serviço de geo por IP com cota diária (nesta estrutura já houve limite de 1.000 requisições/dia) pode parar de enriquecer cidade/estado. Isso degrada campo opcional; não invente geo, não trave o evento por isso e avalie cache/troca de provedor se virar gargalo medido.

## Logs e privacidade

- Log não imprime payload completo do comprador (e-mail, telefone, endereço).
- Rota de teste com dado real não fica em produção.
- Segredo que apareceu em documento/histórico: remover do arquivo não apaga o histórico; rotacione/revogue e registre a data da rotação sem o valor.

## FAQ

**Quanto tempo até o evento aparecer?** Navegador, quase imediato; servidor, alguns minutos. Se passar disso, siga a seção de Purchase ausente.

**Posso testar sem comprar?** Preview de GTM/sGTM e Test Events provam disparo, não provam casamento nem entrega. A prova da estrutura é compra de teste real.

**Preciso de Capig e sGTM juntos?** Não nesta estrutura. sGTM é o caminho atual; Capig foi abandonado.

**Funciona com outro checkout?** A estrutura sim, trocando webhook, campos e entrega conforme o guia do zero. Prove de novo com compra de teste na nova oferta.

**EMQ alto no Lead garante Purchase bom?** Não. São eventos e caminhos diferentes; meça cada um com data.
