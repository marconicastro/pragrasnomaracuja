# Guia: fbc no Purchase via webhook

Atualizado em 28/12/2026. Reutilizável em outra oferta trocando domínio, checkout e produto.

## Por que este guia existe

O Purchase nasce no servidor (webhook do checkout), longe do navegador de quem clicou no anúncio. Sem recuperar o `fbc` capturado na visita, a Meta casa mal a compra com o clique e o EMQ de Purchase cai. Na medição de 27/12/2026 desta oferta, o EMQ de Purchase foi 6,9/10, contra 9,3/10 de Lead/InitiateCheckout; a meta é 9 ou mais, pendente de compra de teste com `fbclid` provando a melhora depois das correções abaixo.

## O que é o fbc

- `fbclid`: parâmetro que a Meta coloca na URL quando a pessoa clica no anúncio.
- `_fbc`: cookie que o Pixel grava a partir do `fbclid`, no formato `fb.1.<timestamp_ms>.<fbclid>`.
- `fbc`: o mesmo valor enviado no evento (Pixel ou CAPI) para a Meta atribuir a conversão ao clique.
- `fbp`: cookie `_fbp`, identificador do navegador, formato `fb.1.<timestamp_ms>.<numero>`. Nunca invente um `fbp`: se não existe, envie vazio e desligue qualquer geração automática na tag do sGTM.

Timestamp sempre em milissegundos. `fbclid` não se edita, não se encurta e não se reconstrói de memória: ou foi capturado na visita, ou não existe.

## Fluxo completo

```
1. Clique no anúncio → página com ?fbclid=...&utm_...
2. Página captura fbclid/UTMs, monta fbc e persiste (localStorage + KV, 90 dias)
3. Formulário (Lead) salva no KV: fbc, fbp, IP real, navegador, URL, UTMs,
   indexado por e-mail e telefone normalizados
4. Pessoa compra no checkout (mesmo e-mail/telefone do formulário, idealmente)
5. Webhook de compra aprovada → /api/webhook-cakto
6. Servidor busca no KV, valida fbc, monta Purchase com dados reais
7. sGTM (Stape) → Meta CAPI, um único Purchase com event_id determinístico
```

## Passo 1 — Captura no frontend

Prioridade de captura do `fbc`:

1. `fbclid` presente na URL atual: montar `fb.1.<agora_ms>.<fbclid>` e persistir.
2. Cookie `_fbc` já existente.
3. Valor persistido de visita anterior dentro da janela de 90 dias.

Capture também `_fbp`, UTMs, URL da página e referrer. Persistência local para a sessão e envio ao servidor no Lead (passo 2). Não capture em página de preview nem dispare evento de produção fora do domínio oficial.

## Passo 2 — Salvamento no KV

Rota `/api/save-tracking` recebe do formulário e grava, com TTL de 90 dias:

- chaves de busca: e-mail normalizado e telefone normalizado (só dígitos com DDI); prefira hash da chave quando o projeto permitir, sem quebrar as chaves existentes;
- valores: `fbc`, `fbp`, `client_ip_address` real da requisição, `client_user_agent`, `event_source_url`, UTMs, nome e demais campos do formulário já normalizados, timestamp da captura.

Regras:

- KV inacessível não pode derrubar a página nem o Lead; registre o erro sem dado pessoal e siga.
- Não grave senha, CPF ou dado de pagamento.
- Não exponha rota pública de leitura desses dados. Rotas de teste/depuração com dado de comprador ficam fora de produção.

## Passo 3 — Webhook de compra aprovada

- Aceite só o evento de compra aprovada do checkout.
- Valide segredo/assinatura do webhook quando o checkout oferece; segredo só em variável de ambiente.
- Extraia: id do pedido, e-mail, telefone, nome, valor, moeda, produto e timestamp da compra.
- `event_id` determinístico derivado do id do pedido: reenvio do mesmo webhook gera o mesmo `event_id` e a Meta deduplica.
- Responda 200 rápido e processe sem travar o checkout; erro de envio à Meta fica em log sem payload pessoal completo.

## Passo 4 — Recuperação e validação

1. Normalize e-mail/telefone do webhook do mesmo jeito que no salvamento.
2. Busque no KV por e-mail; se não achar, por telefone.
3. Valide o `fbc` recuperado: formato `fb.1.<timestamp_ms>.<fbclid>`, timestamp plausível e dentro de 90 dias. Inválido ou expirado: descarte o campo, não conserte na mão.
4. Monte o Purchase só com dado real:
   - com casamento: `fbc`, `fbp`, IP, navegador e URL salvos na visita;
   - sem casamento: apenas os dados reais do webhook (nome/e-mail/telefone com hash, valor, moeda, pedido). Nunca use o IP do servidor do checkout como se fosse o IP do comprador.

## Passo 5 — Envio ao sGTM

Envie o Purchase ao sGTM com, no mínimo: `event_name`, `event_time`, `event_id`, `action_source`, `event_source_url`, `user_data` (hashes + `fbc`/`fbp`/IP/navegador quando reais) e `custom_data` (valor, moeda, produto, id do pedido). UTMs do clique, quando salvas, acompanham como parâmetros do evento para leitura posterior; elas não substituem o `fbc`.

## Passo 6 — Configuração no sGTM

- Variáveis de Event Data para cada campo do passo 5.
- Tag Meta CAPI de Purchase mapeando: `fbc`, `fbp`, `client_ip_address`, `client_user_agent`, `event_source_url`, `event_id`, valor e moeda.
- Geração automática de `fbp` desligada.
- Gatilho filtrado para a origem do webhook da própria estrutura.
- Publicar e anotar versão/data. Nesta oferta, a tag de Purchase foi republicada em 27/12/2026 com IP, navegador e URL reais; a prova continua sendo a compra de teste.

## Testes

1. **Captura:** abra a página com `?fbclid=teste` e UTMs; confira cookie/persistência e o Lead no Events Manager.
2. **KV:** envie o formulário de teste e confira o registro pelo painel do KV, sem expor dado em rota pública.
3. **Webhook:** compra de teste real no checkout, com o mesmo e-mail/telefone do formulário.
4. **Prova:** webhook 200; exatamente um Purchase no Events Manager; `fbc` presente no evento; EMQ anotado com data.
5. **Sem casamento:** repita com e-mail diferente no checkout e confirme que o Purchase sai sem campo inventado (e entenda a queda de EMQ antes de anunciar).

## Troubleshooting

- **`fbc` não capturado:** visita sem `fbclid` (orgânico/direto), captura rodando depois da navegação, ou consentimento bloqueando. Sem clique de anúncio, não há `fbc` para inventar.
- **`fbc` não encontrado no webhook:** e-mail/telefone diferentes entre formulário e checkout, normalização divergente, TTL expirado ou KV desconectado na Vercel (redeploy após conectar).
- **`fbc` inválido/modificado:** timestamp em segundos em vez de milissegundos, `fbclid` truncado por redirecionamento, ou valor editado manualmente. Corrija a captura, não o valor.
- **`fbc` não aparece no sGTM:** variável de Event Data com caminho errado ou campo não mapeado na tag; confira no Preview do sGTM com a compra de teste.
- **EMQ continua baixo mesmo com `fbc`:** confira IP/navegador reais mapeados, `fbp` presente, hashes normalizados e se o Purchase não está duplicado com o Pixel/CAPI do checkout.

## Checklist

- [ ] Captura de `fbclid` → `fbc` com timestamp em milissegundos
- [ ] Persistência de 90 dias (local + KV no Lead)
- [ ] Normalização idêntica no salvamento e no webhook
- [ ] Webhook só de compra aprovada, com validação e `event_id` determinístico
- [ ] Nenhum campo inventado; IP do checkout nunca como IP do comprador
- [ ] Tag do sGTM mapeada e publicada, geração de `fbp` desligada
- [ ] Compra de teste com `fbclid` provando um único Purchase e EMQ anotado com data
