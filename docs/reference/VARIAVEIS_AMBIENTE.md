# Variáveis de ambiente — referência (só nomes, nunca valores)

Atualizado em 28/12/2026.

Regra absoluta: este arquivo lista **nomes** de variáveis e onde obter cada valor. Valor de segredo não entra em repositório, documentação, print ou chat. Valor se cola direto no painel da Vercel (ou no cofre), marcado como Sensitive, só em Production quando for segredo.

> Versões anteriores deste arquivo continham valor em texto claro. Remover do arquivo atual não apaga o histórico do Git: qualquer segredo que já esteve aqui deve ser rotacionado/revogado no provedor e o novo valor cadastrado só na Vercel. Registre a data da rotação, nunca o valor.

## Estado de referência (28/12/2026)

- Página V3 em produção; PDF de 36 páginas entregue pelo Cakto Members V3.
- Capig abandonado: variáveis de Capig não são mais usadas e devem ser removidas da Vercel; a chave antiga deve ser revogada no provedor.
- UTMify congelado: nenhuma variável dele faz parte da estrutura atual.
- EMQ medido em 27/12/2026: Purchase 6,9/10; Lead/InitiateCheckout 9,3/10; PageView/ViewContent/AddToCart 6,1/10.

## Variáveis usadas

| Nome | Para quê | Onde obter | Ambiente |
|---|---|---|---|
| `NEXT_PUBLIC_META_PIXEL_ID` | ID do dataset/pixel da oferta | Events Manager | Production e Preview* |
| `META_ACCESS_TOKEN` | Token da Conversions API | Events Manager / usuário do sistema | Só Production, Sensitive |
| `META_TEST_EVENT_CODE` | Código de teste do Events Manager | Events Manager → Test Events | Só durante teste; desligado em produção normal |
| `NEXT_PUBLIC_GTM_ID` | Container GTM web | Google Tag Manager | Production e Preview* |
| `GTM_SERVER_URL` | URL/subdomínio do sGTM | Stape / sGTM | Production |
| `NEXT_PUBLIC_CAKTO_CHECKOUT_URL` | URL da oferta ativa do checkout | Painel do checkout | Production e Preview* |
| `CAKTO_WEBHOOK_SECRET` | Validação do webhook de compra aprovada | Painel do checkout | Só Production, Sensitive |
| `KV_REST_API_URL` | Endpoint do KV/Upstash | Criada ao conectar o KV na Vercel | Production |
| `KV_REST_API_TOKEN` | Token do KV/Upstash | Criada ao conectar o KV na Vercel | Só Production, Sensitive |

\* Variável pública (`NEXT_PUBLIC_`) aparece no navegador: nunca coloque segredo nela. Mesmo assim, confira se o Preview deve apontar para a mesma oferta ou para ambiente de teste, e lembre que preview não dispara tracking de produção nem recebe compra de teste.

Nomes exatos podem variar conforme o código da oferta; confira no código quais nomes são lidos antes de cadastrar, sem imprimir valor em log.

## Variáveis removidas / não usar

- Qualquer variável de Capig (gateway, identificador ou chave): estrutura abandonada; remover da Vercel e revogar a chave no provedor.
- Qualquer variável de UTMify: congelado, fora da estrutura.
- Pixel/dataset antigo: não manter ID antigo em variável "por garantia"; um único dataset correto por oferta.

## Como cadastrar ou trocar um valor

1. Gere/obtenha o valor no provedor oficial.
2. Cole direto na Vercel → projeto → Settings → Environment Variables.
3. Segredo: marque Sensitive e limite a Production.
4. Redeploy de produção para o valor novo valer.
5. Prove com o teste correspondente (compra de teste para webhook/CAPI/KV) e anote data e resultado, sem o valor.
6. Se era rotação por vazamento, revogue o valor antigo no provedor depois de provar o novo.

## Checklist

- [ ] Nenhum valor de segredo neste arquivo, no código ou em print
- [ ] Segredos só em Production e marcados como Sensitive
- [ ] Variáveis de Capig removidas e chave antiga revogada
- [ ] `META_TEST_EVENT_CODE` desligado fora de teste
- [ ] Redeploy feito após conectar KV ou trocar variável
- [ ] Compra de teste provando webhook, KV e Purchase depois da troca
