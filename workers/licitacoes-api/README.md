# licitacoes-api

Worker da Cloudflare que alimenta a página [rendaonline.org/licitacoes/](https://rendaonline.org/licitacoes/).

- **Coleta (cron a cada minuto):** lê 4 páginas da API de consulta do PNCP (`/v1/contratacoes/proposta`), alternando entre
  todas as modalidades e só dispensas, e grava no D1 `licitacoes-db` apenas os editais novos ou alterados. Quando termina uma
  volta completa, apaga os que já encerraram.
- **Busca:** `GET /api/editais?q=&uf=&mun=&mod=&vmax=&ate=&offset=` devolve 30 editais por vez, do prazo mais curto ao mais longo.
- **Situação da coleta:** `GET /api/status`.
- **Alerta no WhatsApp:** `POST /api/alertas` grava o cadastro na tabela `alertas` (um por número de WhatsApp).
  Para ver os cadastros: painel da Cloudflare → Storage & Databases → D1 → licitacoes-db → tabela `alertas`.

Endereço: https://licitacoes-api.contato-255.workers.dev (definido em `LICITACOES_API`, em `src/consts.ts`).

- **Busca por palavra:** usa o índice de texto `editais_fts` (FTS5), que o próprio cron cria na primeira execução e os
  gatilhos mantêm em dia. Se um dia ficar fora de sincronia: `POST /api/admin/indice-texto` (com o `TOKEN_ADMIN`) refaz do zero.
- **Resumo diário no WhatsApp:** das 8h às 11h (Brasília) o cron manda até 15 resumos por minuto pela Evolution API ou webhook
  (`EVOLUTION_URL`/`EVOLUTION_INSTANCE`/`EVOLUTION_KEY` ou `WEBHOOK_URL`). Respostas chegam em `POST /api/whatsapp?token=WEBHOOK_TOKEN`.

`src/index.js` é a versão publicada (antes de 06/12/2026 o código no ar tinha mais coisas que o repositório; agora os dois batem).

Limites do plano grátis a observar: 100 mil linhas gravadas e 5 milhões lidas por dia no D1, 10 ms de CPU por execução.
Se o uso crescer, o plano Workers Paid (US$ 5/mês) resolve com folga.
Em 06/12/2026 o limite de leituras estourou (cada busca por palavra lia a tabela inteira, ~15 mil linhas) e a busca ficou fora até
a meia-noite UTC (21h em Brasília). O índice de texto resolveu isso; quando o limite estoura, a API responde 503 com um aviso.
