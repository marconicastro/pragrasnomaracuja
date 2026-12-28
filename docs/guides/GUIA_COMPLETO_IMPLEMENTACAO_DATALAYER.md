# Guia de implementação: DataLayer, GTM web e GTM server-side

Atualizado em 28/12/2026. Passo a passo reutilizável em outra oferta: troque domínio, pixel, containers, checkout e produto; a estrutura de eventos permanece.

## Estado de referência (Maracujá Zero Pragas, 28/12/2026)

- Página V3 publicada em produção.
- Guia Premium de 36 páginas entregue pelo Cakto Members V3 (único canal de entrega).
- Capig abandonado (não pagar, não recriar). UTMify congelado, fora da estrutura.
- EMQ medido em 27/12/2026: Purchase 6,9/10; Lead e InitiateCheckout 9,3/10; PageView, ViewContent e AddToCart 6,1/10.
- Meta: EMQ de Purchase 9 ou mais, pendente de compra de teste com `fbclid` provando a melhora.
- Nenhum número entra nesta documentação sem medição datada. Não existe DQS nem ranking de mercado comprovados aqui.

## Arquitetura

```
Navegador
  página → dataLayer → GTM web → Meta Pixel (eventos de navegador)
                │
                ├→ localStorage (persistência no aparelho)
                └→ /api/save-tracking → KV/Upstash (fbp, fbc, IP, navegador, URL, UTMs)

Servidor
  checkout (webhook de compra aprovada) → /api/webhook-cakto
      → casamento no KV por e-mail/telefone normalizados
      → sGTM (Stape, subdomínio próprio) → Meta CAPI → Purchase
```

Regras que não mudam entre ofertas:

1. Um único dataset/pixel correto por oferta. Confira o ID no Events Manager antes de codar; pixel antigo desligado não volta.
2. Pixel/CAPI dentro do checkout ficam desativados quando o Purchase sai pela estrutura própria, para não duplicar.
3. Todo evento que existe nos dois lados (navegador e servidor) leva o mesmo `event_id`, para a Meta deduplicar.
4. Nunca inventar `fbp`, IP ou navegador. Se não foi capturado de verdade, o campo vai vazio.
5. Segredo só em variável de ambiente da Vercel (Production, marcada como Sensitive). Nunca em código, documentação, print ou chat.
6. Preview não dispara evento de produção: use a guarda de ambiente do projeto e nunca compre em URL de preview.

## Formato base do dataLayer

```js
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({
  event: 'generate_lead',          // nome GA4 no dataLayer
  event_id: '<uuid-ou-id-estavel>',
  ecommerce: {
    currency: 'BRL',
    value: 39.90,
    items: [{ item_id: '<id-do-produto>', item_name: '<nome>', price: 39.90, quantity: 1 }]
  },
  user_data: { /* ver seção de dados do usuário */ },
  page_location: window.location.href
});
```

Mapeamento usado (dataLayer → Meta):

| dataLayer | Meta | Quando dispara |
|---|---|---|
| `page_view` | PageView | carregamento da página |
| `view_item` | ViewContent | produto visível / rolagem definida |
| `add_to_cart` | AddToCart | clique no botão de compra |
| `generate_lead` | Lead | formulário enviado e válido |
| `begin_checkout` | InitiateCheckout | saída para o checkout |
| `purchase` | Purchase | só servidor, via webhook aprovado |

## Dados do usuário (user_data)

Campos que melhoram o casamento, quando capturados de verdade e com consentimento:

- `em` e-mail, `ph` telefone, `fn`/`ln` nome e sobrenome, `ct` cidade, `st` estado, `zp` CEP, `country` país;
- `fbp` cookie `_fbp`, `fbc` cookie `_fbc` ou montado do `fbclid` (ver guia de fbc);
- `client_ip_address` e `client_user_agent` reais do navegador do comprador;
- `event_source_url` URL real da página;
- `external_id` identificador estável da sessão/usuário, sem dado sensível.

Normalização antes de enviar/hash: e-mail em minúsculas e sem espaços; telefone só dígitos com DDI; nome sem acento extra e em minúsculas, conforme a documentação da Meta. No CAPI, os campos pessoais vão com hash SHA-256; no Pixel, o Advanced Matching recebe os valores normalizados e a própria Meta faz o hash. Nunca envie CPF, senha ou dado de pagamento em evento.

## Passo a passo para replicar em outra oferta

### 1. Contas e IDs

- [ ] Business Manager e conta de anúncios da oferta conferidos.
- [ ] Dataset/pixel criado ou conferido no Events Manager; ID anotado fora do repositório público.
- [ ] GTM web criado; container instalado na página.
- [ ] sGTM criado (Stape) com subdomínio próprio de eventos (ex.: `event.<dominio>`) e DNS conferido.
- [ ] Checkout criado, oferta ativa conferida abrindo o link, entrega configurada (ex.: área de membros).
- [ ] KV/Upstash criado e conectado à Vercel (Production; segredo fora de Preview).

### 2. Variáveis de ambiente

Preencha só os nomes da referência `docs/reference/VARIAVEIS_AMBIENTE.md`, com valores direto na Vercel. Redeploy depois de conectar KV ou trocar variável.

### 3. Código da página

- [ ] Consentimento (LGPD) antes de evento de marketing, conforme a política da oferta.
- [ ] Captura de UTMs e `fbclid` na entrada, persistida por 90 dias.
- [ ] Formulário curto (nome, e-mail, telefone) salvando no KV via `/api/save-tracking` no Lead.
- [ ] Eventos da tabela acima com `event_id` único por ocorrência.
- [ ] Botão de compra levando ao checkout correto, com UTMs preservadas na URL.
- [ ] Nenhuma alegação sem prova na página: sem depoimento inventado, escassez falsa ou preço riscado fictício.

Não altere sem necessidade e aprovação os módulos de persistência/enriquecimento/tracking já validados do projeto nem as chaves de armazenamento existentes (`zc_*` neste projeto).

### 4. GTM web

- [ ] Variáveis de dataLayer: `event_id`, `ecommerce.value`, `ecommerce.currency`, itens e `user_data`.
- [ ] Gatilhos por nome de evento do dataLayer.
- [ ] Tag do Pixel por evento, com `event_id` mapeado.
- [ ] Preview do GTM conferido na página real: um disparo por evento, sem duplicidade.

### 5. sGTM (Stape)

- [ ] Cliente GA4/DataLayer recebendo os eventos do servidor.
- [ ] Variáveis de Event Data para `fbc`, `fbp`, `client_ip_address`, `client_user_agent`, `event_source_url`, `event_id`, valor e moeda.
- [ ] Tag Meta CAPI de Purchase mapeando todos os campos acima; geração automática de `fbp` desligada.
- [ ] Gatilho de Purchase filtrado pela origem esperada (webhook da própria estrutura).
- [ ] Publicar a versão e anotar número/data da versão publicada.

### 6. Webhook do checkout

- [ ] Webhook só de compra aprovada apontando para `/api/webhook-cakto` (ou rota equivalente da nova oferta).
- [ ] Validação do segredo/assinatura do webhook quando o checkout oferece.
- [ ] Casamento no KV por e-mail/telefone normalizados; sem casamento, Purchase sai só com os dados reais do webhook, sem inventar campo.
- [ ] `event_id` determinístico por pedido, para reenvio do webhook não duplicar Purchase.
- [ ] Log sem payload completo do comprador (sem e-mail/telefone em texto claro).

### 7. Prova antes de anúncio

- [ ] Compra de teste real, entrando por URL com `fbclid` e UTMs de teste.
- [ ] Checkout mostra UTMs corretas; webhook responde 200.
- [ ] Events Manager: exatamente um Purchase, sem duplicidade navegador/servidor.
- [ ] EMQ de cada evento anotado com data neste repositório (README).
- [ ] Entrega do produto conferida como comprador (acesso abre, arquivo baixa).
- [ ] Só então anúncio pequeno de teste, com autorização expressa do dono da oferta.

## Troubleshooting curto

- Evento não aparece: confira guarda de ambiente (preview), consentimento, GTM Preview e se o pixel é o dataset correto.
- Duplicidade: `event_id` diferente entre navegador e servidor, ou Pixel/CAPI do checkout ligados junto.
- `fbp`/`fbc` vazios: cookie bloqueado, captura depois do Lead, ou persistência expirada. Ver guia de fbc.
- Purchase frio (EMQ baixo): formulário e checkout com e-mail/telefone diferentes, KV inacessível ou IP/navegador não mapeados no sGTM.

Detalhes em `docs/troubleshooting/TROUBLESHOOTING.md`.

## Referências

- Meta Conversions API: https://developers.facebook.com/docs/marketing-api/conversions-api
- Meta, parâmetros de evento e deduplicação: https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events
- Google Tag Manager server-side: https://developers.google.com/tag-platform/tag-manager/server-side
- Vercel KV: https://vercel.com/docs/storage/vercel-kv
