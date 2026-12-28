# Maracujá Zero Pragas — site e tracking

**Stack:** Next.js 15 + TypeScript + Vercel + Meta Pixel / Conversions API

**Estado em 28/12/2026**

- Página de vendas V3 publicada em produção em https://www.maracujazeropragas.com/
- Guia Premium de 36 páginas (edição dez/2026) entregue pelo Cakto Members V3, como único canal de entrega do produto na Cakto; a entrega antiga por e-mail/Drive foi desativada.
- Capig: abandonado — não pagar nem recriar contas.
- UTMify: congelado, fora da estrutura atual.

---

## Métricas medidas (27/12/2026)

Event Match Quality (EMQ) conferido no Meta Events Manager em 27/12/2026:

| Evento | EMQ medido |
|---|---|
| Purchase | 6,9/10 |
| Lead | 9,3/10 |
| InitiateCheckout | 9,3/10 |
| PageView | 6,1/10 |
| ViewContent | 6,1/10 |
| AddToCart | 6,1/10 |

- A meta é EMQ de Purchase em 9 ou mais. Isso ainda está **pendente**: falta a compra de teste (com `fbclid`) provando a melhora depois das correções de 27/12/2026 (KV/Upstash reconectado, `fbc` por 90 dias, IP da Cakto não usado como IP do comprador e tag server-side com IP, navegador e URL reais).
- Não há DQS, ranking de mercado nem comparação com outras plataformas comprovados neste repositório. Versões anteriores deste README traziam números sem comprovação; foram removidos em 28/12/2026.
- Números só entram aqui depois de medidos, com data.

---

## Documentação

A documentação detalhada fica em `docs/`:

```
docs/
├── guides/              # Guias principais de implementação
│   ├── GUIA_COMPLETO_IMPLEMENTACAO_DATALAYER.md
│   ├── GUIA_COMPLETO_IMPLEMENTACAO_FBC_PURCHASE_WEBHOOK.md
│   └── GUIA_IMPLEMENTACAO_COMPLETO_DO_ZERO.md
├── troubleshooting/     # Problemas e soluções
│   └── TROUBLESHOOTING.md
└── reference/           # Referências rápidas
    ├── VARIAVEIS_AMBIENTE.md
    └── CHECKLIST_IMPLEMENTACAO_RAPIDA.md
```

Guias essenciais:

1. [`docs/guides/GUIA_COMPLETO_IMPLEMENTACAO_DATALAYER.md`](./docs/guides/GUIA_COMPLETO_IMPLEMENTACAO_DATALAYER.md) — DataLayer, GTM server-side, estrutura de eventos e captura/validação de `fbc` no Purchase.
2. [`docs/guides/GUIA_COMPLETO_IMPLEMENTACAO_FBC_PURCHASE_WEBHOOK.md`](./docs/guides/GUIA_COMPLETO_IMPLEMENTACAO_FBC_PURCHASE_WEBHOOK.md) — captura de `fbc` a partir do `fbclid` da URL, validação de formato/timestamp e integração com o Purchase via webhook.
3. [`docs/guides/GUIA_IMPLEMENTACAO_COMPLETO_DO_ZERO.md`](./docs/guides/GUIA_IMPLEMENTACAO_COMPLETO_DO_ZERO.md) — arquitetura e fluxo completos.
4. [`docs/troubleshooting/TROUBLESHOOTING.md`](./docs/troubleshooting/TROUBLESHOOTING.md) — problemas comuns e debug de KV, Pixel e webhook.
5. [`docs/reference/VARIAVEIS_AMBIENTE.md`](./docs/reference/VARIAVEIS_AMBIENTE.md) — nomes das variáveis de ambiente (valores ficam só na Vercel, nunca no repositório).

> Parte dos guias antigos pode estar desatualizada em relação ao estado atual (por exemplo, referências a Capig e a números de qualidade de evento). Em caso de conflito, vale o estado descrito neste README e a medição mais recente no Events Manager.

---

## Quick Start

### 1. Clonar e instalar

```bash
git clone https://github.com/marconicastro/pragrasnomaracuja.git
cd pragrasnomaracuja
npm install
```

### 2. Configurar variáveis

Copiar `.env.example` e preencher localmente / na Vercel. Nomes usados (sem valores aqui):

```
NEXT_PUBLIC_META_PIXEL_ID
META_ACCESS_TOKEN
NEXT_PUBLIC_CAKTO_CHECKOUT_URL
CAKTO_WEBHOOK_SECRET
KV_REST_API_URL
KV_REST_API_TOKEN
```

### 3. Deploy na Vercel

- Projeto Vercel: `pragrasnomaracuja`.
- Variáveis configuradas no dashboard da Vercel (Production).
- KV/Upstash conectado ao projeto.
- Redeploy após conectar o KV ou trocar variável.

---

## Arquitetura

```
BROWSER-SIDE:
Cliente → Meta Pixel / GTM web → PageView, ViewContent, Lead, InitiateCheckout
          ↓
          localStorage + Vercel KV (fbp/fbc e dados do formulário)

SERVER-SIDE:
Cakto → Webhook (/api/webhook-cakto) → casamento com dados salvos no KV
      → sGTM (Stape) → Meta CAPI → Purchase
```

- GTM web e sGTM via Stape fazem parte da estrutura atual.
- Pixel/CAPI dentro da Cakto ficam desativados; o Purchase de servidor sai pela estrutura própria.
- Não mexer sem necessidade e aprovação em `advancedDataPersistence`, `coldEventsEnrichment`, `eliteMetaPixelTracking`, nos campos do formulário nem nas chaves `zc_*`.

## Eventos

Browser-side:

- **PageView**
- **ViewContent**
- **ScrollDepth**
- **AddToCart**
- **Lead** (formulário)
- **InitiateCheckout** (pré-checkout)

Server-side:

- **Purchase** (webhook da Cakto, compra aprovada)

---

## Troubleshooting rápido

- **KV não disponível** → conferir a conexão do KV/Upstash na Vercel e fazer redeploy.
- **Purchase sem casamento com o formulário** → o match depende de e-mail/telefone normalizados iguais aos do formulário; dado diferente no checkout gera Purchase sem enriquecimento.
- **Purchase não aparece** → aguardar alguns minutos e conferir o Events Manager e os logs do webhook (sem expor dados do comprador).
- **EMQ de Purchase abaixo da meta** → ver a seção de métricas medidas acima; a prova é a compra de teste, não estimativa em documentação.

---

## Stack

- **Framework:** Next.js 15 (App Router)
- **Linguagem:** TypeScript 5
- **Styling:** Tailwind CSS + shadcn/ui
- **Backend:** Vercel (rotas em `src/app/api/`)
- **Banco:** Vercel KV / Upstash Redis
- **Tracking:** Meta Pixel + Conversions API via GTM web e sGTM (Stape)
- **Checkout e entrega:** Cakto (webhook de compra aprovada; entrega pelo Cakto Members V3)

## Estrutura simplificada

```
src/
├── app/
│   ├── api/
│   │   ├── webhook-cakto/      # Purchase server-side
│   │   ├── save-tracking/      # Salvar fbp/fbc no KV
│   │   └── health/             # Health check
│   ├── layout.tsx
│   └── page.tsx                # Página de vendas V3
├── components/
│   ├── EliteMetaPixel.tsx
│   ├── ConsentBanner.tsx
│   └── ui/
└── lib/
    ├── eliteMetaPixelTracking.ts
    ├── advancedDataPersistence.ts
    ├── coldEventsEnrichment.ts
    ├── userTrackingStore.ts
    ├── offlineConversions.ts
    └── utmTracking.ts
```

---

## Checklist antes de anúncio

```
□ Página V3 no ar conferida (checkout correto, sem alegação falsa)
□ PDF de 36 páginas entregue pelo Cakto Members V3
□ Compra de teste com fbclid feita
□ EMQ de Purchase medido depois do teste (meta: 9 ou mais)
□ Webhook da Cakto respondendo 200, um único Purchase, sem duplicidade
□ Nenhum segredo em código, documentação ou histórico novo do repositório
```

Anúncio só depois desse checklist e com autorização expressa do Marconi.

## Links úteis

- Meta Conversions API: https://developers.facebook.com/docs/marketing-api/conversions-api
- Vercel KV: https://vercel.com/docs/storage/vercel-kv
- Next.js: https://nextjs.org/docs
